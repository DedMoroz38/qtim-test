import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthTokensService } from '../AuthToken.service';
import { JwtPayload } from '../../Infrastructure/Models/JwtPayload';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authTokensService: AuthTokensService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key',
    });
  }

  async validate(payload: any): Promise<JwtPayload> {
    try {
      const validatedPayload =
        await this.authTokensService.convertToClassAndValidate(payload);
      return validatedPayload;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
