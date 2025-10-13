import { Module } from '@nestjs/common';
import { IEncryptionService } from './encryption.adapter';
import { EncryptionNaclService } from './services/encryption-nacl.service';

@Module({
  providers: [{ provide: IEncryptionService, useClass: EncryptionNaclService }],
  exports: [IEncryptionService],
})
export class EncryptionModule {}
