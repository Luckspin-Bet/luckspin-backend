import { GameType } from '@app/modules/game/enums/game-type.enum';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Game extends Document {
  @Prop({ required: true, unique: true })
  slug: string;

  @Prop({ required: true, unique: true })
  url_host: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: GameType })
  type: GameType;

  @Prop({ required: true })
  thumbnail: string;

  @Prop({ required: true })
  small_icon: string;

  @Prop({ required: true })
  large_icon: string;

  @Prop({
    required: true,
  })
  publicKey: string;

  @Prop({ required: true, unique: true })
  access_token: string;

  @Prop({ default: true })
  active: boolean;
}

export const GameSchema = SchemaFactory.createForClass(Game);
