import { TenantMiddleware } from '@app/middlewares/tenant.middleware';
import { EncryptionModule } from '@modules/encryption/encryption.module';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { GameController } from './game.controller';
import { GameService } from './game.service';
import { TenantModelsProvider } from '@app/providers/tenant-model.provider';
import { TenantConnectionProvider } from '@app/providers/tenant-connection.provider';
import { TenantModule } from '../tenant/tenant.module';

@Module({
  imports: [EncryptionModule, TenantModule],
  providers: [
    GameService,
    TenantModelsProvider.gameModel,
    TenantConnectionProvider,
  ],
  controllers: [GameController],
})
export class GameModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantMiddleware).forRoutes(GameController);
  }
}
