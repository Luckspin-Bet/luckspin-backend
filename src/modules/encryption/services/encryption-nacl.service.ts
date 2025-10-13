import { EnvironmentVariables } from '@app/config/env-vars.config';
import { base64, base64Url, uint8Array } from '@app/utils/base64.util';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import nacl from 'tweetnacl';
import { IEncryptionService } from '../encryption.adapter';

@Injectable()
export class EncryptionNaclService implements IEncryptionService {
  constructor(
    private readonly configService: ConfigService<EnvironmentVariables>,
  ) {}

  encrypt(params: Record<string, unknown>): string {
    const messageBytes = Buffer.from(JSON.stringify(params.data));
    const publicKeyBytes = base64.decode(params.publicKey as string);

    const ephemeralKeyPair = nacl.box.keyPair();
    const nonce = crypto.randomBytes(nacl.box.nonceLength);

    const encryptedData = nacl.box(
      messageBytes,
      nonce,
      publicKeyBytes,
      ephemeralKeyPair.secretKey,
    );

    return base64Url.encode(
      uint8Array.merge(ephemeralKeyPair.publicKey, nonce, encryptedData),
    );
  }

  decrypt(params: string): Record<string, unknown> {
    const privateKeyBase64 = this.configService.get<string>('privateKey')!;
    const privateKey = base64.decode(privateKeyBase64);

    const messageBytes = base64Url.decode(params);

    const ephemeralPublicKey = messageBytes.slice(0, nacl.box.publicKeyLength);

    const nonce = messageBytes.slice(
      nacl.box.publicKeyLength,
      nacl.box.publicKeyLength + nacl.box.nonceLength,
    );
    const encrypted = messageBytes.slice(
      nacl.box.publicKeyLength + nacl.box.nonceLength,
    );

    const decryptedData = nacl.box.open(
      encrypted,
      nonce,
      ephemeralPublicKey,
      privateKey,
    );

    if (decryptedData == null) {
      throw new Error('Decryption failed');
    }

    return JSON.parse(Buffer.from(decryptedData).toString());
  }
}
