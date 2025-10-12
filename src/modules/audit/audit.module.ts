import { AuditInterceptor } from '@app/interceptors/audit.interceptor';
import { TenantModule } from '@app/modules/core/tenant/tenant.module';
import { Module } from '@nestjs/common';

@Module({
  imports: [TenantModule],
  providers: [AuditInterceptor],
  exports: [AuditInterceptor],
})
export class AuditModule {}
