import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AuditDocument = Audit & Document;

@Schema({ timestamps: true })
export class Audit {
  @Prop({ required: true, type: String })
  operatorId: string;

  @Prop({ required: true })
  type: string;

  @Prop({ required: true, type: Object })
  request: {
    url: string;
    method: string;
    headers: any;
    body: any;
    query: any;
    params: any;
  };

  @Prop({ required: true, type: Object })
  response: {
    statusCode: number;
    data: any;
    responseTime: number;
  };

  @Prop({ required: true, type: Date })
  createdAt: Date;
}

export const AuditSchema = SchemaFactory.createForClass(Audit);

// Índices para melhor performance
AuditSchema.index({ operatorId: 1, createdAt: -1 });
AuditSchema.index({ type: 1, createdAt: -1 });
AuditSchema.index({ createdAt: -1 });
