import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Channel extends Document {
  @Prop({ required: true, unique: true })
  publicId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ type: String, required: true })
  gameId: string;

  @Prop({ type: Object, required: false })
  config: Record<string, any>;
}

export const ChannelSchema = SchemaFactory.createForClass(Channel);
