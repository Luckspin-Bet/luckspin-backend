import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { UserRole } from '../enums/role.enum';

export class AddressDto {
  @ApiProperty({ example: 'Rua das Flores' })
  @IsNotEmpty()
  @IsString()
  street: string;

  @ApiProperty({ example: '123' })
  @IsNotEmpty()
  @IsString()
  number: string;

  @ApiPropertyOptional({ example: 'Apto 101' })
  @IsOptional()
  @IsString()
  complement?: string;

  @ApiProperty({ example: 'Centro' })
  @IsNotEmpty()
  @IsString()
  neighborhood: string;

  @ApiProperty({ example: 'São Paulo' })
  @IsNotEmpty()
  @IsString()
  city: string;

  @ApiProperty({ example: 'SP' })
  @IsNotEmpty()
  @IsString()
  state: string;

  @ApiProperty({ example: '01234-567' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^\d{5}-?\d{3}$/, { message: 'CEP inválido' })
  zipCode: string;

  @ApiProperty({ example: 'Brasil', default: 'Brasil' })
  @IsOptional()
  @IsString()
  country?: string;
}

export class CreateUserDto {
  @ApiProperty({ example: 'João da Silva', description: 'Nome completo' })
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'joao@email.com', description: 'E-mail do usuário' })
  @IsNotEmpty({ message: 'E-mail é obrigatório' })
  @IsEmail({}, { message: 'E-mail inválido' })
  email: string;

  @ApiProperty({
    example: 'Senha@123',
    description: 'Senha do usuário (mín. 8 caracteres)',
  })
  @IsNotEmpty({ message: 'Senha é obrigatória' })
  @IsString()
  @MinLength(8, { message: 'Senha deve ter no mínimo 8 caracteres' })
  password: string;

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

  @ApiProperty({
    example: true,
    description: 'Declaração de maioridade (+18 anos) - OBRIGATÓRIO',
  })
  @IsNotEmpty({ message: 'Declaração de maioridade é obrigatória' })
  @IsBoolean()
  isAdultDeclaration: boolean;

  @ApiProperty({
    example: true,
    description: 'Aceite dos termos de uso - OBRIGATÓRIO',
  })
  @IsNotEmpty({ message: 'Aceite dos termos é obrigatório' })
  @IsBoolean()
  termsAccepted: boolean;

  @ApiProperty({
    example: true,
    description: 'Aceite da política de privacidade - OBRIGATÓRIO',
  })
  @IsNotEmpty({ message: 'Aceite da política de privacidade é obrigatório' })
  @IsBoolean()
  privacyPolicyAccepted: boolean;

  @ApiPropertyOptional({
    example: 'user',
    description:
      'Role do usuário. Não é necessário informar para usuários normais - será definido automaticamente como "user". Apenas informe para criar administradores (admin).',
    enum: UserRole,
    default: UserRole.USER,
  })
  @IsOptional()
  @IsEnum(UserRole, { message: 'Role deve ser admin ou user' })
  role?: UserRole;
}
