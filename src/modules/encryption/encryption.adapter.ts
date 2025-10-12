export abstract class IEncryptionService {
  abstract encrypt(
    params: Record<string, unknown>,
  ): Record<string, unknown> | string;
  abstract decrypt(params: string): Record<string, unknown>;
}
