import { Game, GameSchema } from '@app/database/schemas/game.schema';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { IEncryptionService } from './encryption.adapter';
import { EncryptionNaclService } from './services/encryption-nacl.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Game.name, schema: GameSchema }]),
  ],
  providers: [{ provide: IEncryptionService, useClass: EncryptionNaclService }],
  exports: [IEncryptionService],
})
export class EncryptionModule {}
