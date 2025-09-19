import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleModule } from './Article/Article.module';
import { Article } from './Article/Entities/Article.entity';
import { AuthModule } from './Auth/Auth.module';
import { ApiConfigModule } from './Infrastructure/Config/ApiConfig.module';
import { RefreshToken } from './Auth/DAL/Entities/RefreshToken.entity';
import { User } from './Auth/DAL/Entities/User.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'root',
      database: 'qtim_test',
      entities: [User, RefreshToken, Article],
      synchronize: true,
      logging: true,
    }),
    ApiConfigModule,
    AuthModule,
    ArticleModule,
  ],
})
export class AppModule {}
