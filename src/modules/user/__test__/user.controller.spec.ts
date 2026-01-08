import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from '../user.controller';
import { UserService } from '../user.service';
import { AccountStatus } from '../enums/account-status.enum';
import { UserRole } from '../enums/role.enum';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto, UpdateConsentDto, ChangePasswordDto } from '../dto/update-user.dto';
import { ChangeStatusDto, ListUsersQueryDto } from '../dto/admin-user.dto';
import { Request } from 'express';
import { Types } from 'mongoose';

describe('UserController', () => {
  let controller: UserController;
  let userService: UserService;

  const mockObjectId = new Types.ObjectId();

  const mockUser = {
    _id: mockObjectId,
    public_id: 'test-uuid-1234',
    name: 'João da Silva',
    email: 'joao@email.com',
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
    accountStatus: AccountStatus.ATIVA,
    isAdultDeclaration: true,
    adultDeclarationDate: new Date(),
    termsAccepted: true,
    termsAcceptedDate: new Date(),
    privacyPolicyAccepted: true,
    privacyPolicyAcceptedDate: new Date(),
    isDeleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    toObject: function () {
      return this;
    },
  };

  const mockAuditHistory = [
    {
      userPublicId: 'test-uuid-1234',
      action: 'create',
      createdAt: new Date(),
    },
    {
      userPublicId: 'test-uuid-1234',
      action: 'update',
      changedFields: ['name'],
      createdAt: new Date(),
    },
  ];

  const mockUserService = {
    create: jest.fn(),
    find: jest.fn(),
    findByPublicId: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    updateConsent: jest.fn(),
    changePassword: jest.fn(),
    changeStatus: jest.fn(),
    softDelete: jest.fn(),
    getAuditHistory: jest.fn(),
  };

  const createMockRequest = (
    userId?: string,
    headers?: Record<string, string>,
  ): Partial<Request> => ({
    user: userId ? { public_id: userId, userId } : undefined,
    headers: {
      'x-forwarded-for': '192.168.1.1',
      'user-agent': 'Mozilla/5.0 (Test)',
      ...headers,
    },
    socket: { remoteAddress: '127.0.0.1' } as any,
  });

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
    userService = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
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
      mockUserService.create.mockResolvedValue(mockUser);
      const req = createMockRequest() as Request;

      const result = await controller.register(createUserDto, req);

      expect(result).toBeDefined();
      expect(result).not.toBeNull();
      expect(result!.public_id).toBe('test-uuid-1234');
      expect(result!.email).toBe('joao@email.com');
      expect(userService.create).toHaveBeenCalledWith(createUserDto, {
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Test)',
      });
    });

    it('should extract IP from x-forwarded-for header', async () => {
      mockUserService.create.mockResolvedValue(mockUser);
      const req = createMockRequest(undefined, {
        'x-forwarded-for': '10.0.0.1, 192.168.1.1',
      }) as Request;

      await controller.register(createUserDto, req);

      expect(userService.create).toHaveBeenCalledWith(
        createUserDto,
        expect.objectContaining({
          ipAddress: '10.0.0.1',
        }),
      );
    });

    it('should mask CPF in response', async () => {
      mockUserService.create.mockResolvedValue(mockUser);
      const req = createMockRequest() as Request;

      const result = await controller.register(createUserDto, req);

      expect(result).not.toBeNull();
      expect(result!.cpf).toBe('***.***. 789-00');
    });
  });

  describe('getMyProfile', () => {
    it('should return user profile', async () => {
      mockUserService.findByPublicId.mockResolvedValue(mockUser);
      const req = createMockRequest('test-uuid-1234') as Request;

      const result = await controller.getMyProfile(req);

      expect(result).toBeDefined();
      expect(result).not.toBeNull();
      expect(result!.public_id).toBe('test-uuid-1234');
      expect(userService.findByPublicId).toHaveBeenCalledWith('test-uuid-1234');
    });

    it('should return formatted response with masked CPF', async () => {
      mockUserService.findByPublicId.mockResolvedValue(mockUser);
      const req = createMockRequest('test-uuid-1234') as Request;

      const result = await controller.getMyProfile(req);

      expect(result).not.toBeNull();
      expect(result!.cpf).toBe('***.***. 789-00');
      expect(result!.role).toBe(UserRole.USER);
      expect(result!.accountStatus).toBe(AccountStatus.ATIVA);
    });
  });

  describe('updateMyProfile', () => {
    const updateDto: UpdateUserDto = {
      name: 'João Atualizado',
      phone: '11888887777',
    };

    it('should update user profile', async () => {
      const updatedUser = { ...mockUser, ...updateDto };
      mockUserService.update.mockResolvedValue(updatedUser);
      const req = createMockRequest('test-uuid-1234') as Request;

      const result = await controller.updateMyProfile(updateDto, req);

      expect(result).toBeDefined();
      expect(result).not.toBeNull();
      expect(result!.name).toBe('João Atualizado');
      expect(userService.update).toHaveBeenCalledWith(
        'test-uuid-1234',
        updateDto,
        expect.objectContaining({
          ipAddress: expect.any(String),
          userAgent: expect.any(String),
        }),
      );
    });
  });

  describe('updateConsent', () => {
    const consentDto: UpdateConsentDto = {
      termsAccepted: true,
      privacyPolicyAccepted: true,
    };

    it('should update consent', async () => {
      const updatedUser = { ...mockUser, ...consentDto };
      mockUserService.updateConsent.mockResolvedValue(updatedUser);
      const req = createMockRequest('test-uuid-1234') as Request;

      const result = await controller.updateConsent(consentDto, req);

      expect(result).toBeDefined();
      expect(result).not.toBeNull();
      expect(result!.termsAccepted).toBe(true);
      expect(userService.updateConsent).toHaveBeenCalledWith(
        'test-uuid-1234',
        consentDto,
        expect.any(Object),
      );
    });
  });

  describe('changePassword', () => {
    const passwordDto: ChangePasswordDto = {
      currentPassword: 'Senha@123',
      newPassword: 'NovaSenha@456',
    };

    it('should change password', async () => {
      mockUserService.changePassword.mockResolvedValue(undefined);
      const req = createMockRequest('test-uuid-1234') as Request;

      await controller.changePassword(passwordDto, req);

      expect(userService.changePassword).toHaveBeenCalledWith(
        'test-uuid-1234',
        passwordDto,
        expect.any(Object),
      );
    });
  });

  describe('deactivateAccount', () => {
    it('should deactivate account', async () => {
      mockUserService.softDelete.mockResolvedValue(undefined);
      const req = createMockRequest('test-uuid-1234') as Request;

      await controller.deactivateAccount(req);

      expect(userService.softDelete).toHaveBeenCalledWith(
        'test-uuid-1234',
        expect.any(Object),
      );
    });
  });

  describe('getMyAuditHistory', () => {
    it('should return audit history', async () => {
      mockUserService.getAuditHistory.mockResolvedValue(mockAuditHistory);
      const req = createMockRequest('test-uuid-1234') as Request;

      const result = await controller.getMyAuditHistory(req);

      expect(result).toHaveLength(2);
      expect(userService.getAuditHistory).toHaveBeenCalledWith(
        'test-uuid-1234',
        50,
      );
    });

    it('should use custom limit', async () => {
      mockUserService.getAuditHistory.mockResolvedValue([mockAuditHistory[0]]);
      const req = createMockRequest('test-uuid-1234') as Request;

      await controller.getMyAuditHistory(req, 10);

      expect(userService.getAuditHistory).toHaveBeenCalledWith(
        'test-uuid-1234',
        10,
      );
    });
  });

  // ==================== ADMIN ROUTES ====================

  describe('listUsers (Admin)', () => {
    const query: ListUsersQueryDto = {
      page: 1,
      limit: 10,
    };

    it('should return paginated list of users', async () => {
      const mockResponse = {
        users: [mockUser],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };
      mockUserService.findAll.mockResolvedValue(mockResponse);

      const result = await controller.listUsers(query);

      expect(result).toEqual(mockResponse);
      expect(userService.findAll).toHaveBeenCalledWith(query);
    });

    it('should filter by status', async () => {
      const queryWithStatus = { ...query, status: AccountStatus.ATIVA };
      mockUserService.findAll.mockResolvedValue({
        users: [mockUser],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      await controller.listUsers(queryWithStatus);

      expect(userService.findAll).toHaveBeenCalledWith(queryWithStatus);
    });

    it('should filter by search term', async () => {
      const queryWithSearch = { ...query, search: 'joao' };
      mockUserService.findAll.mockResolvedValue({
        users: [mockUser],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      await controller.listUsers(queryWithSearch);

      expect(userService.findAll).toHaveBeenCalledWith(queryWithSearch);
    });
  });

  describe('getUserById (Admin)', () => {
    it('should return user by public ID', async () => {
      mockUserService.findByPublicId.mockResolvedValue(mockUser);

      const result = await controller.getUserById('test-uuid-1234');

      expect(result).toBeDefined();
      expect(result).not.toBeNull();
      expect(result!.public_id).toBe('test-uuid-1234');
      expect(userService.findByPublicId).toHaveBeenCalledWith('test-uuid-1234');
    });

    it('should mask CPF in response', async () => {
      mockUserService.findByPublicId.mockResolvedValue(mockUser);

      const result = await controller.getUserById('test-uuid-1234');

      expect(result).not.toBeNull();
      expect(result!.cpf).toBe('***.***. 789-00');
    });
  });

  describe('updateUser (Admin)', () => {
    const updateDto: UpdateUserDto = {
      name: 'Nome Atualizado pelo Admin',
    };

    it('should update user', async () => {
      const updatedUser = { ...mockUser, ...updateDto };
      mockUserService.update.mockResolvedValue(updatedUser);
      const req = createMockRequest('admin-user-id') as Request;

      const result = await controller.updateUser(
        'test-uuid-1234',
        updateDto,
        req,
      );

      expect(result).not.toBeNull();
      expect(result!.name).toBe('Nome Atualizado pelo Admin');
      expect(userService.update).toHaveBeenCalledWith(
        'test-uuid-1234',
        updateDto,
        expect.any(Object),
      );
    });
  });

  describe('changeUserStatus (Admin)', () => {
    const statusDto: ChangeStatusDto = {
      status: AccountStatus.BLOQUEADA,
      reason: 'Atividade suspeita',
    };

    it('should change user status', async () => {
      const updatedUser = { ...mockUser, accountStatus: AccountStatus.BLOQUEADA };
      mockUserService.changeStatus.mockResolvedValue(updatedUser);
      const req = createMockRequest('admin-user-id') as Request;

      const result = await controller.changeUserStatus(
        'test-uuid-1234',
        statusDto,
        req,
      );

      expect(result).not.toBeNull();
      expect(result!.accountStatus).toBe(AccountStatus.BLOQUEADA);
      expect(userService.changeStatus).toHaveBeenCalledWith(
        'test-uuid-1234',
        statusDto,
        'admin-user-id',
        expect.any(Object),
      );
    });
  });

  describe('deleteUser (Admin)', () => {
    it('should soft delete user', async () => {
      mockUserService.softDelete.mockResolvedValue(undefined);
      const req = createMockRequest('admin-user-id') as Request;

      await controller.deleteUser('test-uuid-1234', req);

      expect(userService.softDelete).toHaveBeenCalledWith(
        'test-uuid-1234',
        expect.any(Object),
      );
    });
  });

  describe('getUserAuditHistory (Admin)', () => {
    it('should return user audit history', async () => {
      mockUserService.getAuditHistory.mockResolvedValue(mockAuditHistory);

      const result = await controller.getUserAuditHistory('test-uuid-1234');

      expect(result).toHaveLength(2);
      expect(userService.getAuditHistory).toHaveBeenCalledWith(
        'test-uuid-1234',
        50,
      );
    });

    it('should use custom limit', async () => {
      mockUserService.getAuditHistory.mockResolvedValue([mockAuditHistory[0]]);

      await controller.getUserAuditHistory('test-uuid-1234', 100);

      expect(userService.getAuditHistory).toHaveBeenCalledWith(
        'test-uuid-1234',
        100,
      );
    });
  });

  describe('Helper methods', () => {
    describe('getUserIdFromRequest', () => {
      it('should extract public_id from request user', async () => {
        mockUserService.findByPublicId.mockResolvedValue(mockUser);
        const req = createMockRequest('test-uuid-1234') as Request;

        await controller.getMyProfile(req);

        expect(userService.findByPublicId).toHaveBeenCalledWith('test-uuid-1234');
      });

      it('should fallback to userId if public_id not available', async () => {
        mockUserService.findByPublicId.mockResolvedValue(mockUser);
        const req = {
          user: { userId: 'user-id-fallback' },
          headers: {},
          socket: { remoteAddress: '127.0.0.1' },
        } as unknown as Request;

        await controller.getMyProfile(req);

        expect(userService.findByPublicId).toHaveBeenCalledWith('user-id-fallback');
      });
    });

    describe('getRequestInfo', () => {
      it('should extract IP from x-forwarded-for header (first value)', async () => {
        mockUserService.create.mockResolvedValue(mockUser);
        const req = createMockRequest(undefined, {
          'x-forwarded-for': '10.0.0.1, 192.168.1.1, 127.0.0.1',
        }) as Request;

        const createDto: CreateUserDto = {
          name: 'Test',
          email: 'test@email.com',
          password: 'Password@123',
          isAdultDeclaration: true,
          termsAccepted: true,
          privacyPolicyAccepted: true,
        };

        await controller.register(createDto, req);

        expect(userService.create).toHaveBeenCalledWith(
          createDto,
          expect.objectContaining({
            ipAddress: '10.0.0.1',
          }),
        );
      });

      it('should fallback to socket remoteAddress if x-forwarded-for not present', async () => {
        mockUserService.create.mockResolvedValue(mockUser);
        const req = {
          headers: {
            'user-agent': 'TestAgent',
          },
          socket: { remoteAddress: '127.0.0.1' },
        } as unknown as Request;

        const createDto: CreateUserDto = {
          name: 'Test',
          email: 'test@email.com',
          password: 'Password@123',
          isAdultDeclaration: true,
          termsAccepted: true,
          privacyPolicyAccepted: true,
        };

        await controller.register(createDto, req);

        expect(userService.create).toHaveBeenCalledWith(
          createDto,
          expect.objectContaining({
            ipAddress: '127.0.0.1',
          }),
        );
      });
    });

    describe('formatResponse', () => {
      it('should return null for null user', async () => {
        mockUserService.findByPublicId.mockResolvedValue(null);
        const req = createMockRequest('test-uuid-1234') as Request;

        const result = await controller.getMyProfile(req);

        expect(result).toBeNull();
      });

      it('should handle user without toObject method', async () => {
        const plainUser = { ...mockUser };
        delete (plainUser as any).toObject;
        mockUserService.findByPublicId.mockResolvedValue(plainUser);
        const req = createMockRequest('test-uuid-1234') as Request;

        const result = await controller.getMyProfile(req);

        expect(result).toBeDefined();
        expect(result).not.toBeNull();
        expect(result!.public_id).toBe('test-uuid-1234');
      });

      it('should handle user without CPF', async () => {
        const userWithoutCpf = { ...mockUser, cpf: undefined };
        mockUserService.findByPublicId.mockResolvedValue(userWithoutCpf);
        const req = createMockRequest('test-uuid-1234') as Request;

        const result = await controller.getMyProfile(req);

        expect(result).not.toBeNull();
        expect(result!.cpf).toBeUndefined();
      });
    });

    describe('maskCpf', () => {
      it('should return CPF as-is if length is not 11', async () => {
        const userWithInvalidCpf = { ...mockUser, cpf: '1234' };
        mockUserService.findByPublicId.mockResolvedValue(userWithInvalidCpf);
        const req = createMockRequest('test-uuid-1234') as Request;

        const result = await controller.getMyProfile(req);

        expect(result).not.toBeNull();
        expect(result!.cpf).toBe('1234');
      });

      it('should return undefined for CPF if null', async () => {
        const userWithNullCpf = { ...mockUser, cpf: null };
        mockUserService.findByPublicId.mockResolvedValue(userWithNullCpf);
        const req = createMockRequest('test-uuid-1234') as Request;

        const result = await controller.getMyProfile(req);

        expect(result).not.toBeNull();
        expect(result!.cpf).toBeUndefined();
      });

      it('should return undefined for CPF if empty', async () => {
        const userWithEmptyCpf = { ...mockUser, cpf: '' };
        mockUserService.findByPublicId.mockResolvedValue(userWithEmptyCpf);
        const req = createMockRequest('test-uuid-1234') as Request;

        const result = await controller.getMyProfile(req);

        expect(result).not.toBeNull();
        expect(result!.cpf).toBeUndefined();
      });
    });
  });
});
