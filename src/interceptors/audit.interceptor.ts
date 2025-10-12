import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { TenantConnectionService } from '@app/modules/core/tenant/tenant-connection.service';
import { LoggerUtil } from '@app/utils/logger.util';
import { AuditSchema } from '@app/database/schemas/audit.schema';
import { TenantRequest } from '@app/middlewares/tenant.middleware';

type AuditParams = {
  request: RequestData;
  response: ResponseData;
  responseData: unknown;
  startTime: number;
};

export type AuditData = {
  type: string;
  request: {
    url: string;
    method: string;
    headers: Record<string, string>;
    body: unknown;
    query: Record<string, string>;
    params: Record<string, string>;
  };
  response: {
    statusCode: number;
    data: unknown;
    responseTime: number;
  };
  createdAt: Date;
};

interface RequestData {
  tenant: TenantRequest;
  url: string;
  method: string;
  headers: Record<string, string>;
  body: unknown;
  query: Record<string, string>;
  params: Record<string, string>;
}

interface ResponseData {
  statusCode: number;
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly tenantConnService: TenantConnectionService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<RequestData>();
    const response = context.switchToHttp().getResponse<ResponseData>();

    const controller = context.getClass();

    const auditFactory = {
      UserController: async (auditParams: AuditParams) =>
        await this.saveUserAuditLog(auditParams),
    };

    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: (responseData) => {
          void auditFactory[controller.name]({
            request,
            response,
            responseData,
            startTime,
          }).catch((error) => {
            LoggerUtil.error(
              'Erro ao salvar log de auditoria',
              {
                module: 'AuditInterceptor',
                error: (error as Error).message,
              },
              error as Error,
            );
          });
        },
      }),
    );
  }

  private async saveUserAuditLog(auditParams: AuditParams): Promise<void> {
    try {
      const { request, response, responseData, startTime } = auditParams;

      const { dbName } = request.tenant;

      const type = request.url.split('/').pop();

      const auditData: AuditData = {
        type,
        request: {
          url: request.url,
          method: request.method,
          headers: request.headers,
          body: request.body,
          query: request.query,
          params: request.params,
        },
        response: {
          statusCode: response.statusCode,
          data: responseData,
          responseTime: Date.now() - startTime,
        },
        createdAt: new Date(),
      };

      // Salva na collection audit do tenant
      await this.saveToAuditCollection(dbName, auditData);

      LoggerUtil.info('Log de auditoria salvo com sucesso', {
        module: 'AuditInterceptor',
        tenant: dbName,
        type,
      });
    } catch (error) {
      LoggerUtil.error(
        'Erro ao processar log de auditoria',
        {
          module: 'AuditInterceptor',
          error: (error as Error).message,
        },
        error as Error,
      );
    }
  }

  private async saveToAuditCollection(
    dbName: string,
    auditData: AuditData,
  ): Promise<void> {
    try {
      const auditModel = await this.tenantConnService.getModel(
        dbName,
        'Audit',
        AuditSchema,
      );

      // Salva o log de auditoria
      await auditModel.create(auditData);

      LoggerUtil.info('Log de auditoria salvo na collection', {
        module: 'AuditInterceptor',
        dbName,
        type: auditData.type,
      });
    } catch (error) {
      LoggerUtil.error(
        'Erro ao salvar na collection audit',
        {
          module: 'AuditInterceptor',
          dbName,
          error: (error as Error).message,
        },
        error as Error,
      );
      throw error;
    }
  }
}
