import { TentantType } from '@app/modules/core/tenant/types/tenant.type';

export type LoginResponse = {
  access_token: string;
  user: {
    email: string;
    name: string;
    permissions: string[];
  };
  tenant: TentantType;
};

export type LoginParams = {
  email: string;
  password: string;
};
