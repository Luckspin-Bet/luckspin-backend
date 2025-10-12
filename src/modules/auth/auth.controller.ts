import { EnvironmentVariables } from '@app/config/env-vars.config';
import { Public } from '@app/decorators/public-route.decorator';
import { Body, Controller, Post, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { LoginDto } from './dtos/login.dto';
import { Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService<EnvironmentVariables>,
  ) {}

  @Public()
  @Post('login')
  async login(@Body() body: LoginDto, @Res() res: Response) {
    try {
      res.status(200).send(await this.authService.validateAndLogin(body));
    } catch (error) {
      res.status(error.status || 401).send({ message: error.message });
      throw error;
    }
  }

  @Public()
  @Post('debug')
  debugEnv() {
    return {
      jwtSecret: this.configService.get('jwtSecret'),
      jwtExpiresIn: this.configService.get('jwtExpiresIn'),
    };
  }
}
