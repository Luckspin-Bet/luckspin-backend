import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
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
      LoggerUtil.info('Validando credenciais do usuário', {
        module: 'Auth',
        operation: 'validateCredentials',
        collection: 'users',
        email: login.email,
      });

      const user = await this.userService.validateCredentials(
        login.email,
        login.password,
      );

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
      });

      const response = {
        access_token: this.jwtService.sign(
          {
            public_id: user.public_id,
            email: user.email,
            role: user.role,
            permissions: user.permissions,
          },
          {
            secret: this.configService.get('jwtSecret'),
          },
        ),
        user: {
          email: user.email,
          name: user.name,
          role: user.role,
          permissions: user.permissions,
        },
      };

      LoggerUtil.info('Login realizado com sucesso', {
        module: 'Auth',
        userId: user.public_id,
        email: user.email,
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
