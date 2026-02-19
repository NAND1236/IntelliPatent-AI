import { IsString, IsOptional, IsArray, IsNumber, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UploadPatentDto {
  @ApiProperty({ description: 'Patent title' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ description: 'Patent description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Patent inventor names' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  inventors?: string[];

  @ApiPropertyOptional({ description: 'Patent number' })
  @IsOptional()
  @IsString()
  patentNumber?: string;
}

export class SearchPatentsDto {
  @ApiProperty({ description: 'Search query text' })
  @IsString()
  query: string;

  @ApiPropertyOptional({ description: 'Number of results to return', default: 20 })
  @IsOptional()
  @IsNumber()
  limit?: number = 20;

  @ApiPropertyOptional({ description: 'Search source preference' })
  @IsOptional()
  @IsEnum(['all', 'serpapi', 'lens', 'bigquery', 'uspto'])
  source?: string = 'all';
}

export class ComparePatentsDto {
  @ApiProperty({ description: 'Primary patent ID' })
  @IsString()
  patentId: string;

  @ApiProperty({ description: 'Array of patent IDs to compare against' })
  @IsArray()
  @IsString({ each: true })
  comparePatentIds: string[];
}

export class PatentAnalysisDto {
  @ApiProperty({ description: 'Patent text for analysis' })
  @IsString()
  patentText: string;

  @ApiProperty({ description: 'Patent claims' })
  @IsArray()
  @IsString({ each: true })
  claims: string[];

  @ApiPropertyOptional({ description: 'Analysis type' })
  @IsOptional()
  @IsEnum(['novelty', 'patentability', 'similarity'])
  analysisType?: string = 'novelty';
}