import { AclGuard } from '@app/modules/acl/acl.guard';
import { JwtAuthGuard } from '@app/modules/auth/guards/jwt-auth.guard';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { TenantService } from './tenant.service';

@UseGuards(AclGuard)
@Controller('tenants')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT')
@ApiTags('Tenant')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new tenant' })
  @ApiBody({ type: CreateTenantDto })
  @ApiResponse({ status: 201, description: 'Tenant created sucefully.' })
  @ApiResponse({ status: 400, description: 'Invalid Data' })
  async create(@Body() createTenantDto: CreateTenantDto) {
    try {
      return this.tenantService.create(createTenantDto);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all tenants' })
  @ApiResponse({ status: 201, description: 'List of tenant retrivied' })
  @ApiResponse({ status: 400, description: 'Invalid Data' })
  async findAll() {
    return this.tenantService.findAll();
  }
}
