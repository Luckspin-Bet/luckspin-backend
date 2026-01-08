import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum AuditAction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  STATUS_CHANGE = 'status_change',
  KYC_VERIFICATION = 'kyc_verification',
  CONSENT_UPDATE = 'consent_update',
  PASSWORD_CHANGE = 'password_change',
  LOGIN = 'login',
}

@Schema({
  timestamps: true,
  collection: 'profile_audits',
})
export class ProfileAudit extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  userPublicId: string;

  @Prop({ type: String, enum: AuditAction, required: true })
  action: AuditAction;

  @Prop({ type: Object })
  previousData?: Record<string, any>;

  @Prop({ type: Object })
  newData?: Record<string, any>;

  @Prop({ type: [String] })
  changedFields?: string[];

  @Prop()
  ipAddress?: string;

  @Prop()
  userAgent?: string;

  @Prop()
  performedBy?: string; // ID do usuário que fez a alteração (para admin actions)

  @Prop()
  reason?: string; // Razão da alteração (para bloqueios, etc)
}

export const ProfileAuditSchema = SchemaFactory.createForClass(ProfileAudit);

// Índices para melhor performance em consultas
ProfileAuditSchema.index({ userId: 1, createdAt: -1 });
ProfileAuditSchema.index({ userPublicId: 1, createdAt: -1 });
ProfileAuditSchema.index({ action: 1, createdAt: -1 });
ProfileAuditSchema.index({ createdAt: -1 });

