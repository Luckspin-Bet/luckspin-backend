import { CoreModule } from '@app/modules/core/core.module';
import { Module } from '@nestjs/common';
import { TenantConnectionService } from './tenant-connection.service';
import { TenantController } from './tenant.controller';
import { TenantService } from './tenant.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Tenant, TenantSchema } from '@app/database/schemas/tenant.schema';

@Module({
  imports: [
    CoreModule,
    MongooseModule.forFeature([{ name: Tenant.name, schema: TenantSchema }]),
  ],
  controllers: [TenantController],
  providers: [TenantConnectionService, TenantService],
  exports: [TenantConnectionService, TenantService],
})
export class TenantModule {}
