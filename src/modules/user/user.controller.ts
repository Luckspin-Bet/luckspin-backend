import { JwtAuthGuard } from '@app/modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@app/guards/roles.guard';
import { Roles } from '@app/decorators/roles.decorator';
import { Public } from '@app/decorators/public-route.decorator';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto, UpdateConsentDto, ChangePasswordDto } from './dto/update-user.dto';
import { ChangeStatusDto, ListUsersQueryDto, ProfileAuditResponseDto } from './dto/admin-user.dto';
import { UserResponseDto, UserListResponseDto } from './dto/user-response.dto';
import { UserService } from './user.service';
import { AccountStatus } from './enums/account-status.enum';
import { UserRole } from './enums/role.enum';

@ApiTags('Usuários')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // ==================== ROTAS PÚBLICAS ====================

  @Post('register')
  @Public()
  @ApiOperation({
    summary: 'Registrar novo usuário',
    description:
      'Cria uma nova conta de usuário. Requer declaração de maioridade (+18) e aceite dos termos.',
  })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({
    status: 201,
    description: 'Usuário criado com sucesso',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos ou declaração de maioridade não aceita' })
  @ApiResponse({ status: 409, description: 'E-mail ou CPF já cadastrado' })
  async register(@Body() dto: CreateUserDto, @Req() req: Request) {
    const requestInfo = this.getRequestInfo(req);
    const user = await this.userService.create(dto, requestInfo);
    return this.formatResponse(user);
  }

  // ==================== ROTAS AUTENTICADAS ====================

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({
    summary: 'Obter perfil do usuário logado',
    description: 'Retorna os dados do perfil do usuário autenticado',
  })
  @ApiResponse({ status: 200, description: 'Perfil do usuário', type: UserResponseDto })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async getMyProfile(@Req() req: Request) {
    const userId = this.getUserIdFromRequest(req);
    const user = await this.userService.findByPublicId(userId);
    return this.formatResponse(user);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({
    summary: 'Atualizar perfil do usuário logado',
    description: 'Atualiza dados permitidos do perfil (nome, CPF, data nascimento, telefone, endereço)',
  })
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({ status: 200, description: 'Perfil atualizado', type: UserResponseDto })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 409, description: 'CPF já cadastrado por outro usuário' })
  async updateMyProfile(@Body() dto: UpdateUserDto, @Req() req: Request) {
    const userId = this.getUserIdFromRequest(req);
    const requestInfo = this.getRequestInfo(req);
    const user = await this.userService.update(userId, dto, requestInfo);
    return this.formatResponse(user);
  }

  @Patch('me/consent')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({
    summary: 'Atualizar consentimentos',
    description: 'Atualiza aceite de termos e política de privacidade',
  })
  @ApiBody({ type: UpdateConsentDto })
  @ApiResponse({ status: 200, description: 'Consentimentos atualizados', type: UserResponseDto })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async updateConsent(@Body() dto: UpdateConsentDto, @Req() req: Request) {
    const userId = this.getUserIdFromRequest(req);
    const requestInfo = this.getRequestInfo(req);
    const user = await this.userService.updateConsent(userId, dto, requestInfo);
    return this.formatResponse(user);
  }

  @Post('me/change-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Alterar senha',
    description: 'Altera a senha do usuário logado',
  })
  @ApiBody({ type: ChangePasswordDto })
  @ApiResponse({ status: 204, description: 'Senha alterada com sucesso' })
  @ApiResponse({ status: 400, description: 'Senha atual incorreta' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async changePassword(@Body() dto: ChangePasswordDto, @Req() req: Request) {
    const userId = this.getUserIdFromRequest(req);
    const requestInfo = this.getRequestInfo(req);
    await this.userService.changePassword(userId, dto, requestInfo);
  }

  @Delete('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Desativar conta',
    description: 'Desativa a conta do usuário (soft delete)',
  })
  @ApiResponse({ status: 204, description: 'Conta desativada com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async deactivateAccount(@Req() req: Request) {
    const userId = this.getUserIdFromRequest(req);
    const requestInfo = this.getRequestInfo(req);
    await this.userService.softDelete(userId, requestInfo);
  }

  @Get('me/audit')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({
    summary: 'Histórico de alterações do perfil',
    description: 'Retorna o histórico de alterações do perfil do usuário',
  })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Limite de registros' })
  @ApiResponse({
    status: 200,
    description: 'Histórico de auditoria',
    type: [ProfileAuditResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async getMyAuditHistory(@Req() req: Request, @Query('limit') limit?: number) {
    const userId = this.getUserIdFromRequest(req);
    return this.userService.getAuditHistory(userId, limit || 50);
  }

  // ==================== ROTAS ADMINISTRATIVAS ====================

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({
    summary: '[Admin] Listar usuários',
    description: 'Lista todos os usuários com paginação e filtros. Requer role ADMIN.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Página atual' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Itens por página' })
  @ApiQuery({ name: 'status', required: false, enum: AccountStatus, description: 'Filtrar por status' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Buscar por nome ou email' })
  @ApiResponse({ status: 200, description: 'Lista de usuários', type: UserListResponseDto })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async listUsers(@Query() query: ListUsersQueryDto) {
    return this.userService.findAll(query);
  }

  @Get('admin/:publicId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({
    summary: '[Admin] Buscar usuário por ID',
    description: 'Retorna os dados de um usuário específico. Requer role ADMIN.',
  })
  @ApiParam({ name: 'publicId', description: 'ID público do usuário' })
  @ApiResponse({ status: 200, description: 'Dados do usuário', type: UserResponseDto })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async getUserById(@Param('publicId') publicId: string) {
    const user = await this.userService.findByPublicId(publicId);
    return this.formatResponse(user);
  }

  @Patch('admin/:publicId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({
    summary: '[Admin] Atualizar dados de um usuário',
    description: 'Atualiza os dados de um usuário específico. Requer role ADMIN.',
  })
  @ApiParam({ name: 'publicId', description: 'ID público do usuário' })
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({ status: 200, description: 'Usuário atualizado', type: UserResponseDto })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async updateUser(
    @Param('publicId') publicId: string,
    @Body() dto: UpdateUserDto,
    @Req() req: Request,
  ) {
    const requestInfo = this.getRequestInfo(req);
    const user = await this.userService.update(publicId, dto, requestInfo);
    return this.formatResponse(user);
  }

  @Put('admin/:publicId/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({
    summary: '[Admin] Alterar status da conta',
    description:
      'Altera o status da conta do usuário (cadastro_incompleto, kyc_pendente, ativa, bloqueada). Requer role ADMIN.',
  })
  @ApiParam({ name: 'publicId', description: 'ID público do usuário' })
  @ApiBody({ type: ChangeStatusDto })
  @ApiResponse({ status: 200, description: 'Status alterado', type: UserResponseDto })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async changeUserStatus(
    @Param('publicId') publicId: string,
    @Body() dto: ChangeStatusDto,
    @Req() req: Request,
  ) {
    const performedBy = this.getUserIdFromRequest(req);
    const requestInfo = this.getRequestInfo(req);
    const user = await this.userService.changeStatus(
      publicId,
      dto,
      performedBy,
      requestInfo,
    );
    return this.formatResponse(user);
  }

  @Delete('admin/:publicId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('JWT')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: '[Admin] Desativar conta de um usuário',
    description: 'Desativa a conta de um usuário (soft delete). Requer role ADMIN.',
  })
  @ApiParam({ name: 'publicId', description: 'ID público do usuário' })
  @ApiResponse({ status: 204, description: 'Conta desativada' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async deleteUser(@Param('publicId') publicId: string, @Req() req: Request) {
    const requestInfo = this.getRequestInfo(req);
    await this.userService.softDelete(publicId, requestInfo);
  }

  @Get('admin/:publicId/audit')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({
    summary: '[Admin] Histórico de alterações de um usuário',
    description: 'Retorna o histórico de auditoria de um usuário específico. Requer role ADMIN.',
  })
  @ApiParam({ name: 'publicId', description: 'ID público do usuário' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Limite de registros' })
  @ApiResponse({
    status: 200,
    description: 'Histórico de auditoria',
    type: [ProfileAuditResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async getUserAuditHistory(
    @Param('publicId') publicId: string,
    @Query('limit') limit?: number,
  ) {
    return this.userService.getAuditHistory(publicId, limit || 50);
  }

  // ==================== MÉTODOS AUXILIARES ====================

  private getUserIdFromRequest(req: Request): string {
    const user = req['user'] as any;
    return user?.public_id || user?.userId;
  }

  private getRequestInfo(req: Request): { ipAddress?: string; userAgent?: string } {
    return {
      ipAddress:
        (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
        req.socket?.remoteAddress,
      userAgent: req.headers['user-agent'],
    };
  }

  private formatResponse(user: any) {
    if (!user) return null;
    const obj = user.toObject ? user.toObject() : user;
    return {
      public_id: obj.public_id,
      name: obj.name,
      email: obj.email,
      cpf: obj.cpf ? this.maskCpf(obj.cpf) : undefined,
      birthDate: obj.birthDate,
      phone: obj.phone,
      address: obj.address,
      role: obj.role,
      accountStatus: obj.accountStatus,
      isAdultDeclaration: obj.isAdultDeclaration,
      adultDeclarationDate: obj.adultDeclarationDate,
      termsAccepted: obj.termsAccepted,
      termsAcceptedDate: obj.termsAcceptedDate,
      privacyPolicyAccepted: obj.privacyPolicyAccepted,
      privacyPolicyAcceptedDate: obj.privacyPolicyAcceptedDate,
      kycVerifiedAt: obj.kycVerifiedAt,
      lastLoginAt: obj.lastLoginAt,
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }

  private maskCpf(cpf: string): string {
    if (!cpf || cpf.length !== 11) return cpf;
    return `***.***. ${cpf.substring(6, 9)}-${cpf.substring(9)}`;
  }
}
