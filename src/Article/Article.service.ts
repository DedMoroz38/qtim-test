import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Cache } from 'cache-manager';
import { Between, FindOptionsWhere, Repository } from 'typeorm';
import { CreateArticleRequest } from './DTO/Request/CreateArticleRequest';
import { GetArticlesQuery } from './DTO/Request/GetArticlesQuery';
import { UpdateArticleRequest } from './DTO/Request/UpdateArticleRequest';
import { ArticleResponse } from './DTO/Response/ArticleResponse';
import { PaginatedArticlesResponse } from './DTO/Response/PaginatedArticlesResponse';
import { Article } from './Entities/Article.entity';

@Injectable()
export class ArticleService {
  constructor(
    @InjectRepository(Article)
    private readonly _articleRepository: Repository<Article>,
    @Inject(CACHE_MANAGER) private cache: Cache,
  ) {}

  private readonly LIST_INDEX_KEY = 'articles:list:index';
  private readonly ITEM_KEY_PREFIX = 'articles:item:';
  private readonly LIST_KEY_PREFIX = 'articles:list:';
  private readonly DEFAULT_TTL = 60_000;

  async create(
    createArticleRequest: CreateArticleRequest,
    authorId: number,
  ): Promise<ArticleResponse> {
    const article = this._articleRepository.create({
      title: createArticleRequest.title,
      description: createArticleRequest.description,
      authorId,
    });

    const savedArticle = await this._articleRepository.save(article);
    await this.invalidateArticlesCacheAll();

    return new ArticleResponse(
      savedArticle.id,
      savedArticle.title,
      savedArticle.description,
    );
  }

  async findAll(query: GetArticlesQuery): Promise<PaginatedArticlesResponse> {
    const {
      page = 1,
      limit = 10,
      authorId,
      publishedAfter,
      publishedBefore,
    } = query;
    const skip = (page - 1) * limit;

    const listKey = this.getListKey(query);
    const cached = await this.cache.get<PaginatedArticlesResponse>(listKey);
    if (cached) {
      return cached;
    }

    const whereConditions: FindOptionsWhere<Article> = {};

    if (authorId) {
      whereConditions.authorId = authorId;
    }

    if (publishedAfter || publishedBefore) {
      whereConditions.createdAt = Between(
        new Date(publishedAfter ?? 0),
        new Date(publishedBefore ?? Date.now()),
      );
    }

    const [articles, total] = await this._articleRepository.findAndCount({
      where: whereConditions,
      relations: ['author'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    const totalPages = Math.ceil(total / limit);

    const articlesResponse = articles.map(
      (article) =>
        new ArticleResponse(article.id, article.title, article.description),
    );

    const response: PaginatedArticlesResponse = {
      data: articlesResponse,
      total,
      page,
      limit,
      totalPages,
    };

    await this.cache.set(listKey, response, this.DEFAULT_TTL);
    await this.addToListIndex(listKey);

    return response;
  }

  async findOne(id: number): Promise<ArticleResponse> {
    const itemKey = this.getItemKey(id);
    const cached = await this.cache.get<ArticleResponse>(itemKey);
    if (cached) {
      return cached;
    }

    const article = await this._articleRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (article == null) {
      throw new NotFoundException('Article not found');
    }

    const response = new ArticleResponse(
      article.id,
      article.title,
      article.description,
    );

    await this.cache.set(itemKey, response, this.DEFAULT_TTL);
    return response;
  }

  async update(
    id: number,
    updateArticleRequest: UpdateArticleRequest,
    userId: number,
  ): Promise<ArticleResponse> {
    const article = await this._articleRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (article == null) {
      throw new NotFoundException('Article not found');
    }

    if (article.authorId != userId) {
      throw new ForbiddenException('You can only update your own articles');
    }

    Object.assign(article, updateArticleRequest);
    const updatedArticle = await this._articleRepository.save(article);

    await this.invalidateArticlesCache(id);
    await this.invalidateArticlesCacheAll();

    return new ArticleResponse(
      updatedArticle.id,
      updatedArticle.title,
      updatedArticle.description,
    );
  }

  async remove(id: number, userId: number): Promise<void> {
    const article = await this._articleRepository.findOne({
      where: { id },
    });

    if (article == null) {
      throw new NotFoundException('Article not found');
    }

    if (article.authorId != userId) {
      throw new ForbiddenException('You can only delete your own articles');
    }

    await this._articleRepository.remove(article);

    await this.invalidateArticlesCache(article.id);
    await this.invalidateArticlesCacheAll();
  }

  private async invalidateArticlesCache(articleId: number) {
    await this.cache.del(this.getItemKey(articleId));
  }

  private async invalidateArticlesCacheAll() {
    const keys = await this.getListIndex();
    if (keys.length > 0) {
      await Promise.all(keys.map((k) => this.cache.del(k)));
    }
    await this.cache.del(this.LIST_INDEX_KEY);
  }

  private getItemKey(articleId: number) {
    return `${this.ITEM_KEY_PREFIX}${articleId}`;
  }

  private getListKey(query: GetArticlesQuery) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const authorId = query.authorId ?? '';
    const after = query.publishedAfter ?? '';
    const before = query.publishedBefore ?? '';
    return `${this.LIST_KEY_PREFIX}page=${page}&limit=${limit}&authorId=${authorId}&publishedAfter=${after}&publishedBefore=${before}`;
  }

  private async getListIndex(): Promise<string[]> {
    return (await this.cache.get<string[]>(this.LIST_INDEX_KEY)) ?? [];
  }

  private async addToListIndex(key: string) {
    const keys = await this.getListIndex();
    if (!keys.includes(key)) {
      keys.push(key);
      await this.cache.set(this.LIST_INDEX_KEY, keys, this.DEFAULT_TTL);
    }
  }
}
