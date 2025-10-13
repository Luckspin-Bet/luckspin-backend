import { User } from '@app/modules/user/user.schema';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateUserDto as UserDto } from './dto/create-user.dto';
import { Role } from '@app/modules/user/role.schema';
import { v4 as uuidv4 } from 'uuid';
import { LoggerUtil } from '@app/utils/logger.util';
import { HUB_CORE } from '@app/database/mongodb/mongoose.constants';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name, HUB_CORE) private readonly userModel: Model<User>,
    @InjectModel(Role.name, HUB_CORE) private readonly roleModel: Model<Role>,
  ) {}

  async find(params: Record<string, unknown>): Promise<User | null> {
    try {
      LoggerUtil.info('Buscando usuário no banco de dados', {
        module: 'User',
        operation: 'findOne',
        collection: 'users',
        searchParams: params,
      });

      const user = await this.userModel
        .findOne(params)
        .populate('tenant')
        .exec();

      LoggerUtil.info('Usuário encontrado com sucesso', {
        module: 'User',
        userId: user?.public_id,
        email: user?.email,
      });

      return user;
    } catch (error) {
      LoggerUtil.error(
        'Erro ao buscar usuário',
        {
          module: 'User',
          method: 'find',
          searchParams: params,
        },
        error as Error,
      );
      throw error;
    }
  }

  async create(user: UserDto) {
    LoggerUtil.info('Iniciando criação de usuário', {
      module: 'User',
      method: 'create',
      email: user.email,
      role: user.role,
    });

    try {
      LoggerUtil.info('Buscando permissões da role', {
        module: 'User',
        operation: 'findOne',
        collection: 'roles',
        role: user.role,
      });

      const rolePermissions = await this.roleModel.findOne({ slug: user.role });

      if (!rolePermissions) {
        LoggerUtil.warn('Role não encontrada', {
          module: 'User',
          role: user.role,
        });
        throw new Error('Role not found');
      }

      const userData = {
        ...user,
        public_id: uuidv4(),
        permissions: rolePermissions.permissions,
      };

      LoggerUtil.info('Criando usuário no banco de dados', {
        module: 'User',
        operation: 'insertOne',
        collection: 'users',
        email: user.email,
        role: user.role,
        publicId: userData.public_id,
      });

      const result = await this.userModel.insertOne(userData);

      LoggerUtil.info('Usuário criado com sucesso', {
        module: 'User',
        email: user.email,
        role: user.role,
        publicId: userData.public_id,
      });

      return result;
    } catch (error) {
      LoggerUtil.error(
        'Erro ao criar usuário',
        {
          module: 'User',
          method: 'create',
          email: user.email,
          role: user.role,
        },
        error as Error,
      );
      throw error;
    }
  }

  async findById(id: string) {
    LoggerUtil.info('Iniciando busca de usuário por ID', {
      module: 'User',
      method: 'findById',
      userId: id,
    });

    try {
      LoggerUtil.info('Buscando usuário no banco de dados', {
        module: 'User',
        operation: 'findById',
        collection: 'users',
        userId: id,
      });

      const result = await this.userModel
        .findById(id)
        .populate('tenant')
        .exec();

      LoggerUtil.info('Usuário encontrado com sucesso', {
        module: 'User',
        userId: id,
        email: result?.email,
      });

      return result;
    } catch (error) {
      LoggerUtil.error(
        'Erro ao buscar usuário por ID',
        {
          module: 'User',
          method: 'findById',
          userId: id,
        },
        error as Error,
      );
      throw error;
    }
  }

  async update(id: string, user: Partial<UserDto>) {
    LoggerUtil.info('Iniciando atualização de usuário', {
      module: 'User',
      method: 'update',
      userId: id,
    });

    try {
      LoggerUtil.info('Atualizando usuário no banco de dados', {
        module: 'User',
        operation: 'findByIdAndUpdate',
        collection: 'users',
        userId: id,
      });

      const updatedUser = await this.userModel
        .findByIdAndUpdate(id, user, {
          new: true,
        })
        .exec();

      if (!updatedUser) {
        LoggerUtil.warn('Usuário não encontrado para atualização', {
          module: 'User',
          userId: id,
        });
        throw new Error('User not found');
      }

      LoggerUtil.info('Usuário atualizado com sucesso', {
        module: 'User',
        userId: id,
        email: updatedUser.email,
      });

      return updatedUser;
    } catch (error) {
      LoggerUtil.error(
        'Erro ao atualizar usuário',
        {
          module: 'User',
          method: 'update',
          userId: id,
        },
        error as Error,
      );
      throw error;
    }
  }
}
