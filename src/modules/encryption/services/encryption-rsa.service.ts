import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { IEncryptionService } from '../encryption.adapter';

@Injectable()
export class EncryptionServiceRSA implements IEncryptionService {
  constructor() {}

  encrypt(params: Record<string, unknown>): string {
    const buffer = Buffer.from(JSON.stringify(params.data), 'utf8');
    const encrypted = crypto.publicEncrypt(
      {
        key: params?.publicKey!.toString(),
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256',
      },
      buffer,
    );
    return encrypted.toString('base64');
  }

  decrypt(params: string): Record<string, any> {
    const buffer = Buffer.from(params.toString(), 'base64');
    const decrypted = crypto.privateDecrypt(
      {
        key: params.toString(),
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256',
      },
      buffer,
    );
    return JSON.parse(decrypted.toString('utf8'));
  }

  sign(data: Record<string, any>, privateKey: string): string {
    const buffer = Buffer.from(JSON.stringify(data), 'utf8');
    const signature = crypto.sign('sha256', buffer, {
      key: privateKey,
      padding: crypto.constants.RSA_PKCS1_PSS_PADDING,
    });
    return signature.toString('base64');
  }

  verify(
    data: Record<string, any>,
    publicKey: string,
    signatureBase64: string,
  ): boolean {
    const buffer = Buffer.from(JSON.stringify(data), 'utf8');
    const signature = Buffer.from(signatureBase64, 'base64');
    return crypto.verify(
      'sha256',
      buffer,
      {
        key: publicKey,
        padding: crypto.constants.RSA_PKCS1_PSS_PADDING,
      },
      signature,
    );
  }
}
