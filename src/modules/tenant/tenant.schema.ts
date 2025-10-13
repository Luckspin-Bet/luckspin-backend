import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Tenant extends Document {
  @Prop({ required: true, unique: true })
  slug: string;

  @Prop({ required: true, unique: true })
  subdomain: string;

  @Prop({ required: true })
  dbName: string;

  @Prop({
    type: Object,
  })
  whitelabel: Record<string, string>;

  @Prop({
    type: Object,
    default: {
      public_key: '',
      private_key: '',
    },
  })
  keys: Record<string, string>;
}

export const TenantSchema = SchemaFactory.createForClass(Tenant);
