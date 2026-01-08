import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user.service';
import { User } from '../user.schema';
import { Role } from '../role.schema';
import { ProfileAudit, AuditAction } from '../schemas/profile-audit.schema';
import { AccountStatus } from '../enums/account-status.enum';
import { UserRole } from '../enums/role.enum';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

// Mock uuid
jest.mock('uuid', () => ({
  v4: jest.fn(() => 'test-uuid-1234'),
}));

// Mock bcrypt
jest.mock('bcrypt', () => ({
  hash: jest.fn((password: string) => Promise.resolve(`hashed_${password}`)),
  compare: jest.fn((password: string, hash: string) =>
    Promise.resolve(hash === `hashed_${password}`),
  ),
}));

// Mock LoggerUtil
jest.mock('@app/utils/logger.util', () => ({
  LoggerUtil: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

describe('UserService', () => {
  let service: UserService;
  let userModel: Model<User>;
  let roleModel: Model<Role>;
  let profileAuditModel: Model<ProfileAudit>;

  const mockObjectId = new Types.ObjectId();

  const mockUser = {
    _id: mockObjectId,
    public_id: 'test-uuid-1234',
    name: 'João da Silva',
    email: 'joao@email.com',
    password: 'hashed_Senha@123',
    cpf: '12345678900',
    birthDate: new Date('1990-05-15'),
    phone: '11999998888',
    address: {
      street: 'Rua das Flores',
      number: '123',
      neighborhood: 'Centro',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01234567',
      country: 'Brasil',
    },
    permissions: ['read:player'],
    role: UserRole.USER,
    accountStatus: AccountStatus.CADASTRO_INCOMPLETO,
    isAdultDeclaration: true,
    adultDeclarationDate: new Date(),
    termsAccepted: true,
    termsAcceptedDate: new Date(),
    privacyPolicyAccepted: true,
    privacyPolicyAcceptedDate: new Date(),
    isDeleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    toObject: jest.fn().mockReturnThis(),
  };

  const mockRole = {
    _id: new Types.ObjectId(),
    name: 'User',
    slug: 'user',
    permissions: ['read:player'],
  };

  const createMockUserModel = () => ({
    findOne: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    countDocuments: jest.fn(),
    create: jest.fn(),
  });

  const createMockRoleModel = () => ({
    findOne: jest.fn(),
  });

  const createMockProfileAuditModel = () => ({
    create: jest.fn(),
    find: jest.fn(),
  });

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getModelToken(User.name),
          useValue: createMockUserModel(),
        },
        {
          provide: getModelToken(Role.name),
          useValue: createMockRoleModel(),
        },
        {
          provide: getModelToken(ProfileAudit.name),
          useValue: createMockProfileAuditModel(),
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    userModel = module.get<Model<User>>(getModelToken(User.name));
    roleModel = module.get<Model<Role>>(getModelToken(Role.name));
    profileAuditModel = module.get<Model<ProfileAudit>>(
      getModelToken(ProfileAudit.name),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createUserDto: CreateUserDto = {
      name: 'João da Silva',
      email: 'joao@email.com',
      password: 'Senha@123',
      cpf: '123.456.789-00',
      birthDate: '1990-05-15',
      phone: '11999998888',
      address: {
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '01234-567',
      },
      isAdultDeclaration: true,
      termsAccepted: true,
      privacyPolicyAccepted: true,
    };

    it('should create a user successfully', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(null);
      jest.spyOn(roleModel, 'findOne').mockResolvedValue(null);
      jest.spyOn(userModel, 'create').mockResolvedValue(mockUser as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      const result = await service.create(createUserDto);

      expect(result).toBeDefined();
      expect(result.public_id).toBe('test-uuid-1234');
      expect(userModel.create).toHaveBeenCalled();
      expect(profileAuditModel.create).toHaveBeenCalled();
    });

    it('should throw BadRequestException if isAdultDeclaration is false', async () => {
      const dto = { ...createUserDto, isAdultDeclaration: false };

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(dto)).rejects.toThrow(
        'Declaração de maioridade é obrigatória para criar conta',
      );
    });

    it('should throw BadRequestException if termsAccepted is false', async () => {
      const dto = { ...createUserDto, termsAccepted: false };

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(dto)).rejects.toThrow(
        'Aceite dos termos e política de privacidade é obrigatório',
      );
    });

    it('should throw BadRequestException if privacyPolicyAccepted is false', async () => {
      const dto = { ...createUserDto, privacyPolicyAccepted: false };

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw ConflictException if email already exists', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);

      await expect(service.create(createUserDto)).rejects.toThrow(
        ConflictException,
      );
      
      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);
      await expect(service.create(createUserDto)).rejects.toThrow(
        'E-mail já cadastrado',
      );
    });

    it('should throw ConflictException if CPF already exists', async () => {
      jest
        .spyOn(userModel, 'findOne')
        .mockResolvedValueOnce(null) // email check
        .mockResolvedValueOnce(mockUser as any); // cpf check

      await expect(service.create(createUserDto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should set permissions from role if role is provided', async () => {
      const dtoWithRole = { ...createUserDto, role: UserRole.USER };

      jest.spyOn(userModel, 'findOne').mockResolvedValue(null);
      jest.spyOn(roleModel, 'findOne').mockResolvedValue(mockRole as any);
      jest.spyOn(userModel, 'create').mockResolvedValue(mockUser as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      await service.create(dtoWithRole);

      expect(roleModel.findOne).toHaveBeenCalledWith({ slug: UserRole.USER });
    });

    it('should create user without optional fields', async () => {
      const minimalDto: CreateUserDto = {
        name: 'Teste',
        email: 'teste@email.com',
        password: 'Senha@123',
        isAdultDeclaration: true,
        termsAccepted: true,
        privacyPolicyAccepted: true,
      };

      jest.spyOn(userModel, 'findOne').mockResolvedValue(null);
      jest.spyOn(roleModel, 'findOne').mockResolvedValue(null);
      jest.spyOn(userModel, 'create').mockResolvedValue({
        ...mockUser,
        cpf: undefined,
        birthDate: undefined,
        phone: undefined,
        address: undefined,
      } as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      const result = await service.create(minimalDto);
      expect(result).toBeDefined();
    });

    it('should set accountStatus to KYC_PENDENTE if all required fields are provided', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(null);
      jest.spyOn(roleModel, 'findOne').mockResolvedValue(null);
      jest.spyOn(userModel, 'create').mockImplementation((data: any) => {
        return Promise.resolve({
          ...mockUser,
          accountStatus: data.accountStatus,
        } as any);
      });
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      await service.create(createUserDto);

      expect(userModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          accountStatus: AccountStatus.KYC_PENDENTE,
        }),
      );
    });
  });

  describe('find', () => {
    it('should find user by params', async () => {
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockUser);
      jest.spyOn(userModel, 'findOne').mockReturnValue({
        select: selectMock,
        exec: execMock,
      } as any);

      const result = await service.find({ email: 'joao@email.com' });

      expect(result).toEqual(mockUser);
      expect(userModel.findOne).toHaveBeenCalledWith({
        email: 'joao@email.com',
        isDeleted: false,
      });
    });

    it('should return null if user not found', async () => {
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(userModel, 'findOne').mockReturnValue({
        select: selectMock,
        exec: execMock,
      } as any);

      const result = await service.find({ email: 'notfound@email.com' });

      expect(result).toBeNull();
    });

    it('should exclude password from search params', async () => {
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockUser);
      jest.spyOn(userModel, 'findOne').mockReturnValue({
        select: selectMock,
        exec: execMock,
      } as any);

      await service.find({ email: 'joao@email.com', password: 'secret' });

      expect(userModel.findOne).toHaveBeenCalledWith({
        email: 'joao@email.com',
        isDeleted: false,
      });
    });
  });

  describe('validateCredentials', () => {
    it('should return user if credentials are valid', async () => {
      const execMock = jest.fn().mockResolvedValue(mockUser);
      jest.spyOn(userModel, 'findOne').mockReturnValue({ exec: execMock } as any);
      jest.spyOn(userModel, 'findByIdAndUpdate').mockResolvedValue(mockUser as any);

      const result = await service.validateCredentials(
        'joao@email.com',
        'Senha@123',
      );

      expect(result).toEqual(mockUser);
      expect(userModel.findByIdAndUpdate).toHaveBeenCalled();
    });

    it('should return null if user not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(userModel, 'findOne').mockReturnValue({ exec: execMock } as any);

      const result = await service.validateCredentials(
        'notfound@email.com',
        'password',
      );

      expect(result).toBeNull();
    });

    it('should return null if password is invalid', async () => {
      const execMock = jest.fn().mockResolvedValue(mockUser);
      jest.spyOn(userModel, 'findOne').mockReturnValue({ exec: execMock } as any);

      const result = await service.validateCredentials(
        'joao@email.com',
        'wrongpassword',
      );

      expect(result).toBeNull();
    });
  });

  describe('findByPublicId', () => {
    it('should find user by public ID', async () => {
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockUser);
      jest.spyOn(userModel, 'findOne').mockReturnValue({
        select: selectMock,
        exec: execMock,
      } as any);

      const result = await service.findByPublicId('test-uuid-1234');

      expect(result).toEqual(mockUser);
    });

    it('should throw NotFoundException if user not found', async () => {
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(userModel, 'findOne').mockReturnValue({
        select: selectMock,
        exec: execMock,
      } as any);

      await expect(service.findByPublicId('not-found-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findByEmailForAuth', () => {
    it('should find user by email including password', async () => {
      const execMock = jest.fn().mockResolvedValue(mockUser);
      jest.spyOn(userModel, 'findOne').mockReturnValue({ exec: execMock } as any);

      const result = await service.findByEmailForAuth('joao@email.com');

      expect(result).toEqual(mockUser);
      expect(userModel.findOne).toHaveBeenCalledWith({
        email: 'joao@email.com',
        isDeleted: false,
      });
    });
  });

  describe('findAll', () => {
    it('should return paginated list of users', async () => {
      const mockUsers = [mockUser, { ...mockUser, public_id: 'uuid-2' }];
      const selectMock = jest.fn().mockReturnThis();
      const skipMock = jest.fn().mockReturnThis();
      const limitMock = jest.fn().mockReturnThis();
      const sortMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockUsers);

      jest.spyOn(userModel, 'find').mockReturnValue({
        select: selectMock,
        skip: skipMock,
        limit: limitMock,
        sort: sortMock,
        exec: execMock,
      } as any);
      jest.spyOn(userModel, 'countDocuments').mockResolvedValue(2);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.users).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it('should filter by status', async () => {
      const selectMock = jest.fn().mockReturnThis();
      const skipMock = jest.fn().mockReturnThis();
      const limitMock = jest.fn().mockReturnThis();
      const sortMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue([mockUser]);

      jest.spyOn(userModel, 'find').mockReturnValue({
        select: selectMock,
        skip: skipMock,
        limit: limitMock,
        sort: sortMock,
        exec: execMock,
      } as any);
      jest.spyOn(userModel, 'countDocuments').mockResolvedValue(1);

      await service.findAll({
        page: 1,
        limit: 10,
        status: AccountStatus.ATIVA,
      });

      expect(userModel.find).toHaveBeenCalledWith(
        expect.objectContaining({
          accountStatus: AccountStatus.ATIVA,
        }),
      );
    });

    it('should filter by search term', async () => {
      const selectMock = jest.fn().mockReturnThis();
      const skipMock = jest.fn().mockReturnThis();
      const limitMock = jest.fn().mockReturnThis();
      const sortMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue([mockUser]);

      jest.spyOn(userModel, 'find').mockReturnValue({
        select: selectMock,
        skip: skipMock,
        limit: limitMock,
        sort: sortMock,
        exec: execMock,
      } as any);
      jest.spyOn(userModel, 'countDocuments').mockResolvedValue(1);

      await service.findAll({ page: 1, limit: 10, search: 'joao' });

      expect(userModel.find).toHaveBeenCalledWith(
        expect.objectContaining({
          $or: [
            { name: { $regex: 'joao', $options: 'i' } },
            { email: { $regex: 'joao', $options: 'i' } },
          ],
        }),
      );
    });

    it('should use default pagination values', async () => {
      const selectMock = jest.fn().mockReturnThis();
      const skipMock = jest.fn().mockReturnThis();
      const limitMock = jest.fn().mockReturnThis();
      const sortMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue([]);

      jest.spyOn(userModel, 'find').mockReturnValue({
        select: selectMock,
        skip: skipMock,
        limit: limitMock,
        sort: sortMock,
        exec: execMock,
      } as any);
      jest.spyOn(userModel, 'countDocuments').mockResolvedValue(0);

      const result = await service.findAll({});

      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });
  });

  describe('update', () => {
    const updateDto: UpdateUserDto = {
      name: 'João Atualizado',
      phone: '11888887777',
    };

    it('should update user successfully', async () => {
      const updatedUser = { ...mockUser, ...updateDto };
      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(updatedUser);
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue({
        select: selectMock,
        exec: execMock,
      } as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      const result = await service.update('test-uuid-1234', updateDto);

      expect(result.name).toBe('João Atualizado');
      expect(profileAuditModel.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if user not found', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(null);

      await expect(
        service.update('not-found-id', updateDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if CPF already exists for another user', async () => {
      const dtoWithCpf = { ...updateDto, cpf: '111.222.333-44' };
      const anotherUser = { ...mockUser, _id: new Types.ObjectId() };

      jest
        .spyOn(userModel, 'findOne')
        .mockResolvedValueOnce(mockUser as any) // user lookup
        .mockResolvedValueOnce(anotherUser as any); // cpf check

      await expect(
        service.update('test-uuid-1234', dtoWithCpf),
      ).rejects.toThrow(ConflictException);
    });

    it('should return user without changes if no fields changed', async () => {
      const unchangedDto = { name: mockUser.name };
      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);

      const result = await service.update('test-uuid-1234', unchangedDto);

      expect(result).toEqual(mockUser);
      expect(userModel.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it('should update birthDate correctly', async () => {
      const dtoWithBirthDate = { birthDate: '2000-01-01' };
      const updatedUser = {
        ...mockUser,
        birthDate: new Date('2000-01-01'),
        toObject: jest.fn().mockReturnThis(),
      };

      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(updatedUser);
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue({
        select: selectMock,
        exec: execMock,
      } as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      const result = await service.update('test-uuid-1234', dtoWithBirthDate);

      expect(result).toBeDefined();
    });

    it('should update CPF and normalize it', async () => {
      const dtoWithCpf = { cpf: '111.222.333-44' };
      const userWithoutCpf = { ...mockUser, cpf: undefined };
      const updatedUser = {
        ...mockUser,
        cpf: '11122233344',
        toObject: jest.fn().mockReturnThis(),
      };

      jest.spyOn(userModel, 'findOne')
        .mockResolvedValueOnce(userWithoutCpf as any)
        .mockResolvedValueOnce(null); // cpf not exists
      
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(updatedUser);
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue({
        select: selectMock,
        exec: execMock,
      } as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      const result = await service.update('test-uuid-1234', dtoWithCpf);

      expect(result).toBeDefined();
    });

    it('should update address with default country', async () => {
      const dtoWithAddress = {
        address: {
          street: 'Nova Rua',
          number: '456',
          neighborhood: 'Novo Bairro',
          city: 'Rio de Janeiro',
          state: 'RJ',
          zipCode: '12345678',
        },
      };
      const updatedUser = {
        ...mockUser,
        address: { ...dtoWithAddress.address, country: 'Brasil' },
        toObject: jest.fn().mockReturnThis(),
      };

      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(updatedUser);
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue({
        select: selectMock,
        exec: execMock,
      } as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      await service.update('test-uuid-1234', dtoWithAddress);

      expect(userModel.findByIdAndUpdate).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          address: expect.objectContaining({ country: 'Brasil' }),
        }),
        expect.anything(),
      );
    });

    it('should update status to KYC_PENDENTE when all required fields are complete', async () => {
      const userIncomplete = {
        ...mockUser,
        accountStatus: AccountStatus.CADASTRO_INCOMPLETO,
        cpf: undefined,
        birthDate: undefined,
        phone: undefined,
        address: undefined,
        toObject: jest.fn().mockReturnThis(),
      };

      const completeDto = {
        cpf: '111.222.333-44',
        birthDate: '1990-01-01',
        phone: '11999999999',
        address: {
          street: 'Rua',
          number: '1',
          neighborhood: 'Bairro',
          city: 'Cidade',
          state: 'SP',
          zipCode: '12345678',
        },
      };

      jest.spyOn(userModel, 'findOne')
        .mockResolvedValueOnce(userIncomplete as any)
        .mockResolvedValueOnce(null); // cpf check
      
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue({
        ...userIncomplete,
        ...completeDto,
        accountStatus: AccountStatus.KYC_PENDENTE,
      });
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue({
        select: selectMock,
        exec: execMock,
      } as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      await service.update('test-uuid-1234', completeDto);

      expect(userModel.findByIdAndUpdate).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          accountStatus: AccountStatus.KYC_PENDENTE,
        }),
        expect.anything(),
      );
    });
  });

  describe('updateConsent', () => {
    it('should update consent successfully', async () => {
      const dto = { termsAccepted: true, privacyPolicyAccepted: true };
      const userWithFalseConsent = {
        ...mockUser,
        termsAccepted: false,
        privacyPolicyAccepted: false,
        toObject: jest.fn().mockReturnThis(),
      };
      const updatedUser = { ...mockUser, ...dto, toObject: jest.fn().mockReturnThis() };

      jest.spyOn(userModel, 'findOne').mockResolvedValue(userWithFalseConsent as any);
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(updatedUser);
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue({
        select: selectMock,
        exec: execMock,
      } as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      const result = await service.updateConsent('test-uuid-1234', dto);

      expect(result.termsAccepted).toBe(true);
      expect(profileAuditModel.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if user not found', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(null);

      await expect(
        service.updateConsent('not-found-id', { termsAccepted: true }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should return user without changes if consent values are the same', async () => {
      const dto = { termsAccepted: true };
      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);

      const result = await service.updateConsent('test-uuid-1234', dto);

      expect(result).toEqual(mockUser);
      expect(userModel.findByIdAndUpdate).not.toHaveBeenCalled();
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const dto = { currentPassword: 'Senha@123', newPassword: 'NovaSenha@456' };
      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);
      jest.spyOn(userModel, 'findByIdAndUpdate').mockResolvedValue(mockUser as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      await service.changePassword('test-uuid-1234', dto);

      expect(userModel.findByIdAndUpdate).toHaveBeenCalledWith(
        mockObjectId,
        expect.objectContaining({
          password: 'hashed_NovaSenha@456',
        }),
      );
      expect(profileAuditModel.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if user not found', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(null);

      await expect(
        service.changePassword('not-found-id', {
          currentPassword: 'old',
          newPassword: 'new',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if current password is incorrect', async () => {
      const dto = { currentPassword: 'wrongpassword', newPassword: 'NovaSenha@456' };
      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);

      await expect(
        service.changePassword('test-uuid-1234', dto),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.changePassword('test-uuid-1234', dto),
      ).rejects.toThrow('Senha atual incorreta');
    });
  });

  describe('changeStatus', () => {
    it('should change user status successfully', async () => {
      const dto = { status: AccountStatus.ATIVA, reason: 'KYC aprovado' };
      const updatedUser = {
        ...mockUser,
        accountStatus: AccountStatus.ATIVA,
        toObject: jest.fn().mockReturnThis(),
      };

      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(updatedUser);
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue({
        select: selectMock,
        exec: execMock,
      } as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      const result = await service.changeStatus(
        'test-uuid-1234',
        dto,
        'admin-user-id',
      );

      expect(result.accountStatus).toBe(AccountStatus.ATIVA);
      expect(profileAuditModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.STATUS_CHANGE,
          performedBy: 'admin-user-id',
          reason: 'KYC aprovado',
        }),
      );
    });

    it('should throw NotFoundException if user not found', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(null);

      await expect(
        service.changeStatus(
          'not-found-id',
          { status: AccountStatus.ATIVA },
          'admin',
        ),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('softDelete', () => {
    it('should soft delete user successfully', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);
      jest.spyOn(userModel, 'findByIdAndUpdate').mockResolvedValue(mockUser as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      await service.softDelete('test-uuid-1234');

      expect(userModel.findByIdAndUpdate).toHaveBeenCalledWith(
        mockObjectId,
        expect.objectContaining({
          isDeleted: true,
          accountStatus: AccountStatus.BLOQUEADA,
        }),
      );
      expect(profileAuditModel.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if user not found', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(null);

      await expect(service.softDelete('not-found-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getAuditHistory', () => {
    it('should return audit history', async () => {
      const mockAudits = [
        { action: AuditAction.CREATE, createdAt: new Date() },
        { action: AuditAction.UPDATE, createdAt: new Date() },
      ];

      const sortMock = jest.fn().mockReturnThis();
      const limitMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockAudits);
      jest.spyOn(profileAuditModel, 'find').mockReturnValue({
        sort: sortMock,
        limit: limitMock,
        exec: execMock,
      } as any);

      const result = await service.getAuditHistory('test-uuid-1234');

      expect(result).toHaveLength(2);
      expect(profileAuditModel.find).toHaveBeenCalledWith({
        userPublicId: 'test-uuid-1234',
      });
    });

    it('should use custom limit', async () => {
      const sortMock = jest.fn().mockReturnThis();
      const limitMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue([]);
      jest.spyOn(profileAuditModel, 'find').mockReturnValue({
        sort: sortMock,
        limit: limitMock,
        exec: execMock,
      } as any);

      await service.getAuditHistory('test-uuid-1234', 100);

      expect(limitMock).toHaveBeenCalledWith(100);
    });
  });

  describe('registerLogin', () => {
    it('should register login successfully', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);
      jest.spyOn(userModel, 'findByIdAndUpdate').mockResolvedValue(mockUser as any);
      jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

      await service.registerLogin('test-uuid-1234', {
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0',
      });

      expect(userModel.findByIdAndUpdate).toHaveBeenCalled();
      expect(profileAuditModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.LOGIN,
          ipAddress: '192.168.1.1',
          userAgent: 'Mozilla/5.0',
        }),
      );
    });

    it('should do nothing if user not found', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(null);

      await service.registerLogin('not-found-id');

      expect(userModel.findByIdAndUpdate).not.toHaveBeenCalled();
    });
  });

  describe('private methods', () => {
    describe('normalizeCpf', () => {
      it('should normalize CPF with dots and dash', async () => {
        const dto: CreateUserDto = {
          name: 'Test',
          email: 'test@email.com',
          password: 'Senha@123',
          cpf: '123.456.789-00',
          isAdultDeclaration: true,
          termsAccepted: true,
          privacyPolicyAccepted: true,
        };

        jest.spyOn(userModel, 'findOne').mockResolvedValue(null);
        jest.spyOn(roleModel, 'findOne').mockResolvedValue(null);
        jest.spyOn(userModel, 'create').mockImplementation((data: any) => {
          return Promise.resolve({ ...mockUser, cpf: data.cpf } as any);
        });
        jest.spyOn(profileAuditModel, 'create').mockResolvedValue({} as any);

        await service.create(dto);

        expect(userModel.create).toHaveBeenCalledWith(
          expect.objectContaining({
            cpf: '12345678900',
          }),
        );
      });
    });

    describe('maskCpf', () => {
      it('should mask CPF correctly in findAll response', async () => {
        const userWithCpf = { ...mockUser, cpf: '12345678900' };
        const selectMock = jest.fn().mockReturnThis();
        const skipMock = jest.fn().mockReturnThis();
        const limitMock = jest.fn().mockReturnThis();
        const sortMock = jest.fn().mockReturnThis();
        const execMock = jest.fn().mockResolvedValue([userWithCpf]);

        jest.spyOn(userModel, 'find').mockReturnValue({
          select: selectMock,
          skip: skipMock,
          limit: limitMock,
          sort: sortMock,
          exec: execMock,
        } as any);
        jest.spyOn(userModel, 'countDocuments').mockResolvedValue(1);

        const result = await service.findAll({ page: 1, limit: 10 });

        expect(result.users[0].cpf).toBe('***.***. 789-00');
      });
    });
  });

  describe('audit log error handling', () => {
    it('should handle audit log creation errors gracefully', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);
      jest.spyOn(userModel, 'findByIdAndUpdate').mockResolvedValue(mockUser as any);
      jest
        .spyOn(profileAuditModel, 'create')
        .mockRejectedValue(new Error('Database error'));

      // Should not throw even if audit creation fails
      await expect(
        service.softDelete('test-uuid-1234'),
      ).resolves.not.toThrow();
    });
  });
});

