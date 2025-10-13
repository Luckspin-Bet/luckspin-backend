import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { User, UserSchema } from '@app/modules/user/user.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { Role, RoleSchema } from '@app/modules/user/role.schema';
import { HUB_CORE } from '@app/database/mongodb/mongoose.constants';

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: User.name, schema: UserSchema },
        { name: Role.name, schema: RoleSchema },
      ],
      HUB_CORE,
    ),
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
