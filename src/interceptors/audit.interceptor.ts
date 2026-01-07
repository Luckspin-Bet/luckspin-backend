import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LoggerUtil } from '@app/utils/logger.util';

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
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<RequestData>();
    const response = context.switchToHttp().getResponse<ResponseData>();

    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: (responseData) => {
          const type = request.url.split('/').pop() || 'unknown';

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

          LoggerUtil.info('Audit log', {
            module: 'AuditInterceptor',
            ...auditData,
          });
        },
      }),
    );
  }
}
