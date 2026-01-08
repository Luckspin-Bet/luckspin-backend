import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { AccountStatus } from '../enums/account-status.enum';

export class ChangeStatusDto {
  @ApiProperty({
    example: 'bloqueada',
    enum: AccountStatus,
    description: 'Novo status da conta',
  })
  @IsNotEmpty()
  @IsEnum(AccountStatus)
  status: AccountStatus;

  @ApiPropertyOptional({
    example: 'Atividade suspeita detectada',
    description: 'Razão da mudança de status',
  })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class ListUsersQueryDto {
  @ApiPropertyOptional({ example: 1, description: 'Página atual' })
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ example: 10, description: 'Itens por página' })
  @IsOptional()
  limit?: number;

  @ApiPropertyOptional({ example: 'ativa', enum: AccountStatus, description: 'Filtrar por status' })
  @IsOptional()
  @IsEnum(AccountStatus)
  status?: AccountStatus;

  @ApiPropertyOptional({ example: 'joao', description: 'Busca por nome ou email' })
  @IsOptional()
  @IsString()
  search?: string;
}

export class ProfileAuditResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  userPublicId: string;

  @ApiProperty({ example: 'update' })
  action: string;

  @ApiPropertyOptional({ type: Object })
  previousData?: Record<string, any>;

  @ApiPropertyOptional({ type: Object })
  newData?: Record<string, any>;

  @ApiPropertyOptional({ example: ['name', 'phone'] })
  changedFields?: string[];

  @ApiPropertyOptional({ example: '192.168.1.1' })
  ipAddress?: string;

  @ApiPropertyOptional({ example: 'Mozilla/5.0...' })
  userAgent?: string;

  @ApiPropertyOptional({ example: 'admin-user-id' })
  performedBy?: string;

  @ApiPropertyOptional({ example: 'Bloqueio por atividade suspeita' })
  reason?: string;

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z' })
  createdAt: Date;
}

