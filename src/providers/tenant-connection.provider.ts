import { InternalServerErrorException } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { PROVIDER } from './enums/providers.enum';

export const TenantConnectionProvider = {
  provide: PROVIDER.TENANT_CONNECTION,
  useFactory: async (request, connection: Connection) => {
    if (!request.tenant) {
      throw new InternalServerErrorException(
        'Make sure to use the TenantsMiddleware',
      );
    }
    return connection.useDb(`${request.tenant.dbName}`);
  },

  inject: [REQUEST, getConnectionToken('TENANT_CONN')],
};
