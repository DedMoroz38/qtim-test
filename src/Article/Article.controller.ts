import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../Auth/Guards/JwtAuthGuard';
import { ApiBaseController } from '../Controllers/ApiBaseController';
import { ApiResponse } from '../Infrastructure/DTO/Response/ApiResponse';
import { GetUser } from '../Infrastructure/Middlewares/Decorators/GetUser.decorator';
import { JwtPayload } from '../Infrastructure/Models/JwtPayload';
import { ArticleService } from './Article.service';
import { CreateArticleRequest } from './DTO/Request/CreateArticleRequest';
import { GetArticlesQuery } from './DTO/Request/GetArticlesQuery';
import { UpdateArticleRequest } from './DTO/Request/UpdateArticleRequest';
import { ArticleResponse } from './DTO/Response/ArticleResponse';
import { PaginatedArticlesResponse } from './DTO/Response/PaginatedArticlesResponse';

@ApiTags('articles')
@Controller('articles')
export class ArticleController extends ApiBaseController {
  constructor(private readonly _articleService: ArticleService) {
    super();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Body() createArticleRequest: CreateArticleRequest,
    @GetUser() { userId }: JwtPayload,
  ): Promise<ApiResponse<ArticleResponse>> {
    const article = await this._articleService.create(
      createArticleRequest,
      userId,
    );
    return this.FormatResponse(article);
  }

  @Get()
  async findAll(
    @Query() query: GetArticlesQuery,
  ): Promise<ApiResponse<PaginatedArticlesResponse>> {
    const articles = await this._articleService.findAll(query);
    return this.FormatResponse(articles);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ApiResponse<ArticleResponse>> {
    const article = await this._articleService.findOne(id);
    return this.FormatResponse(article);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateArticleRequest: UpdateArticleRequest,
    @GetUser() { userId }: JwtPayload,
  ): Promise<ApiResponse<ArticleResponse>> {
    const article = await this._articleService.update(
      id,
      updateArticleRequest,
      userId,
    );
    return this.FormatResponse(article);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() { userId }: JwtPayload,
  ) {
    await this._articleService.remove(id, userId);
    return this.FormatResponse(null);
  }
}
