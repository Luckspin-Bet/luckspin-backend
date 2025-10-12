// src/core/core.service.ts
import { Tenant } from '@app/database/schemas/tenant.schema';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class CoreService {
  constructor(@InjectModel(Tenant.name) private tenantModel: Model<Tenant>) {}

  async findTenantBySlug(slug: string) {
    return this.tenantModel.findOne({ slug }).exec();
  }

  async getWhitelabel(tenantId: string) {
    return this.tenantModel.findById(tenantId).select('branding').exec();
  }
}
