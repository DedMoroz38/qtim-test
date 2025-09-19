import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/BaseEntity';
import { RefreshToken } from './RefreshToken.entity';

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @OneToMany(() => RefreshToken, (rt) => rt.user, {})
  refreshTokens: RefreshToken[];
}
