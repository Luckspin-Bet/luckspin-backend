import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AddressDto } from './create-user.dto';

export class UpdateUserDto {
  @ApiPropertyOptional({
    example: 'João da Silva',
    description: 'Nome completo',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: '123.456.789-00',
    description: 'CPF do usuário',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/, { message: 'CPF inválido' })
  cpf?: string;

  @ApiPropertyOptional({
    example: '1990-05-15',
    description: 'Data de nascimento (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString({}, { message: 'Data de nascimento inválida' })
  birthDate?: string;

  @ApiPropertyOptional({
    example: '11999998888',
    description: 'Telefone do usuário',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{10,11}$/, { message: 'Telefone inválido (10 ou 11 dígitos)' })
  phone?: string;

  @ApiPropertyOptional({ type: AddressDto, description: 'Endereço do usuário' })
  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  address?: AddressDto;
}

export class UpdateConsentDto {
  @ApiPropertyOptional({
    example: true,
    description: 'Aceite dos termos de uso',
  })
  @IsOptional()
  @IsBoolean()
  termsAccepted?: boolean;

  @ApiPropertyOptional({
    example: true,
    description: 'Aceite da política de privacidade',
  })
  @IsOptional()
  @IsBoolean()
  privacyPolicyAccepted?: boolean;
}

export class ChangePasswordDto {
  @ApiPropertyOptional({
    example: 'SenhaAtual@123',
    description: 'Senha atual',
  })
  @IsString()
  currentPassword: string;

  @ApiPropertyOptional({
    example: 'NovaSenha@456',
    description: 'Nova senha (mín. 8 caracteres)',
  })
  @IsString()
  newPassword: string;
}
