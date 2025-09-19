import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './Auth.service';
import { AuthTokensService } from './AuthToken.service';
import { HashingService } from './Hashing.service';
import { EmailAuthController } from './Auth.controller';
import { User } from './DAL/Entities/User.entity';
import { RefreshToken } from './DAL/Entities/RefreshToken.entity';
import { JwtStrategy } from './strategies/JwtStrategy';
import { ApiConfigService } from '../Infrastructure/Config/ApiConfigService';
import { ApiConfigModule } from '../Infrastructure/Config/ApiConfig.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, RefreshToken]),
    PassportModule,
    JwtModule.registerAsync({
      imports: [ApiConfigModule],
      inject: [ApiConfigService],
      useFactory: (configService: ApiConfigService) =>
        configService.jwtModuleConfig,
    }),
  ],
  controllers: [EmailAuthController],
  providers: [AuthService, AuthTokensService, HashingService, JwtStrategy],
  exports: [AuthService, AuthTokensService, HashingService],
})
export class AuthModule {}
