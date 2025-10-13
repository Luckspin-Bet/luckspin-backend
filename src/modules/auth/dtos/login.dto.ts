import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'user@email.com' })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: '********',
    type: 'string',
    description: 'User password',
    writeOnly: true,
  })
  @IsNotEmpty()
  @IsString()
  password: string;
}
