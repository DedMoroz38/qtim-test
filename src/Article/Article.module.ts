import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleController } from './Article.controller';
import { ArticleService } from './Article.service';
import { Article } from './Entities/Article.entity';
import KeyvRedis from '@keyv/redis';
import { ApiConfigService } from '../Infrastructure/Config/ApiConfigService';
import { ApiConfigModule } from '../Infrastructure/Config/ApiConfig.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Article]),
    CacheModule.registerAsync({
      imports: [ApiConfigModule],
      inject: [ApiConfigService],
      isGlobal: true,
      useFactory: (configService: ApiConfigService) => ({
        stores: [new KeyvRedis(configService.redisUrl)],
        ttl: 5 * 60 * 1000,
      }),
    }),
  ],
  controllers: [ArticleController],
  providers: [ArticleService],
  exports: [ArticleService],
})
export class ArticleModule {}
