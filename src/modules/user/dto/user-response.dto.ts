import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AccountStatus } from '../enums/account-status.enum';
import { UserRole } from '../enums/role.enum';

export class AddressResponseDto {
  @ApiProperty({ example: 'Rua das Flores' })
  street: string;

  @ApiProperty({ example: '123' })
  number: string;

  @ApiPropertyOptional({ example: 'Apto 101' })
  complement?: string;

  @ApiProperty({ example: 'Centro' })
  neighborhood: string;

  @ApiProperty({ example: 'São Paulo' })
  city: string;

  @ApiProperty({ example: 'SP' })
  state: string;

  @ApiProperty({ example: '01234-567' })
  zipCode: string;

  @ApiProperty({ example: 'Brasil' })
  country: string;
}

export class UserResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  public_id: string;

  @ApiProperty({ example: 'João da Silva' })
  name: string;

  @ApiProperty({ example: 'joao@email.com' })
  email: string;

  @ApiPropertyOptional({
    example: '***.***.789-00',
    description: 'CPF mascarado',
  })
  cpf?: string;

  @ApiPropertyOptional({ example: '1990-05-15' })
  birthDate?: Date;

  @ApiPropertyOptional({ example: '11999998888' })
  phone?: string;

  @ApiPropertyOptional({ type: AddressResponseDto })
  address?: AddressResponseDto;

  @ApiProperty({ example: 'user', enum: UserRole })
  role: UserRole;

  @ApiProperty({ example: 'ativa', enum: AccountStatus })
  accountStatus: AccountStatus;

  @ApiProperty({ example: true })
  isAdultDeclaration: boolean;

  @ApiPropertyOptional({ example: '2024-01-15T10:30:00.000Z' })
  adultDeclarationDate?: Date;

  @ApiProperty({ example: true })
  termsAccepted: boolean;

  @ApiPropertyOptional({ example: '2024-01-15T10:30:00.000Z' })
  termsAcceptedDate?: Date;

  @ApiProperty({ example: true })
  privacyPolicyAccepted: boolean;

  @ApiPropertyOptional({ example: '2024-01-15T10:30:00.000Z' })
  privacyPolicyAcceptedDate?: Date;

  @ApiPropertyOptional({ example: '2024-01-15T10:30:00.000Z' })
  kycVerifiedAt?: Date;

  @ApiPropertyOptional({ example: '2024-01-15T10:30:00.000Z' })
  lastLoginAt?: Date;

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z' })
  updatedAt: Date;
}

export class UserListResponseDto {
  @ApiProperty({ type: [UserResponseDto] })
  users: UserResponseDto[];

  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 10 })
  totalPages: number;
}
