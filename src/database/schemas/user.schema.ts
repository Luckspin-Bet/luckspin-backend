import { PermissionEnum } from '@app/modules/acl/enums/permissions.enum';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({
  timestamps: true,
})
export class User extends Document {
  @Prop({ required: true, unique: true })
  public_id: string;

  @Prop({
    required: true,
    unique: false,
    index: {
      unique: true,
      partialFilterExpression: { tenantId: { $exists: true } },
    },
  })
  email: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  password: string;

  @Prop({ type: [String], enum: PermissionEnum })
  permissions: string[];

  @Prop({ type: 'string', ref: 'Tenant', required: false })
  tenant: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
