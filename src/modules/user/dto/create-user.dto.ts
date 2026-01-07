import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'user@email.com' })
  @IsNotEmpty()
  @IsString()
  email: string;

  @ApiProperty({ example: 'Fulano' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'User password' })
  @IsNotEmpty()
  @IsString()
  password: string;

  @ApiProperty({ example: 'admin' })
  @IsNotEmpty()
  @IsString()
  role: string;
}
