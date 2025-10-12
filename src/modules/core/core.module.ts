import { Tenant, TenantSchema } from '@app/database/schemas/tenant.schema';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CoreService } from './core.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Tenant.name, schema: TenantSchema }]),
  ],
  providers: [CoreService],
  exports: [CoreService],
})
export class CoreModule {}
