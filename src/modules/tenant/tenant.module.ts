import { Module } from '@nestjs/common';
import { TenantController } from './tenant.controller';
import { TenantService } from './tenant.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Tenant, TenantSchema } from './tenant.schema';
import { HUB_CORE } from '@app/database/mongodb/mongoose.constants';

@Module({
  imports: [
    MongooseModule.forFeature(
      [{ name: Tenant.name, schema: TenantSchema }],
      HUB_CORE,
    ),
  ],
  controllers: [TenantController],
  providers: [TenantService],
  exports: [TenantService],
})
export class TenantModule {}
