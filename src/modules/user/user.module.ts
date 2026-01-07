import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { User, UserSchema } from '@app/modules/user/user.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { Role, RoleSchema } from '@app/modules/user/role.schema';
import {
  ProfileAudit,
  ProfileAuditSchema,
} from './schemas/profile-audit.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Role.name, schema: RoleSchema },
      { name: ProfileAudit.name, schema: ProfileAuditSchema },
    ]),
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
