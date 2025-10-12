import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Operator extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  host: string;

  @Prop({ required: true })
  operatorAccessToken: string;

  @Prop({ required: true })
  providerAccessToken: string;

  @Prop({ required: true })
  channels: string[];

  @Prop({ required: true, default: true })
  active: boolean;
}

export const OperatorSchema = SchemaFactory.createForClass(Operator);
