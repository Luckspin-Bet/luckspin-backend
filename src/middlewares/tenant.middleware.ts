import { CoreService } from '@app/modules/core/core.service';
import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

export type TenantRequest = {
  id: string;
  dbName: string;
  operatorId?: string;
};

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly coreService: CoreService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      const slug = req.headers['x-tenant-id'];
      const tenant = await this.coreService.findTenantBySlug(slug.toString());

      if (!tenant) {
        return res.status(400).json({ error: 'Invalid Tenant' });
      }

      const tenantData: TenantRequest = {
        id: tenant._id.toString(),
        dbName: tenant.dbName,
      };
      req['tenant'] = tenantData;

      next();
    } catch (error) {
      return res.status(error.status).json({ error: 'Internal Server Error' });
    }
  }
}
