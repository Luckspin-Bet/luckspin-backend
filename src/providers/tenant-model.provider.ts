import { Game, GameSchema } from '@app/modules/game/game.schema';
import { Connection } from 'mongoose';
import { PROVIDER } from './enums/providers.enum';

export const TenantModelsProvider = {
  gameModel: {
    provide: PROVIDER.GAME_MODEL,
    useFactory: async (tenantConnection: Connection) => {
      return tenantConnection.model(Game.name, GameSchema);
    },
    inject: [PROVIDER.TENANT_CONNECTION],
  },
  // other models...
};
