import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';
import { GameType } from '../enums/game-type.enum';

export class CreateGameDto {
  @ApiProperty({ example: 'game-slug' })
  @IsNotEmpty()
  @IsString()
  slug: string;

  @ApiProperty({ example: 'Game Name' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'RPG', enum: GameType })
  @IsNotEmpty()
  @IsEnum(GameType)
  type: GameType;

  @ApiProperty({ example: 'alphanumericData' })
  @IsString()
  @IsNotEmpty()
  publicKey: string;

  @ApiProperty({ example: 'url_host' })
  @IsNotEmpty()
  @IsString()
  url_host: string;

  @ApiProperty({ example: 'https://example.com/thumb.png' })
  @IsNotEmpty()
  @IsUrl()
  thumbnail: string;

  @ApiProperty({ example: 'https://example.com/small.png' })
  @IsNotEmpty()
  @IsUrl()
  small_icon: string;

  @ApiProperty({ example: 'https://example.com/large.png' })
  @IsNotEmpty()
  @IsUrl()
  large_icon: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  active: boolean;

  @ApiPropertyOptional({ example: 'alphanumericData' })
  @IsString()
  @IsOptional()
  access_token: string;
}
