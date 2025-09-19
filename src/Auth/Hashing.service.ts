import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { randomBytes } from 'crypto';

@Injectable()
export class HashingService {
  private readonly hashingOptions: argon2.Options = {
    type: argon2.argon2id,
    memoryCost: 2 ** 16,
    timeCost: 3,
    parallelism: 1,
    hashLength: 32,
  };

  async hash(plainText: string): Promise<string> {
    try {
      return await argon2.hash(plainText, this.hashingOptions);
    } catch {
      throw new Error(`Failed to hash password`);
    }
  }

  async verify(plainText: string, hashedText: string): Promise<boolean> {
    try {
      return await argon2.verify(hashedText, plainText);
    } catch {
      return false;
    }
  }

  generateRandomToken(): string {
    return randomBytes(32).toString('hex');
  }
}
