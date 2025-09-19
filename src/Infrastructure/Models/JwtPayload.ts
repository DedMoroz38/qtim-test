import { Expose } from 'class-transformer';
import { IsInt } from 'class-validator';

export class JwtPayload {
  @Expose()
  @IsInt()
  userId: number;

  constructor(userId: number) {
    this.userId = userId;
  }
}
