import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RegistrationRequest } from './DTO/Request/RegistrationRequest';
import { LoginRequest } from './DTO/Request/LoginRequest';
import { HashingService } from './Hashing.service';
import { AuthTokensService } from './AuthToken.service';
import { AuthTokensPairResponse } from './DTO/Response/AuthTokensPairResponse';
import { User } from './DAL/Entities/User.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly _userRepository: Repository<User>,
    private readonly _hashingService: HashingService,
    private readonly _authTokensService: AuthTokensService,
  ) {}

  public async register(request: RegistrationRequest): Promise<void> {
    const existingUser = await this._userRepository.findOne({
      where: { email: request.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await this._hashingService.hash(request.password);

    const user = this._userRepository.create({
      email: request.email,
      password: hashedPassword,
    });

    await this._userRepository.save(user);
  }

  public async login(request: LoginRequest): Promise<AuthTokensPairResponse> {
    const user = await this._userRepository.findOne({
      where: { email: request.email },
    });

    if (user == null) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this._hashingService.verify(
      request.password,
      user.password,
    );

    if (isPasswordValid == false) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const refreshToken = await this._authTokensService.createRefreshToken(user);
    const tokenPair = await this._authTokensService.createAuthTokens(
      user,
      refreshToken,
    );

    return new AuthTokensPairResponse(
      tokenPair.accessToken,
      tokenPair.refreshToken,
    );
  }
}
