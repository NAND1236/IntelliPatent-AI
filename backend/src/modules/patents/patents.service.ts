import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PatentsRepository } from './patents.repository';
import { StorageService } from '../storage/storage.service';
import { AiService } from '../ai-gateway/ai.service';
import { HttpService } from '../../common/http.service';
import { 
  UploadPatentDto, 
  SearchPatentsDto, 
  ComparePatentsDto,
  PatentAnalysisDto 
} from './dto/patent.dto';
import { Patent, PatentStatus } from './entities/patent.entity';
import * as pdfParse from 'pdf-parse';

@Injectable()
export class PatentsService {
  constructor(
    private readonly patentsRepository: PatentsRepository,
    private readonly storageService: StorageService,
    private readonly aiService: AiService,
    private readonly httpService: HttpService,
  ) {}

  // ============= PATENT UPLOAD + STORAGE =============

  async uploadPatent(
    uploadData: UploadPatentDto,
    userId: string,
    file?: Express.Multer.File,
  ): Promise<Patent> {
    try {
      let extractedText = '';
      let fileUrl = '';
      let filePath = '';

      // Handle file upload and text extraction
      if (file) {
        // Upload file to storage
        const uploadResult = await this.storageService.uploadPatentFile(
          file,
          userId,
        );
        fileUrl = uploadResult.url;
        filePath = uploadResult.path;

        // Extract text from file
        extractedText = await this.extractTextFromFile(file);
      }

      // Save to database
      const patent = await this.patentsRepository.saveUploadedPatent(
        uploadData,
        userId,
        filePath,
        extractedText,
      );

      // Update file URL in patent record
      if (fileUrl) {
        await this.patentsRepository.updatePatentStatus(
          patent.id,
          PatentStatus.PROCESSING,
          { fileUrl },
        );
      }

      return patent;
    } catch (error) {
      throw new BadRequestException(`Failed to upload patent: ${error.message}`);
    }
  }

  private async extractTextFromFile(file: Express.Multer.File): Promise<string> {
    try {
      if (file.mimetype === 'application/pdf') {
        const pdfData = await pdfParse(file.buffer);
        return this.cleanAndNormalizeText(pdfData.text);
      } else if (
        file.mimetype === 'text/plain' || 
        file.mimetype === 'text/txt'
      ) {
        return this.cleanAndNormalizeText(file.buffer.toString('utf-8'));
      } else {
        throw new Error('Unsupported file type');
      }
    } catch (error) {
      throw new BadRequestException(`Failed to extract text: ${error.message}`);
    }
  }

  private cleanAndNormalizeText(text: string): string {
    return text
      .replace(/\s+/g, ' ') // Replace multiple whitespaces with single space
      .replace(/\n+/g, '\n') // Replace multiple newlines with single newline
      .replace(/[^\w\s\.\,\;\:\!\?\-\(\)]/g, '') // Remove special characters
      .trim();
  }

  // ============= EXTERNAL API QUERIES =============

  async searchSerpApi(query: string, limit: number = 20): Promise<any[]> {
    try {
      const apiKey = process.env.SERPAPI_KEY;
      if (!apiKey) {
        throw new Error('SerpAPI key not configured');
      }

      const params = {
        q: query,
        engine: 'google_patents',
        api_key: apiKey,
        num: limit,
        country: 'US',
      };

      const response = await this.httpService.get(
        'https://serpapi.com/search.json',
        { params },
      );

      return response.data.organic_results?.map((result: any) => ({
        id: result.result_id || result.patent_id,
        title: result.title,
        abstract: result.snippet,
        inventors: result.inventors || [],
        patent_number: result.patent_id,
        publication_date: result.publication_date,
        url: result.link,
        source: 'serpapi',
        claims: result.claims || [],
        cpc_classes: result.classification?.cpc || [],
      })) || [];
    } catch (error) {
      console.error('SerpAPI search error:', error.message);
      return [];
    }
  }

  async searchLensApi(query: string, limit: number = 20): Promise<any[]> {
    try {
      const apiKey = process.env.LENS_API_KEY;
      const apiUrl = process.env.LENS_API_URL || 'https://api.lens.org';

      if (!apiKey) {
        throw new Error('Lens API key not configured');
      }

      const headers = {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      };

      const body = {
        query: {
          bool: {
            must: [
              {
                query_string: {
                  query: query,
                  default_field: 'lens_id'
                }
              }
            ]
          }
        },
        size: limit,
        include: ['lens_id', 'title', 'abstract', 'claims', 'cpc_classifications', 'inventors']
      };

      const response = await this.httpService.post(
        `${apiUrl}/patent/search`,
        body,
        { headers },
      );

      return response.data.data?.map((patent: any) => ({
        id: patent.lens_id,
        title: patent.title,
        abstract: patent.abstract,
        inventors: patent.inventors?.map((inv: any) => inv.name) || [],
        patent_number: patent.patent_number,
        publication_date: patent.publication_date,
        source: 'lens',
        claims: patent.claims || [],
        cpc_classes: patent.cpc_classifications || [],
        url: `https://www.lens.org/lens/patent/${patent.lens_id}`,
      })) || [];
    } catch (error) {
      console.error('Lens API search error:', error.message);
      return [];
    }
  }

  async searchGoogleBigQuery(query: string, limit: number = 20): Promise<any[]> {
    try {
      const { BigQuery } = require('@google-cloud/bigquery');
      const bigquery = new BigQuery({
        projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
        keyFilename: process.env.GOOGLE_CLOUD_KEY_FILE,
      });

      const sqlQuery = `
        SELECT 
          publication_number,
          title,
          abstract,
          inventor_harmonized,
          publication_date,
          cpc_classifications,
          claims_text
        FROM \`patents-public-data.patents.publications\`
        WHERE 
          REGEXP_CONTAINS(LOWER(title), LOWER(@query))
          OR REGEXP_CONTAINS(LOWER(abstract), LOWER(@query))
          OR REGEXP_CONTAINS(LOWER(claims_text), LOWER(@query))
        ORDER BY publication_date DESC
        LIMIT @limit
      `;

      const options = {
        query: sqlQuery,
        params: { query, limit },
        location: 'US',
      };

      const [rows] = await bigquery.query(options);

      return rows.map((row: any) => ({
        id: row.publication_number,
        title: row.title,
        abstract: row.abstract,
        inventors: row.inventor_harmonized?.map((inv: any) => inv.name) || [],
        patent_number: row.publication_number,
        publication_date: row.publication_date,
        source: 'bigquery',
        claims: row.claims_text ? [row.claims_text] : [],
        cpc_classes: row.cpc_classifications || [],
        url: `https://patents.google.com/patent/${row.publication_number}`,
      }));
    } catch (error) {
      console.error('BigQuery search error:', error.message);
      return [];
    }
  }

  async searchUSPTO(query: string, limit: number = 20): Promise<any[]> {
    try {
      const baseUrl = 'https://api.patentsview.org/patents/query';
      
      const params = {
        q: JSON.stringify({
          "_or": [
            { "patent_title": query },
            { "patent_abstract": query },
            { "claim_text": query }
          ]
        }),
        f: JSON.stringify([
          'patent_number',
          'patent_title',
          'patent_abstract',
          'patent_date',
          'inventor_name',
          'claim_text',
          'cpc_section_title',
          'patent_url'
        ]),
        s: JSON.stringify([{ 'patent_date': 'desc' }]),
        o: JSON.stringify({ 'per_page': limit })
      };

      const response = await this.httpService.get(baseUrl, { params });

      return response.data.patents?.map((patent: any) => ({
        id: patent.patent_number,
        title: patent.patent_title,
        abstract: patent.patent_abstract,
        inventors: patent.inventors?.map((inv: any) => inv.inventor_name) || [],
        patent_number: patent.patent_number,
        publication_date: patent.patent_date,
        source: 'uspto',
        claims: patent.claims?.map((claim: any) => claim.claim_text) || [],
        cpc_classes: patent.cpcs?.map((cpc: any) => cpc.cpc_section_title) || [],
        url: `https://patents.uspto.gov/patent/${patent.patent_number}`,
      })) || [];
    } catch (error) {
      console.error('USPTO search error:', error.message);
      return [];
    }
  }

  // ============= MAIN SEARCH FUNCTIONALITY =============

  async searchPatents(
    searchParams: SearchPatentsDto,
    userId: string,
  ): Promise<any> {
    const { query, limit = 20, source = 'all' } = searchParams;
    
    let results: any[] = [];

    try {
      if (source === 'all') {
        // Search all sources in parallel
        const [serpResults, lensResults, bigqueryResults, usptoResults] = 
          await Promise.allSettled([
            this.searchSerpApi(query, Math.ceil(limit / 4)),
            this.searchLensApi(query, Math.ceil(limit / 4)),
            this.searchGoogleBigQuery(query, Math.ceil(limit / 4)),
            this.searchUSPTO(query, Math.ceil(limit / 4)),
          ]);

        // Combine results from all successful searches
        if (serpResults.status === 'fulfilled') results.push(...serpResults.value);
        if (lensResults.status === 'fulfilled') results.push(...lensResults.value);
        if (bigqueryResults.status === 'fulfilled') results.push(...bigqueryResults.value);
        if (usptoResults.status === 'fulfilled') results.push(...usptoResults.value);
        
      } else {
        // Search specific source
        switch (source) {
          case 'serpapi':
            results = await this.searchSerpApi(query, limit);
            break;
          case 'lens':
            results = await this.searchLensApi(query, limit);
            break;
          case 'bigquery':
            results = await this.searchGoogleBigQuery(query, limit);
            break;
          case 'uspto':
            results = await this.searchUSPTO(query, limit);
            break;
          default:
            throw new BadRequestException(`Unsupported search source: ${source}`);
        }
      }

      // Remove duplicates and limit results
      const uniqueResults = this.removeDuplicatePatents(results).slice(0, limit);

      // Save search history
      await this.patentsRepository.saveSearchHistory(
        userId,
        query,
        source,
        { results: uniqueResults, total: uniqueResults.length },
        { limit, source },
      );

      return {
        query,
        source,
        total: uniqueResults.length,
        patents: uniqueResults,
      };

    } catch (error) {
      throw new BadRequestException(`Search failed: ${error.message}`);
    }
  }

  private removeDuplicatePatents(patents: any[]): any[] {
    const seen = new Set();
    return patents.filter((patent) => {
      const key = patent.patent_number || patent.id;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  // ============= COMPARISON FUNCTIONALITY =============

  async comparePatents(
    compareParams: ComparePatentsDto,
    userId: string,
  ): Promise<any> {
    const { patentId, comparePatentIds } = compareParams;

    // Get the source patent
    const sourcePatent = await this.patentsRepository.findPatentById(patentId);
    if (!sourcePatent) {
      throw new NotFoundException('Source patent not found');
    }

    // Ensure user owns the patent
    if (sourcePatent.userId !== userId) {
      throw new BadRequestException('You can only compare your own patents');
    }

    const comparisons = [];

    for (const compareId of comparePatentIds) {
      try {
        // Get comparison patent details (could be internal or external)
        let comparePatent;
        
        // Try to find as internal patent first
        comparePatent = await this.patentsRepository.findPatentById(compareId);
        
        if (!comparePatent) {
          // If not internal, search external APIs
          const searchResults = await this.searchPatents(
            { query: compareId, limit: 1, source: 'all' },
            userId,
          );
          
          if (searchResults.patents?.length > 0) {
            comparePatent = searchResults.patents[0];
          }
        }

        if (comparePatent) {
          // Generate AI comparison
          const aiComparison = await this.aiService.compareClaims(
            sourcePatent.claims || [],
            comparePatent.claims || [],
          );

          const noveltyAnalysis = await this.aiService.extractNoveltyDifferences(
            sourcePatent.extractedText || sourcePatent.description,
            comparePatent.abstract || comparePatent.description,
          );

          // Save comparison result
          const comparisonResult = await this.patentsRepository.saveComparisonResult(
            patentId,
            {
              comparePatentId: comparePatent.id,
              externalPatentId: comparePatent.patent_number || comparePatent.id,
              externalPatentTitle: comparePatent.title,
              externalPatentAbstract: comparePatent.abstract || comparePatent.description,
              source: comparePatent.source || 'internal',
              similarityScore: aiComparison.similarityScore || 0,
              noveltyAnalysis,
              additionalData: { aiComparison },
            },
          );

          comparisons.push(comparisonResult);
        }
      } catch (error) {
        console.error(`Failed to compare with patent ${compareId}:`, error.message);
      }
    }

    return {
      sourcePatent: {
        id: sourcePatent.id,
        title: sourcePatent.title,
        description: sourcePatent.description,
      },
      comparisons: comparisons.map(comp => ({
        id: comp.id,
        comparePatent: {
          id: comp.externalPatentId,
          title: comp.externalPatentTitle,
          abstract: comp.externalPatentAbstract,
        },
        similarityScore: comp.similarityScore,
        noveltyAnalysis: comp.noveltyAnalysis,
        source: comp.source,
        createdAt: comp.createdAt,
      })),
    };
  }

  // ============= PATENT ANALYSIS =============

  async analyzePatent(
    analysisParams: PatentAnalysisDto,
    userId: string,
  ): Promise<any> {
    const { patentText, claims, analysisType } = analysisParams;

    try {
      const results: any = {};

      // Generate embeddings for similarity search
      if (analysisType === 'similarity' || analysisType === 'novelty') {
        results.embeddings = await this.aiService.generateEmbeddings(patentText);
        
        // Search for similar patents
        const similarPatents = await this.searchPatents(
          { query: patentText.substring(0, 200), limit: 10, source: 'all' },
          userId,
        );
        results.similarPatents = similarPatents.patents;
      }

      // Novelty analysis
      if (analysisType === 'novelty') {
        const noveltyResults = [];
        for (const patent of results.similarPatents.slice(0, 5)) {
          const noveltyAnalysis = await this.aiService.extractNoveltyDifferences(
            patentText,
            patent.abstract || patent.description,
          );
          noveltyResults.push({
            patent: {
              id: patent.id,
              title: patent.title,
              source: patent.source,
            },
            noveltyAnalysis,
          });
        }
        results.noveltyAnalysis = noveltyResults;
      }

      // Patentability scoring
      if (analysisType === 'patentability') {
        results.patentabilityScore = await this.aiService.generatePatentabilityScore(
          patentText,
          claims,
        );

        // Generate rewritten claims for better novelty
        results.rewrittenClaims = await this.aiService.rewriteClaimsForNovelty(
          claims,
          patentText,
        );
      }

      return {
        analysisType,
        patentText: patentText.substring(0, 500) + '...',
        results,
        timestamp: new Date(),
      };

    } catch (error) {
      throw new BadRequestException(`Analysis failed: ${error.message}`);
    }
  }

  // ============= HELPER METHODS =============

  async getPatentResults(patentId: string, userId: string): Promise<Patent> {
    const patents = await this.patentsRepository.findPatentByUser(userId, patentId);
    
    if (!patents.length) {
      throw new NotFoundException('Patent not found');
    }

    return patents[0];
  }

  async getUserHistory(userId: string): Promise<any> {
    const [patents, searchHistory] = await Promise.all([
      this.patentsRepository.findPatentByUser(userId),
      this.patentsRepository.getSearchHistory(userId, 20),
    ]);

    const stats = await this.patentsRepository.getUserPatentStats(userId);

    return {
      patents: patents.slice(0, 10),
      searchHistory,
      stats,
    };
  }
}