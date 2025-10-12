import { TenantMiddleware } from '@app/middlewares/tenant.middleware';
import { CoreModule } from '@app/modules/core/core.module';
import { TenantModule } from '@app/modules/core/tenant/tenant.module';
import { AuditModule } from '@app/modules/audit/audit.module';

import { GameModule } from '@app/modules/core/game/game.module';
import { EncryptionModule } from '@app/modules/encryption/encryption.module';
import { OperatorModule } from '@app/modules/operator/operator.module';
import { OperatorBingoProvider } from '@app/modules/providers/operator-bingo.provider';
import { AxiosHttpClient } from '@app/utils/axios.util';
import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { BingoBridgeController } from './bingo-bridge.controller';
import { BingoBridgeService } from './bingo-bridge.service';
import { HashMapper } from './mapper/hash.mapper';
import { BetMapper } from './mapper/bet.mapper';

@Module({
  imports: [
    TenantModule,
    CoreModule,
    OperatorModule,
    GameModule,
    EncryptionModule,
    AuditModule,
  ],
  providers: [
    BingoBridgeService,
    AxiosHttpClient,
    OperatorBingoProvider,
    HashMapper,
    BetMapper,
  ],
  controllers: [BingoBridgeController],
})
export class BingoBridgeModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantMiddleware).forRoutes({
      path: 'game-bridge/bingo/*path',
      method: RequestMethod.ALL,
    });
  }
}
