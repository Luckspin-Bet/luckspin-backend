import { Module } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { AclGuard } from './acl.guard';

@Module({
  providers: [
    Reflector,
    {
      provide: APP_GUARD,
      useClass: AclGuard,
    },
  ],
})
export class AclModule {}
