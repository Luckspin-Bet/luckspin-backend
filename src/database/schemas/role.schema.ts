import { PermissionEnum } from '@app/modules/acl/enums/permissions.enum';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Role extends Document {
  @Prop({ type: 'string' })
  name: string;

  @Prop({ type: 'string', unique: true })
  slug: string;

  @Prop({ type: [String], enum: PermissionEnum })
  permissions: string[];
}

export const RoleSchema = SchemaFactory.createForClass(Role);
