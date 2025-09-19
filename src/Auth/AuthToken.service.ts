import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { RefreshTokensRequest } from './DTO/Request/RefreshTokensRequest';
import { AuthTokensPairResponse } from './DTO/Response/AuthTokensPairResponse';
import { HashingService } from './Hashing.service';
import { User } from './DAL/Entities/User.entity';
import { RefreshToken } from './DAL/Entities/RefreshToken.entity';
import { JwtPayload } from '../Infrastructure/Models/JwtPayload';

@Injectable()
export class AuthTokensService {
  private readonly THIRTY_DAYS_IN_MS = 2_592_000_000;

  constructor(
    private readonly _jwtService: JwtService,
    @InjectRepository(RefreshToken)
    private readonly _refreshTokenRepository: Repository<RefreshToken>,
    private readonly _hashingService: HashingService,
  ) {}

  public async createRefreshToken(user: User): Promise<RefreshToken> {
    const refreshTokenExpirationDate = new Date(
      Date.now() + this.THIRTY_DAYS_IN_MS,
    );

    const token = this._hashingService.generateRandomToken();

    const refreshToken = this._refreshTokenRepository.create({
      token,
      expirationDate: refreshTokenExpirationDate,
      user,
    });

    return await this._refreshTokenRepository.save(refreshToken);
  }

  public async createAuthTokens(
    user: User,
    refreshToken: RefreshToken,
  ): Promise<AuthTokensPairResponse> {
    const payload: JwtPayload = { userId: user.id };

    const accessToken = await this._jwtService.signAsync(payload);

    return new AuthTokensPairResponse(accessToken, refreshToken.token);
  }

  public async decode(token: string): Promise<JwtPayload> {
    const tokenDecodedInfo = this._jwtService.decode(token);

    if (typeof tokenDecodedInfo !== 'object' || tokenDecodedInfo == null) {
      throw new BadRequestException('Not a valid token');
    }

    return await this.convertToClassAndValidate(tokenDecodedInfo);
  }

  public async convertToClassAndValidate(payload: object): Promise<JwtPayload> {
    const jwtPayload = plainToInstance(JwtPayload, payload, {
      excludeExtraneousValues: true,
    });
    const tokenValidationErrors = await validate(jwtPayload, {
      forbidNonWhitelisted: true,
    });

    if (tokenValidationErrors.length > 0) {
      for (const error of tokenValidationErrors) {
        console.log(error);
      }

      throw new BadRequestException('Not a valid token');
    }

    return jwtPayload;
  }

  public async refreshToken(
    request: RefreshTokensRequest,
  ): Promise<AuthTokensPairResponse> {
    try {
      await this._jwtService.verifyAsync(request.accessToken, {
        ignoreExpiration: true,
      });
    } catch {
      throw new BadRequestException('Not a valid token');
    }

    const jwtPayload = await this.decode(request.accessToken);

    const existingNotExpiredRefreshToken =
      await this._refreshTokenRepository.findOne({
        where: {
          user: { id: jwtPayload.userId },
          token: request.refreshToken,
        },
        relations: ['user'],
      });

    if (
      !existingNotExpiredRefreshToken ||
      existingNotExpiredRefreshToken.expirationDate <= new Date()
    ) {
      throw new BadRequestException('Not a valid token');
    }

    await this._refreshTokenRepository.remove(existingNotExpiredRefreshToken);

    const refreshToken = await this.createRefreshToken(
      existingNotExpiredRefreshToken.user,
    );

    const newTokens = await this.createAuthTokens(
      existingNotExpiredRefreshToken.user,
      refreshToken,
    );

    return newTokens;
  }
}
