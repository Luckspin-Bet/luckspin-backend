import { AuditInterceptor } from '@app/interceptors/audit.interceptor';
import { Module } from '@nestjs/common';

@Module({
  providers: [AuditInterceptor],
  exports: [AuditInterceptor],
})
export class AuditModule {}
