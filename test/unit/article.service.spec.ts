import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Cache } from 'cache-manager';
import { Repository } from 'typeorm';
import { ArticleService } from '../../src/Article/Article.service';
import { CreateArticleRequest } from '../../src/Article/DTO/Request/CreateArticleRequest';
import { GetArticlesQuery } from '../../src/Article/DTO/Request/GetArticlesQuery';
import { ArticleResponse } from '../../src/Article/DTO/Response/ArticleResponse';
import { PaginatedArticlesResponse } from '../../src/Article/DTO/Response/PaginatedArticlesResponse';
import { Article } from '../../src/Article/Entities/Article.entity';

describe('ArticleService', () => {
  let service: ArticleService;
  let articleRepository: Repository<Article>;
  let cache: Cache;

  const mockArticleRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
    remove: jest.fn(),
  };

  const mockCache = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ArticleService,
        {
          provide: getRepositoryToken(Article),
          useValue: mockArticleRepository,
        },
        {
          provide: CACHE_MANAGER,
          useValue: mockCache,
        },
      ],
    }).compile();

    service = module.get<ArticleService>(ArticleService);
    articleRepository = module.get<Repository<Article>>(
      getRepositoryToken(Article),
    );
    cache = module.get<Cache>(CACHE_MANAGER);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should successfully create an article', async () => {
      const createArticleRequest: CreateArticleRequest = {
        title: 'Test Article',
        description: 'This is a test article description',
      };
      const authorId = 1;

      const createdArticle = {
        id: 1,
        title: createArticleRequest.title,
        description: createArticleRequest.description,
        authorId,
      };

      mockArticleRepository.create.mockReturnValue(createdArticle);
      mockArticleRepository.save.mockResolvedValue(createdArticle);
      mockCache.del.mockResolvedValue(undefined);

      const result = await service.create(createArticleRequest, authorId);

      expect(mockArticleRepository.create).toHaveBeenCalledWith({
        title: createArticleRequest.title,
        description: createArticleRequest.description,
        authorId,
      });
      expect(mockArticleRepository.save).toHaveBeenCalledWith(createdArticle);
      expect(mockCache.del).toHaveBeenCalledWith('articles:list:index');

      expect(result).toBeInstanceOf(ArticleResponse);
      expect(result.id).toBe(createdArticle.id);
      expect(result.title).toBe(createdArticle.title);
      expect(result.description).toBe(createdArticle.description);
    });
  });

  describe('findAll', () => {
    it('should return cached results when available', async () => {
      const query: GetArticlesQuery = { page: 1, limit: 10 };
      const cachedResponse: PaginatedArticlesResponse = {
        data: [new ArticleResponse(1, 'Test Article', 'Description')],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      mockCache.get.mockResolvedValue(cachedResponse);

      const result = await service.findAll(query);

      expect(mockCache.get).toHaveBeenCalledWith(
        'articles:list:page=1&limit=10&authorId=&publishedAfter=&publishedBefore=',
      );
      expect(result).toBe(cachedResponse);
      expect(mockArticleRepository.findAndCount).not.toHaveBeenCalled();
    });

    it('should fetch from database and cache when not cached', async () => {
      const query: GetArticlesQuery = { page: 1, limit: 10 };
      const articles = [
        {
          id: 1,
          title: 'Test Article',
          description: 'Description',
          authorId: 1,
          author: { id: 1, email: 'test@example.com' },
        },
      ];

      mockCache.get.mockResolvedValue(null);
      mockArticleRepository.findAndCount.mockResolvedValue([articles, 1]);
      mockCache.set.mockResolvedValue(undefined);
      mockCache.get.mockResolvedValueOnce(null).mockResolvedValueOnce([]);

      const result = await service.findAll(query);

      expect(mockArticleRepository.findAndCount).toHaveBeenCalledWith({
        where: {},
        relations: ['author'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 10,
      });
      expect(mockCache.set).toHaveBeenCalledWith(
        'articles:list:page=1&limit=10&authorId=&publishedAfter=&publishedBefore=',
        expect.any(Object),
        60000,
      );

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });
  });
});
