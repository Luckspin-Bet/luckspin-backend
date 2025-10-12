import { IsNotEmpty, IsString, IsObject, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { WhiteLabel } from '../types/tenant.type';

export class CreateTenantDto {
  @ApiProperty({ example: 'nebula-slug', description: 'Slug único do tenant' })
  @IsNotEmpty()
  @IsString()
  slug: string;

  @ApiProperty({ example: 'nebula', description: 'Subdomínio único do tenant' })
  @IsNotEmpty()
  @IsString()
  subdomain: string;

  @ApiProperty({
    example: 'nebula_core',
    description: 'Nome do banco de dados do tenant',
  })
  @IsNotEmpty()
  @IsString()
  dbName: string;
}
