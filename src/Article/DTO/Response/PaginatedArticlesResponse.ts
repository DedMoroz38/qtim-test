import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArticleResponse } from './ArticleResponse';

export class PaginatedArticlesResponse {
  @ApiProperty()
  @Type(() => ArticleResponse)
  data!: ArticleResponse[];

  @ApiProperty()
  total!: number;

  @ApiProperty()
  page!: number;

  @ApiProperty()
  limit!: number;

  @ApiProperty()
  totalPages!: number;
}
