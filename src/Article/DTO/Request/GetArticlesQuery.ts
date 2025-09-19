import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, Max, Min } from 'class-validator';

export class GetArticlesQuery {
  @ApiProperty()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiProperty()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  authorId?: number;

  @ApiProperty()
  @IsOptional()
  @IsDateString()
  publishedAfter?: string;

  @ApiProperty()
  @IsOptional()
  @IsDateString()
  publishedBefore?: string;
}
