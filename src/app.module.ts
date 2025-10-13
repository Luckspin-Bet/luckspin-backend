import configuration from '@app/config/env.config';
import { MongoDbModule } from '@app/database/mongodb/mongodb.module';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Logger, LoggerModule } from 'nestjs-pino';
import { AuthModule } from './modules/auth/auth.module';
import { EncryptionModule } from './modules/encryption/encryption.module';
import { GameModule } from './modules/game/game.module';
import { TenantModule } from './modules/tenant/tenant.module';
import { UserModule } from './modules/user/user.module';
import { TraceMiddleware } from './middlewares/trace.middleware';
import { LoggerUtil } from './utils/logger.util';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
      cache: true,
    }),
    LoggerModule.forRoot({
      pinoHttp: {},
    }),
    MongoDbModule,
    AuthModule,
    EncryptionModule,
    TenantModule,
    GameModule,
    UserModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TraceMiddleware).forRoutes('*');
  }

  constructor(private readonly logger: Logger) {
    LoggerUtil.initialize(this.logger);
  }
}
