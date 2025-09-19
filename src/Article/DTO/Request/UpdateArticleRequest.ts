import { IsString, IsOptional, IsDateString, MaxLength } from 'class-validator';

export class UpdateArticleRequest {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsDateString()
  publishedAt?: Date;
}
