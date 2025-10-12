import configuration from '@app/config/env.config';
import { MongoDbModule } from '@app/database/mongodb/mongodb.module';
import { AclModule } from '@app/modules/acl/acl.module';
import { AuthController } from '@app/modules/auth/auth.controller';
import { AuthModule } from '@app/modules/auth/auth.module';
import { CoreModule } from '@app/modules/core/core.module';
import { TenantModule } from '@app/modules/core/tenant/tenant.module';
import { HealthController } from '@app/modules/health/health.controller';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Logger, LoggerModule } from 'nestjs-pino';
import { TraceMiddleware } from './middlewares/trace.middleware';
import { AuditModule } from './modules/audit/audit.module';
import { UserModule } from './modules/core/user/user.module';
import { LoggerUtil } from './utils/logger.util';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),
    LoggerModule.forRoot({
      pinoHttp: {},
    }),
    MongoDbModule,
    CoreModule,
    AuthModule,
    AclModule,
    TenantModule,
    UserModule,
    AuditModule,
  ],
  controllers: [AuthController, HealthController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TraceMiddleware).forRoutes('*');
  }

  constructor(private readonly logger: Logger) {
    LoggerUtil.initialize(this.logger);
  }
}
