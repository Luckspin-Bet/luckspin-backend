import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { TentantType } from '@modules/tenant/types/tenant.type';
import { LoginParams, LoginResponse } from './types/login.type';
import { LoggerUtil } from '@app/utils/logger.util';
import { UserService } from '@modules/user/user.service';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {}

  async validateAndLogin(login: LoginParams): Promise<LoginResponse> {
    try {
      LoggerUtil.info('Buscando usuário no banco de dados', {
        module: 'Auth',
        operation: 'find',
        collection: 'users',
        email: login.email,
      });

      const user = await this.userService.find({
        email: login.email,
        password: login.password,
      });

      if (!user) {
        LoggerUtil.warn('Login falhou - credenciais inválidas', {
          module: 'Auth',
          email: login.email,
          reason: 'Invalid credentials',
        });
        throw new Error('Invalid credentials');
      }

      LoggerUtil.info('Usuário encontrado', {
        module: 'Auth',
        userId: user.public_id,
        email: user.email,
        tenantId: user.tenant ? String(user.tenant) : undefined,
      });

      const response = {
        access_token: this.jwtService.sign(
          { ...login, public_id: user.public_id, role: user.permissions },
          {
            secret: this.configService.get('jwtSecret'),
          },
        ),
        user: {
          email: user.email,
          name: user.name,
          permissions: user.permissions,
        },
        tenant: user.tenant as unknown as TentantType,
      };

      LoggerUtil.info('Login realizado com sucesso', {
        module: 'Auth',
        userId: user.public_id,
        email: user.email,
        tenantId: user.tenant ? String(user.tenant) : undefined,
      });

      return response;
    } catch (error) {
      LoggerUtil.error(
        'Erro na validação e login',
        {
          module: 'Auth',
          method: 'validateAndLogin',
          email: login.email,
        },
        error as Error,
      );
      throw error;
    }
  }
}
