import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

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
