import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './Auth.service';
import { AuthTokensService } from './AuthToken.service';
import { RegistrationRequest } from './DTO/Request/RegistrationRequest';
import { LoginRequest } from './DTO/Request/LoginRequest';
import { RefreshTokensRequest } from './DTO/Request/RefreshTokensRequest';
import { ApiBaseController } from '../Controllers/ApiBaseController';

@Controller('auth')
export class EmailAuthController extends ApiBaseController {
  constructor(
    private readonly _authService: AuthService,
    private readonly _authTokensService: AuthTokensService,
  ) {
    super();
  }

  @Post('register')
  public async register(@Body() request: RegistrationRequest) {
    await this._authService.register(request);
    return this.FormatResponse(null);
  }

  @Post('login')
  public async login(@Body() request: LoginRequest) {
    const tokenPair = await this._authService.login(request);
    return this.FormatResponse(tokenPair);
  }

  @Post('refresh')
  public async refresh(@Body() request: RefreshTokensRequest) {
    const tokenPair = await this._authTokensService.refreshToken(request);
    return this.FormatResponse(tokenPair);
  }
}
