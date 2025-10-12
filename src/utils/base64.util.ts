export abstract class base64 {
  static encode(data: Uint8Array): string {
    return Buffer.from(data).toString('base64');
  }

  static decode(data: string): Uint8Array {
    return Buffer.from(data, 'base64');
  }
}

export abstract class base64Url {
  static encode(data: Uint8Array): string {
    return Buffer.from(data).toString('base64url');
  }

  static decode(data: string): Uint8Array {
    return Buffer.from(data, 'base64url');
  }
}

export abstract class uint8Array {
  static merge(a1: Uint8Array, a2: Uint8Array, a3: Uint8Array): Uint8Array {
    const mergedArray = new Uint8Array(a1.length + a2.length + a3.length);
    mergedArray.set(a1);
    mergedArray.set(a2, a1.length);
    mergedArray.set(a3, a1.length + a2.length);
    return mergedArray;
  }
}
