import {
  Controller,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IsString, IsArray, IsNumber, IsOptional } from 'class-validator';

class GenerateEmbeddingsDto {
  @IsString()
  text: string;
}

class NoveltyAnalysisDto {
  @IsString()
  userPatentText: string;

  @IsString()
  priorArtText: string;
}

class RewriteClaimsDto {
  @IsArray()
  @IsString({ each: true })
  claims: string[];

  @IsString()
  patentContext: string;
}

class SimilarityScoreDto {
  @IsString()
  text1: string;

  @IsString()
  text2: string;
}

class ComprehensiveAnalysisDto {
  @IsString()
  title: string;

  @IsString()
  abstract: string;

  @IsArray()
  @IsString({ each: true })
  claims: string[];

  @IsString()
  description: string;

  @IsArray()
  priorArt: Array<{
    title: string;
    abstract: string;
    claims?: string[];
  }>;
}

@ApiTags('ai')
@Controller('ai')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('generate-embeddings')
  @ApiOperation({ 
    summary: 'Generate vector embeddings for text',
    description: 'Creates vector embeddings that can be used for similarity search and analysis'
  })
  async generateEmbeddings(@Body() dto: GenerateEmbeddingsDto) {
    try {
      const embeddings = await this.aiService.generateEmbeddings(dto.text);
      return {
        success: true,
        embeddings,
        dimension: embeddings.length,
        model: 'text-embedding-3-small',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('novelty-analysis')
  @ApiOperation({ 
    summary: 'Analyze novelty between user patent and prior art',
    description: 'Compares patent text against prior art to identify novel elements and overlaps'
  })
  async analyzeNovelty(@Body() dto: NoveltyAnalysisDto) {
    try {
      const analysis = await this.aiService.extractNoveltyDifferences(
        dto.userPatentText,
        dto.priorArtText,
      );
      
      return {
        success: true,
        analysis,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('rewrite-claims')
  @ApiOperation({ 
    summary: 'Rewrite patent claims for improved novelty',
    description: 'Uses AI to rewrite patent claims with better specificity and novelty'
  })
  async rewriteClaims(@Body() dto: RewriteClaimsDto) {
    try {
      const result = await this.aiService.rewriteClaimsForNovelty(
        dto.claims,
        dto.patentContext,
      );
      
      return {
        success: true,
        result,
        originalCount: dto.claims.length,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('similarity-score')
  @ApiOperation({ 
    summary: 'Calculate semantic similarity between two texts',
    description: 'Returns a similarity score (0-100) between two patent texts'
  })
  async calculateSimilarity(@Body() dto: SimilarityScoreDto) {
    try {
      const score = await this.aiService.calculateTextSimilarity(
        dto.text1,
        dto.text2,
      );
      
      return {
        success: true,
        similarityScore: score,
        interpretation: this.interpretSimilarityScore(score),
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('claims-comparison')
  @ApiOperation({ 
    summary: 'Compare patent claims for similarity and conflicts',
    description: 'Detailed comparison of user claims against prior art claims'
  })
  async compareClaims(@Body() dto: {
    userClaims: string[];
    priorArtClaims: string[];
  }) {
    try {
      const comparison = await this.aiService.compareClaims(
        dto.userClaims,
        dto.priorArtClaims,
      );
      
      return {
        success: true,
        comparison,
        summary: {
          userClaimsCount: dto.userClaims.length,
          priorArtClaimsCount: dto.priorArtClaims.length,
          overallSimilarity: comparison.similarityScore,
        },
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('patentability-score')
  @ApiOperation({ 
    summary: 'Calculate comprehensive patentability score',
    description: 'Evaluates patent based on novelty, non-obviousness, utility, and subject matter'
  })
  async calculatePatentabilityScore(@Body() dto: {
    patentText: string;
    claims: string[];
  }) {
    try {
      const score = await this.aiService.generatePatentabilityScore(
        dto.patentText,
        dto.claims,
      );
      
      return {
        success: true,
        score,
        riskAssessment: this.assessPatentRisk(score.overallScore),
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('comprehensive-analysis')
  @ApiOperation({ 
    summary: 'Perform comprehensive patent analysis',
    description: 'Complete analysis including patentability, novelty, and recommendations'
  })
  async performComprehensiveAnalysis(@Body() dto: ComprehensiveAnalysisDto) {
    try {
      const analysis = await this.aiService.performComprehensiveAnalysis(
        {
          title: dto.title,
          abstract: dto.abstract,
          claims: dto.claims,
          description: dto.description,
        },
        dto.priorArt,
      );
      
      return {
        success: true,
        analysis,
        metadata: {
          analysisDate: new Date(),
          priorArtCount: dto.priorArt.length,
          claimsAnalyzed: dto.claims.length,
          model: 'gpt-4-turbo-preview',
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('extract-key-features')
  @ApiOperation({ 
    summary: 'Extract key technical features from patent text',
    description: 'Identifies and extracts the main technical features and innovations'
  })
  async extractKeyFeatures(@Body() dto: { patentText: string }) {
    try {
      // This would use AI to extract key technical features
      const prompt = `
        Extract the key technical features and innovations from this patent text:
        
        ${dto.patentText.substring(0, 3000)}
        
        Identify:
        1. Core technical innovations
        2. Key technical features
        3. Problem being solved
        4. Technical advantages
        5. Implementation methods
        
        Return as JSON with these categories.
      `;

      // For now, return a structured analysis
      return {
        success: true,
        features: {
          coreInnovations: [],
          keyFeatures: [],
          problemSolved: '',
          technicalAdvantages: [],
          implementationMethods: [],
        },
        extractedFrom: dto.patentText.length > 3000 ? 'truncated' : 'full',
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Helper methods
  private interpretSimilarityScore(score: number): string {
    if (score >= 90) return 'Very High Similarity - Potential conflict';
    if (score >= 75) return 'High Similarity - Review needed';
    if (score >= 50) return 'Moderate Similarity - Some overlap';
    if (score >= 25) return 'Low Similarity - Minor overlap';
    return 'Very Low Similarity - Likely novel';
  }

  private assessPatentRisk(score: number): string {
    if (score >= 80) return 'Low Risk - Strong patentability';
    if (score >= 60) return 'Medium Risk - Review recommended';
    if (score >= 40) return 'High Risk - Significant issues';
    return 'Very High Risk - Major problems';
  }
}