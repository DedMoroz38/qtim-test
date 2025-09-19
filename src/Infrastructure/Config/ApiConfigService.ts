import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModuleOptions } from '@nestjs/jwt';

@Injectable()
export class ApiConfigService {
  constructor(private readonly _configService: ConfigService) {}

  get jwtAccessLifetime(): string {
    return this._configService.getOrThrow<string>('JWT_ACCESS_LIFETIME');
  }

  get jwtModuleConfig(): JwtModuleOptions {
    return {
      global: true,
      secret: this._configService.getOrThrow('JWT_SECRET'),
      signOptions: {
        expiresIn: this.jwtAccessLifetime,
      },
    };
  }

  get redisUrl(): string {
    return this._configService.getOrThrow<string>('REDIS_URL');
  }
}
