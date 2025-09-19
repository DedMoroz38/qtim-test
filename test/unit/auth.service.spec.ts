import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthService } from '../../src/Auth/Auth.service';
import { AuthTokensService } from '../../src/Auth/AuthToken.service';
import { User } from '../../src/Auth/DAL/Entities/User.entity';
import { RegistrationRequest } from '../../src/Auth/DTO/Request/RegistrationRequest';
import { HashingService } from '../../src/Auth/Hashing.service';

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: Repository<User>;
  let hashingService: HashingService;
  let authTokensService: AuthTokensService;

  const mockUserRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
  };

  const mockHashingService = {
    hash: jest.fn(),
    verify: jest.fn(),
  };

  const mockAuthTokensService = {
    createRefreshToken: jest.fn(),
    createAuthTokens: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: HashingService,
          useValue: mockHashingService,
        },
        {
          provide: AuthTokensService,
          useValue: mockAuthTokensService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    hashingService = module.get<HashingService>(HashingService);
    authTokensService = module.get<AuthTokensService>(AuthTokensService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should successfully register a new user', async () => {
      const registrationRequest: RegistrationRequest = {
        email: 'test@example.com',
        password: 'SecureP@ssw0rd123',
      };

      const hashedPassword = 'hashed_password_123';
      const createdUser = {
        id: 1,
        email: registrationRequest.email,
        password: hashedPassword,
      };

      mockUserRepository.findOne.mockResolvedValue(null);
      mockHashingService.hash.mockResolvedValue(hashedPassword);
      mockUserRepository.create.mockReturnValue(createdUser);
      mockUserRepository.save.mockResolvedValue(createdUser);

      await service.register(registrationRequest);

      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { email: registrationRequest.email },
      });
      expect(mockHashingService.hash).toHaveBeenCalledWith(
        registrationRequest.password,
      );
      expect(mockUserRepository.create).toHaveBeenCalledWith({
        email: registrationRequest.email,
        password: hashedPassword,
      });
      expect(mockUserRepository.save).toHaveBeenCalledWith(createdUser);
    });

    it('should throw ConflictException when user already exists', async () => {
      const registrationRequest: RegistrationRequest = {
        email: 'existing@example.com',
        password: 'SecureP@ssw0rd123',
      };

      const existingUser = {
        id: 1,
        email: registrationRequest.email,
        password: 'existing_hashed_password',
      };

      mockUserRepository.findOne.mockResolvedValue(existingUser);

      await expect(service.register(registrationRequest)).rejects.toThrow(
        new ConflictException('User with this email already exists'),
      );

      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { email: registrationRequest.email },
      });
      expect(mockHashingService.hash).not.toHaveBeenCalled();
      expect(mockUserRepository.create).not.toHaveBeenCalled();
      expect(mockUserRepository.save).not.toHaveBeenCalled();
    });
  });
});
