import { User } from '@app/modules/user/user.schema';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto, UpdateConsentDto, ChangePasswordDto } from './dto/update-user.dto';
import { ChangeStatusDto, ListUsersQueryDto } from './dto/admin-user.dto';
import { Role } from '@app/modules/user/role.schema';
import { ProfileAudit, AuditAction } from './schemas/profile-audit.schema';
import { AccountStatus } from './enums/account-status.enum';
import { v4 as uuidv4 } from 'uuid';
import { LoggerUtil } from '@app/utils/logger.util';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Role.name) private readonly roleModel: Model<Role>,
    @InjectModel(ProfileAudit.name)
    private readonly profileAuditModel: Model<ProfileAudit>,
  ) {}

  /**
   * Cria um novo usuário
   */
  async create(
    dto: CreateUserDto,
    requestInfo?: { ipAddress?: string; userAgent?: string },
  ): Promise<User> {
    LoggerUtil.info('Iniciando criação de usuário', {
      module: 'User',
      method: 'create',
      email: dto.email,
    });

    // Validar declaração de maioridade
    if (!dto.isAdultDeclaration) {
      throw new BadRequestException(
        'Declaração de maioridade é obrigatória para criar conta',
      );
    }

    // Validar aceite de termos
    if (!dto.termsAccepted || !dto.privacyPolicyAccepted) {
      throw new BadRequestException(
        'Aceite dos termos e política de privacidade é obrigatório',
      );
    }

    // Verificar se email já existe
    const existingEmail = await this.userModel.findOne({
      email: dto.email,
      isDeleted: false,
    });
    if (existingEmail) {
      throw new ConflictException('E-mail já cadastrado');
    }

    // Verificar se CPF já existe (se fornecido)
    if (dto.cpf) {
      const normalizedCpf = this.normalizeCpf(dto.cpf);
      const existingCpf = await this.userModel.findOne({
        cpf: normalizedCpf,
        isDeleted: false,
      });
      if (existingCpf) {
        throw new ConflictException('CPF já cadastrado');
      }
    }

    // Buscar permissões da role (se fornecida)
    let permissions: string[] = [];
    if (dto.role) {
      const role = await this.roleModel.findOne({ slug: dto.role });
      if (role) {
        permissions = role.permissions;
      }
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Determinar status inicial
    const accountStatus = this.determineInitialStatus(dto);

    const now = new Date();
    const userData = {
      public_id: uuidv4(),
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      cpf: dto.cpf ? this.normalizeCpf(dto.cpf) : undefined,
      birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
      phone: dto.phone,
      address: dto.address
        ? { ...dto.address, country: dto.address.country || 'Brasil' }
        : undefined,
      permissions,
      accountStatus,
      isAdultDeclaration: true,
      adultDeclarationDate: now,
      termsAccepted: true,
      termsAcceptedDate: now,
      privacyPolicyAccepted: true,
      privacyPolicyAcceptedDate: now,
      isDeleted: false,
      role: dto.role || 'user',
    };

    const user = await this.userModel.create(userData);

    // Registrar auditoria
    await this.createAuditLog({
      userId: user._id as Types.ObjectId,
      userPublicId: user.public_id,
      action: AuditAction.CREATE,
      newData: this.sanitizeUserData(userData),
      ipAddress: requestInfo?.ipAddress,
      userAgent: requestInfo?.userAgent,
    });

    LoggerUtil.info('Usuário criado com sucesso', {
      module: 'User',
      userId: user.public_id,
      email: user.email,
      accountStatus: user.accountStatus,
    });

    return user;
  }

  /**
   * Busca usuário por parâmetros
   */
  async find(params: Record<string, unknown>): Promise<User | null> {
    // Remove password from params to avoid direct password comparison
    const { password, ...searchParams } = params;
    return this.userModel
      .findOne({ ...searchParams, isDeleted: false })
      .select('-password')
      .exec();
  }

  /**
   * Valida credenciais do usuário para login
   */
  async validateCredentials(
    email: string,
    password: string,
  ): Promise<User | null> {
    const user = await this.userModel
      .findOne({ email, isDeleted: false })
      .exec();

    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return null;
    }

    // Atualiza lastLoginAt
    await this.userModel.findByIdAndUpdate(user._id, {
      lastLoginAt: new Date(),
    });

    return user;
  }

  /**
   * Busca usuário por ID público
   */
  async findByPublicId(publicId: string): Promise<User | null> {
    const user = await this.userModel
      .findOne({ public_id: publicId, isDeleted: false })
      .select('-password')
      .exec();

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  /**
   * Busca usuário por email (incluindo senha para auth)
   */
  async findByEmailForAuth(email: string): Promise<User | null> {
    return this.userModel.findOne({ email, isDeleted: false }).exec();
  }

  /**
   * Lista usuários com paginação e filtros
   */
  async findAll(query: ListUsersQueryDto) {
    const { page = 1, limit = 10, status, search } = query;
    const skip = (page - 1) * limit;

    const filter: any = { isDeleted: false };

    if (status) {
      filter.accountStatus = status;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      this.userModel
        .find(filter)
        .select('-password')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.userModel.countDocuments(filter),
    ]);

    return {
      users: users.map((u) => this.formatUserResponse(u)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Atualiza dados do usuário
   */
  async update(
    publicId: string,
    dto: UpdateUserDto,
    requestInfo?: { ipAddress?: string; userAgent?: string },
  ): Promise<User> {
    const user = await this.userModel.findOne({
      public_id: publicId,
      isDeleted: false,
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Guardar dados anteriores para auditoria
    const previousData = this.sanitizeUserData(user.toObject());

    // Verificar se CPF está sendo alterado e se já existe
    if (dto.cpf) {
      // Sempre normalizar o CPF antes de qualquer comparação
      const normalizedCpf = this.normalizeCpf(dto.cpf);
      dto.cpf = normalizedCpf;

      // Verificar se é diferente do atual e se já existe em outro usuário
      if (normalizedCpf !== user.cpf) {
        const existingCpf = await this.userModel.findOne({
          cpf: normalizedCpf,
          isDeleted: false,
          _id: { $ne: user._id },
        });
        if (existingCpf) {
          throw new ConflictException('CPF já cadastrado por outro usuário');
        }
      }
    }

    // Atualizar campos
    const updateData: any = {};
    const changedFields: string[] = [];

    if (dto.name && dto.name !== user.name) {
      updateData.name = dto.name;
      changedFields.push('name');
    }
    if (dto.cpf && dto.cpf !== user.cpf) {
      updateData.cpf = dto.cpf;
      changedFields.push('cpf');
    }
    if (dto.birthDate) {
      const newBirthDate = new Date(dto.birthDate);
      if (!user.birthDate || newBirthDate.getTime() !== user.birthDate.getTime()) {
        updateData.birthDate = newBirthDate;
        changedFields.push('birthDate');
      }
    }
    if (dto.phone && dto.phone !== user.phone) {
      updateData.phone = dto.phone;
      changedFields.push('phone');
    }
    if (dto.address) {
      updateData.address = {
        ...dto.address,
        country: dto.address.country || 'Brasil',
      };
      changedFields.push('address');
    }

    if (changedFields.length === 0) {
      return user;
    }

    // Verificar se deve atualizar status
    const newStatus = this.determineStatusAfterUpdate(user, updateData);
    if (newStatus !== user.accountStatus) {
      updateData.accountStatus = newStatus;
      changedFields.push('accountStatus');
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(user._id, updateData, { new: true })
      .select('-password')
      .exec();

    // Registrar auditoria
    await this.createAuditLog({
      userId: user._id as Types.ObjectId,
      userPublicId: user.public_id,
      action: AuditAction.UPDATE,
      previousData,
      newData: this.sanitizeUserData(updatedUser!.toObject()),
      changedFields,
      ipAddress: requestInfo?.ipAddress,
      userAgent: requestInfo?.userAgent,
    });

    LoggerUtil.info('Usuário atualizado com sucesso', {
      module: 'User',
      userId: publicId,
      changedFields,
    });

    return updatedUser!;
  }

  /**
   * Atualiza consentimentos do usuário
   */
  async updateConsent(
    publicId: string,
    dto: UpdateConsentDto,
    requestInfo?: { ipAddress?: string; userAgent?: string },
  ): Promise<User> {
    const user = await this.userModel.findOne({
      public_id: publicId,
      isDeleted: false,
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const previousData = this.sanitizeUserData(user.toObject());
    const updateData: any = {};
    const changedFields: string[] = [];
    const now = new Date();

    if (dto.termsAccepted !== undefined && dto.termsAccepted !== user.termsAccepted) {
      updateData.termsAccepted = dto.termsAccepted;
      updateData.termsAcceptedDate = dto.termsAccepted ? now : null;
      changedFields.push('termsAccepted');
    }

    if (
      dto.privacyPolicyAccepted !== undefined &&
      dto.privacyPolicyAccepted !== user.privacyPolicyAccepted
    ) {
      updateData.privacyPolicyAccepted = dto.privacyPolicyAccepted;
      updateData.privacyPolicyAcceptedDate = dto.privacyPolicyAccepted ? now : null;
      changedFields.push('privacyPolicyAccepted');
    }

    if (changedFields.length === 0) {
      return user;
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(user._id, updateData, { new: true })
      .select('-password')
      .exec();

    await this.createAuditLog({
      userId: user._id as Types.ObjectId,
      userPublicId: user.public_id,
      action: AuditAction.CONSENT_UPDATE,
      previousData,
      newData: this.sanitizeUserData(updatedUser!.toObject()),
      changedFields,
      ipAddress: requestInfo?.ipAddress,
      userAgent: requestInfo?.userAgent,
    });

    return updatedUser!;
  }

  /**
   * Altera senha do usuário
   */
  async changePassword(
    publicId: string,
    dto: ChangePasswordDto,
    requestInfo?: { ipAddress?: string; userAgent?: string },
  ): Promise<void> {
    const user = await this.userModel.findOne({
      public_id: publicId,
      isDeleted: false,
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Verificar senha atual
    const isPasswordValid = await bcrypt.compare(dto.currentPassword, user.password);
    if (!isPasswordValid) {
      throw new BadRequestException('Senha atual incorreta');
    }

    // Hash da nova senha
    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

    await this.userModel.findByIdAndUpdate(user._id, {
      password: hashedPassword,
    });

    await this.createAuditLog({
      userId: user._id as Types.ObjectId,
      userPublicId: user.public_id,
      action: AuditAction.PASSWORD_CHANGE,
      ipAddress: requestInfo?.ipAddress,
      userAgent: requestInfo?.userAgent,
    });

    LoggerUtil.info('Senha alterada com sucesso', {
      module: 'User',
      userId: publicId,
    });
  }

  /**
   * Altera status da conta (admin)
   */
  async changeStatus(
    publicId: string,
    dto: ChangeStatusDto,
    performedBy: string,
    requestInfo?: { ipAddress?: string; userAgent?: string },
  ): Promise<User> {
    const user = await this.userModel.findOne({
      public_id: publicId,
      isDeleted: false,
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const previousStatus = user.accountStatus;

    const updatedUser = await this.userModel
      .findByIdAndUpdate(
        user._id,
        { accountStatus: dto.status },
        { new: true },
      )
      .select('-password')
      .exec();

    await this.createAuditLog({
      userId: user._id as Types.ObjectId,
      userPublicId: user.public_id,
      action: AuditAction.STATUS_CHANGE,
      previousData: { accountStatus: previousStatus },
      newData: { accountStatus: dto.status },
      changedFields: ['accountStatus'],
      performedBy,
      reason: dto.reason,
      ipAddress: requestInfo?.ipAddress,
      userAgent: requestInfo?.userAgent,
    });

    LoggerUtil.info('Status do usuário alterado', {
      module: 'User',
      userId: publicId,
      previousStatus,
      newStatus: dto.status,
      performedBy,
    });

    return updatedUser!;
  }

  /**
   * Soft delete do usuário
   */
  async softDelete(
    publicId: string,
    requestInfo?: { ipAddress?: string; userAgent?: string },
  ): Promise<void> {
    const user = await this.userModel.findOne({
      public_id: publicId,
      isDeleted: false,
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    await this.userModel.findByIdAndUpdate(user._id, {
      isDeleted: true,
      deletedAt: new Date(),
      accountStatus: AccountStatus.BLOQUEADA,
    });

    await this.createAuditLog({
      userId: user._id as Types.ObjectId,
      userPublicId: user.public_id,
      action: AuditAction.DELETE,
      previousData: { isDeleted: false },
      newData: { isDeleted: true, deletedAt: new Date() },
      ipAddress: requestInfo?.ipAddress,
      userAgent: requestInfo?.userAgent,
    });

    LoggerUtil.info('Usuário desativado (soft delete)', {
      module: 'User',
      userId: publicId,
    });
  }

  /**
   * Busca histórico de auditoria do usuário
   */
  async getAuditHistory(publicId: string, limit = 50): Promise<ProfileAudit[]> {
    return this.profileAuditModel
      .find({ userPublicId: publicId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }

  /**
   * Registra login do usuário
   */
  async registerLogin(
    publicId: string,
    requestInfo?: { ipAddress?: string; userAgent?: string },
  ): Promise<void> {
    const user = await this.userModel.findOne({
      public_id: publicId,
      isDeleted: false,
    });

    if (!user) return;

    await this.userModel.findByIdAndUpdate(user._id, {
      lastLoginAt: new Date(),
    });

    await this.createAuditLog({
      userId: user._id as Types.ObjectId,
      userPublicId: user.public_id,
      action: AuditAction.LOGIN,
      ipAddress: requestInfo?.ipAddress,
      userAgent: requestInfo?.userAgent,
    });
  }

  // === Métodos privados auxiliares ===

  private normalizeCpf(cpf: string): string {
    return cpf.replace(/\D/g, '');
  }

  private determineInitialStatus(dto: CreateUserDto): AccountStatus {
    // Se tem todos os dados obrigatórios completos, vai para KYC pendente
    if (dto.cpf && dto.birthDate && dto.phone && dto.address) {
      return AccountStatus.KYC_PENDENTE;
    }
    return AccountStatus.CADASTRO_INCOMPLETO;
  }

  private determineStatusAfterUpdate(user: User, updateData: any): AccountStatus {
    // Se estava com cadastro incompleto e agora tem todos os dados
    if (user.accountStatus === AccountStatus.CADASTRO_INCOMPLETO) {
      const cpf = updateData.cpf || user.cpf;
      const birthDate = updateData.birthDate || user.birthDate;
      const phone = updateData.phone || user.phone;
      const address = updateData.address || user.address;

      if (cpf && birthDate && phone && address) {
        return AccountStatus.KYC_PENDENTE;
      }
    }
    return user.accountStatus;
  }

  private sanitizeUserData(data: any): Record<string, any> {
    const sanitized = { ...data };
    delete sanitized.password;
    delete sanitized.__v;
    return sanitized;
  }

  private formatUserResponse(user: User): any {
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

  private async createAuditLog(data: {
    userId: Types.ObjectId;
    userPublicId: string;
    action: AuditAction;
    previousData?: Record<string, any>;
    newData?: Record<string, any>;
    changedFields?: string[];
    performedBy?: string;
    reason?: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    try {
      await this.profileAuditModel.create(data);
    } catch (error) {
      LoggerUtil.error(
        'Erro ao criar log de auditoria',
        { module: 'User', userPublicId: data.userPublicId },
        error as Error,
      );
    }
  }
}
