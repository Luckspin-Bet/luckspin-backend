import { Injectable } from '@nestjs/common';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Tenant } from '@modules/tenant/tenant.schema';
import { Model } from 'mongoose';
import { LoggerUtil } from '@app/utils/logger.util';
import { PROVIDER } from '@app/providers/enums/providers.enum';
import { HUB_CORE } from '@app/database/mongodb/mongoose.constants';

@Injectable()
export class TenantService {
  constructor(
    @InjectModel(Tenant.name, HUB_CORE) private tenantModel: Model<Tenant>,
  ) {}

  async create(createTenantDto: CreateTenantDto): Promise<Tenant> {
    LoggerUtil.info('Iniciando criação de tenant', {
      module: 'Tenant',
      method: 'create',
      tenantSlug: createTenantDto.slug,
    });

    try {
      LoggerUtil.info('Criando tenant no banco de dados', {
        module: 'Tenant',
        operation: 'insertOne',
        collection: 'tenants',
        tenantSlug: createTenantDto.slug,
      });

      const result = await this.tenantModel.insertOne(createTenantDto);

      LoggerUtil.info('Tenant criado com sucesso', {
        module: 'Tenant',
        tenantSlug: createTenantDto.slug,
        tenantId: result.id.toString(),
      });

      return result;
    } catch (error) {
      LoggerUtil.error(
        'Erro ao criar tenant',
        {
          module: 'Tenant',
          method: 'create',
          tenantSlug: createTenantDto.slug,
        },
        error as Error,
      );
      throw error;
    }
  }

  async findAll() {
    try {
      LoggerUtil.info('Buscando tenants no banco de dados', {
        module: 'Tenant',
        operation: 'find',
        collection: 'tenants',
      });

      const result = await this.tenantModel.find().exec();

      LoggerUtil.info('Tenants encontrados com sucesso', {
        module: 'Tenant',
      });

      return result;
    } catch (error) {
      LoggerUtil.error(
        'Erro ao buscar tenants',
        {
          module: 'Tenant',
          method: 'findAll',
        },
        error as Error,
      );
      throw error;
    }
  }

  async findOne(id: string) {
    LoggerUtil.info('Iniciando busca de tenant por ID', {
      module: 'Tenant',
      method: 'findOne',
      tenantId: id,
    });

    try {
      LoggerUtil.info('Buscando tenant no banco de dados', {
        module: 'Tenant',
        operation: 'findById',
        collection: 'tenants',
        tenantId: id,
      });

      const result = await this.tenantModel.findById(id).exec();

      LoggerUtil.info('Tenant encontrado com sucesso', {
        module: 'Tenant',
        tenantId: id,
      });

      return result;
    } catch (error) {
      LoggerUtil.error(
        'Erro ao buscar tenant',
        {
          module: 'Tenant',
          method: 'findOne',
          tenantId: id,
        },
        error as Error,
      );
      throw error;
    }
  }

  async getTenantBySlug(slug: string): Promise<Tenant | null> {
    return this.tenantModel.findOne({ slug }).exec();
  }

  async getWhitelabel(tenantId: string): Promise<any> {
    return this.tenantModel.findById(tenantId).select('branding').exec();
  }
}
