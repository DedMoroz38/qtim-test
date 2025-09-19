import { ApiProperty } from '@nestjs/swagger';

export class AuthTokensPairResponse {
  @ApiProperty()
  public accessToken: string;

  @ApiProperty()
  public refreshToken: string;

  constructor(accessToken: string, refreshToken: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
  }
}
