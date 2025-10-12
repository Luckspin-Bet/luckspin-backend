import { CurrentTenant } from '@app/decorators/current-tenant.decorator';
import { TenantRequest } from '@app/middlewares/tenant.middleware';
import { OperatorAuthGuard } from '@app/modules/auth/guards/operator-auth.guard';
import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { AuditInterceptor } from '@app/interceptors/audit.interceptor';
import {
  ApiBody,
  ApiHeader,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BingoBridgeService } from './bingo-bridge.service';
import { CreateGameUrlDto } from './dtos/create-game-url.dto';
import {
  BetRequest,
  RefundRequest,
  WalletRequest,
  WalletResponse,
  WinType,
} from './types/bingo-bridge.type';
import { createGameUrlResponse } from './types/game-provider';

@ApiTags('Bingo Bridge')
@Controller('game-bridge/bingo')
// @UseInterceptors(AuditInterceptor)
export class BingoBridgeController {
  constructor(private readonly gameProviderBridgeService: BingoBridgeService) {}

  @Post('/create-game-url')
  @ApiOperation({ summary: 'Create URL for bingo games' })
  @ApiBody({ type: CreateGameUrlDto })
  @ApiResponse({ status: 201, description: 'URL created successfully.' })
  @ApiHeader({
    name: 'x-tenant-id',
    description: 'Tenant ID for multi-tenancy',
    required: true,
  })
  @ApiHeader({
    name: 'x-provider-access-token',
    description: 'Access token for provider authentication',
    required: true,
  })
  @UseGuards(OperatorAuthGuard)
  async createGameUrlRequest(
    @CurrentTenant() tenant: TenantRequest,
    @Body() body: CreateGameUrlDto,
  ): Promise<createGameUrlResponse> {
    return this.gameProviderBridgeService.createGameUrl(tenant, body);
  }

  @GrpcMethod('ProviderService')
  async Wallet(body: WalletRequest): Promise<WalletResponse> {
    try {
      return this.gameProviderBridgeService.wallet(body);
    } catch (e) {
      throw new BadRequestException(e);
    }
  }

  @GrpcMethod('ProviderService')
  async Bet(body: BetRequest) {
    try {
      return this.gameProviderBridgeService.bet(body);
    } catch (e) {
      throw new BadRequestException(e);
    }
  }

  @GrpcMethod('ProviderService')
  async Refund(body: RefundRequest) {
    try {
      return this.gameProviderBridgeService.refund(body);
    } catch (e) {
      throw new BadRequestException(e);
    }
  }

  @GrpcMethod('ProviderService')
  async Winners(body: WinType) {
    return this.gameProviderBridgeService.registerWin(body);
  }
}
