import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'user email' })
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

  @ApiProperty({ example: 'role' })
  @IsNotEmpty()
  @IsString()
  role: string;

  @ApiPropertyOptional({ example: 'tenant' })
  @IsOptional()
  @IsString()
  tenant_id: string;
}
