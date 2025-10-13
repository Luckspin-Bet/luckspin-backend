import { TenantService } from '@modules/tenant/tenant.service';
import {
  BadRequestException,
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

export type TenantRequest = {
  id: string;
  dbName: string;
  operatorId?: string;
};

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly tenantService: TenantService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      const slug = req.headers['x-tenant-id']?.toString();
      if (!slug) {
        throw new BadRequestException('Tenant header is missing');
      }
      const tenant = await this.tenantService.getTenantBySlug(slug);

      if (!tenant) {
        throw new UnauthorizedException('Invalid Tenant');
      }

      const tenantData: TenantRequest = {
        id: tenant.slug,
        dbName: tenant.dbName,
      };
      req['tenant'] = tenantData;

      next();
    } catch (error) {
      return res.status(error.status).json({ error: 'Internal Server Error' });
    }
  }
}
