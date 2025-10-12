import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { TentantType } from '../core/tenant/types/tenant.type';
import { UserService } from '../core/user/user.service';
import { LoginParams, LoginResponse } from './types/login.type';
import { LoggerUtil } from '@app/utils/logger.util';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {}

  async validateAndLogin(login: LoginParams): Promise<LoginResponse> {
    LoggerUtil.info('Iniciando validação e login', {
      module: 'Auth',
      method: 'validateAndLogin',
      email: login.email,
    });

    try {
      LoggerUtil.info('Buscando usuário no banco de dados', {
        module: 'Auth',
        operation: 'find',
        collection: 'users',
        email: login.email,
      });

      // Find user by email and then compare hashed password
      const user = await this.userService.find({ email: login.email });

      if (!user) {
        LoggerUtil.warn('Login falhou - credenciais inválidas', {
          module: 'Auth',
          email: login.email,
          reason: 'Invalid credentials',
        });
        throw new Error('Invalid credentials');
      }

      const passwordMatches = await bcrypt.compare(
        login.password,
        // user.password is expected to be hashed
        (user as any).password,
      );

      if (!passwordMatches) {
        LoggerUtil.warn('Login falhou - senha incorreta', {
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
