import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patent, ComparisonResult, SearchHistory, PatentStatus } from './entities/patent.entity';
import { UploadPatentDto } from './dto/patent.dto';

@Injectable()
export class PatentsRepository {
  constructor(
    @InjectRepository(Patent)
    private readonly patentRepository: Repository<Patent>,
    @InjectRepository(ComparisonResult)
    private readonly comparisonRepository: Repository<ComparisonResult>,
    @InjectRepository(SearchHistory)
    private readonly searchHistoryRepository: Repository<SearchHistory>,
  ) {}

  async saveUploadedPatent(
    uploadData: UploadPatentDto,
    userId: string,
    filePath?: string,
    extractedText?: string,
  ): Promise<Patent> {
    const patent = this.patentRepository.create({
      ...uploadData,
      userId,
      filePath,
      extractedText,
      status: PatentStatus.UPLOADED,
      metadata: {},
    });

    return await this.patentRepository.save(patent);
  }

  async updatePatentStatus(
    patentId: string,
    status: PatentStatus,
    additionalData?: Partial<Patent>,
  ): Promise<Patent> {
    await this.patentRepository.update(patentId, {
      status,
      ...additionalData,
    });
    
    return await this.patentRepository.findOne({
      where: { id: patentId },
    });
  }

  async saveComparisonResult(
    sourcePatentId: string,
    comparisonData: {
      comparePatentId?: string;
      externalPatentId?: string;
      externalPatentTitle?: string;
      externalPatentAbstract?: string;
      source: string;
      similarityScore: number;
      noveltyAnalysis?: Record<string, any>;
      additionalData?: Record<string, any>;
    },
  ): Promise<ComparisonResult> {
    const comparison = this.comparisonRepository.create({
      sourcePatentId,
      ...comparisonData,
    });

    return await this.comparisonRepository.save(comparison);
  }

  async findPatentByUser(userId: string, patentId?: string): Promise<Patent[]> {
    const query = this.patentRepository
      .createQueryBuilder('patent')
      .where('patent.userId = :userId', { userId })
      .leftJoinAndSelect('patent.comparisonResults', 'comparisons')
      .orderBy('patent.createdAt', 'DESC');

    if (patentId) {
      query.andWhere('patent.id = :patentId', { patentId });
    }

    if (patentId) {
      const patent = await query.getOne();
      return patent ? [patent] : [];
    }

    return await query.getMany();
  }

  async findPatentById(patentId: string): Promise<Patent | null> {
    return await this.patentRepository.findOne({
      where: { id: patentId },
      relations: ['comparisonResults'],
    });
  }

  async getPatentComparisons(
    patentId: string,
    limit?: number,
  ): Promise<ComparisonResult[]> {
    const query = this.comparisonRepository
      .createQueryBuilder('comparison')
      .where('comparison.sourcePatentId = :patentId', { patentId })
      .orderBy('comparison.similarityScore', 'DESC');

    if (limit) {
      query.limit(limit);
    }

    return await query.getMany();
  }

  async saveSearchHistory(
    userId: string,
    searchQuery: string,
    searchSource: string,
    searchResults: Record<string, any>,
    searchFilters?: Record<string, any>,
  ): Promise<SearchHistory> {
    const history = this.searchHistoryRepository.create({
      userId,
      searchQuery,
      searchSource,
      searchResults,
      searchFilters,
    });

    return await this.searchHistoryRepository.save(history);
  }

  async getSearchHistory(
    userId: string,
    limit: number = 10,
  ): Promise<SearchHistory[]> {
    return await this.searchHistoryRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async deletePatent(patentId: string, userId: string): Promise<boolean> {
    const result = await this.patentRepository.delete({
      id: patentId,
      userId,
    });

    return result.affected > 0;
  }

  async getUserPatentStats(userId: string): Promise<{
    total: number;
    byStatus: Record<PatentStatus, number>;
    totalComparisons: number;
  }> {
    const patents = await this.patentRepository.find({
      where: { userId },
      relations: ['comparisonResults'],
    });

    const byStatus = patents.reduce((acc, patent) => {
      acc[patent.status] = (acc[patent.status] || 0) + 1;
      return acc;
    }, {} as Record<PatentStatus, number>);

    const totalComparisons = patents.reduce(
      (sum, patent) => sum + patent.comparisonResults.length,
      0,
    );

    return {
      total: patents.length,
      byStatus,
      totalComparisons,
    };
  }
}