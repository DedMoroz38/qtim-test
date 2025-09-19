import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/BaseEntity';
import { User } from '../../Auth/DAL/Entities/User.entity';

@Entity('articles')
export class Article extends BaseEntity {
  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column()
  authorId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'authorId' })
  author: User;
}
