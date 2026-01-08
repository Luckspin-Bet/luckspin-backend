import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { AccountStatus } from './enums/account-status.enum';
import { UserRole } from './enums/role.enum';

export class Address {
  @Prop()
  street: string;

  @Prop()
  number: string;

  @Prop()
  complement?: string;

  @Prop()
  neighborhood: string;

  @Prop()
  city: string;

  @Prop()
  state: string;

  @Prop()
  zipCode: string;

  @Prop()
  country: string;
}

@Schema({
  timestamps: true,
})
export class User extends Document {
  @Prop({ required: true, unique: true })
  public_id: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ unique: true, sparse: true })
  cpf?: string;

  @Prop()
  birthDate?: Date;

  @Prop()
  phone?: string;

  @Prop({ type: Object })
  address?: Address;

  @Prop({ type: [String] })
  permissions: string[];

  @Prop({
    type: String,
    enum: UserRole,
    default: UserRole.USER,
  })
  role: UserRole;

  @Prop({
    type: String,
    enum: AccountStatus,
    default: AccountStatus.CADASTRO_INCOMPLETO,
  })
  accountStatus: AccountStatus;

  @Prop({ default: false })
  isAdultDeclaration: boolean;

  @Prop()
  adultDeclarationDate?: Date;

  @Prop({ default: false })
  termsAccepted: boolean;

  @Prop()
  termsAcceptedDate?: Date;

  @Prop({ default: false })
  privacyPolicyAccepted: boolean;

  @Prop()
  privacyPolicyAcceptedDate?: Date;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop()
  deletedAt?: Date;

  @Prop()
  kycVerifiedAt?: Date;

  @Prop()
  lastLoginAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Índices para melhor performance
UserSchema.index({ email: 1 });
UserSchema.index({ cpf: 1 });
UserSchema.index({ accountStatus: 1 });
UserSchema.index({ isDeleted: 1 });
UserSchema.index({ public_id: 1 });
