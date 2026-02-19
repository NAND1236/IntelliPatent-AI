import { Injectable, BadRequestException } from '@nestjs/common';
import { HttpService } from '../../common/http.service';

@Injectable()
export class AiService {
  private readonly openaiApiKey: string;
  private readonly cohereApiKey: string;
  private readonly aiGatewayUrl: string;

  constructor(private readonly httpService: HttpService) {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    this.cohereApiKey = process.env.COHERE_API_KEY;
    this.aiGatewayUrl = process.env.AI_GATEWAY_URL || 'https://api.openai.com/v1';
  }

  async generateEmbeddings(text: string): Promise<number[]> {
    try {
      if (!this.openaiApiKey) {
        throw new Error('OpenAI API key not configured');
      }

      const response = await this.httpService.post(
        `${this.aiGatewayUrl}/embeddings`,
        {
          input: text.substring(0, 8000), // Limit text length
          model: 'text-embedding-3-small',
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openaiApiKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      return response.data.data[0].embedding;
    } catch (error) {
      console.error('Embedding generation failed:', error.message);
      throw new BadRequestException(`Failed to generate embeddings: ${error.message}`);
    }
  }

  async compareClaims(
    userClaims: string[],
    priorArtClaims: string[],
  ): Promise<{
    similarityScore: number;
    similarities: Array<{ userClaim: string; priorClaim: string; score: number }>;
    differences: Array<{ claim: string; type: 'novel' | 'similar' | 'identical' }>;
    analysis: string;
  }> {
    try {
      const prompt = `
        Compare the following patent claims for similarity and novelty:

        USER CLAIMS:
        ${userClaims.map((claim, i) => `${i + 1}. ${claim}`).join('\n')}

        PRIOR ART CLAIMS:
        ${priorArtClaims.map((claim, i) => `${i + 1}. ${claim}`).join('\n')}

        Provide a detailed comparison including:
        1. Overall similarity score (0-100)
        2. Individual claim comparisons with scores
        3. Novel elements in user claims
        4. Potential conflicts or overlaps
        5. Recommendations for claim refinement

        Respond in JSON format:
        {
          "similarityScore": number,
          "similarities": [{"userClaim": string, "priorClaim": string, "score": number}],
          "differences": [{"claim": string, "type": "novel|similar|identical"}],
          "analysis": "detailed analysis text"
        }
      `;

      const response = await this.callLLM(prompt);
      return JSON.parse(response);
    } catch (error) {
      console.error('Claim comparison failed:', error.message);
      return {
        similarityScore: 0,
        similarities: [],
        differences: userClaims.map(claim => ({ claim, type: 'novel' as const })),
        analysis: `Error during comparison: ${error.message}`,
      };
    }
  }

  async extractNoveltyDifferences(
    userPatentText: string,
    priorArtText: string,
  ): Promise<{
    noveltyScore: number;
    novelElements: string[];
    overlappingElements: string[];
    recommendations: string[];
    analysis: string;
  }> {
    try {
      const prompt = `
        Analyze the novelty of the user patent compared to prior art:

        USER PATENT TEXT (first 2000 chars):
        ${userPatentText.substring(0, 2000)}

        PRIOR ART TEXT (first 2000 chars):
        ${priorArtText.substring(0, 2000)}

        Provide analysis including:
        1. Novelty score (0-100, higher = more novel)
        2. Novel elements unique to user patent
        3. Overlapping elements with prior art
        4. Recommendations for strengthening novelty
        5. Detailed analysis of differences

        Respond in JSON format:
        {
          "noveltyScore": number,
          "novelElements": [string],
          "overlappingElements": [string],
          "recommendations": [string],
          "analysis": "detailed analysis text"
        }
      `;

      const response = await this.callLLM(prompt);
      return JSON.parse(response);
    } catch (error) {
      console.error('Novelty analysis failed:', error.message);
      return {
        noveltyScore: 50,
        novelElements: [],
        overlappingElements: [],
        recommendations: [],
        analysis: `Error during novelty analysis: ${error.message}`,
      };
    }
  }

  async generatePatentabilityScore(
    patentText: string,
    claims: string[],
  ): Promise<{
    overallScore: number;
    scores: {
      novelty: number;
      nonObviousness: number;
      utility: number;
      patentableSubjectMatter: number;
    };
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
    analysis: string;
  }> {
    try {
      const prompt = `
        Evaluate the patentability of this invention:

        PATENT TEXT (first 3000 chars):
        ${patentText.substring(0, 3000)}

        CLAIMS:
        ${claims.map((claim, i) => `${i + 1}. ${claim}`).join('\n')}

        Analyze based on the four criteria for patentability:
        1. Novelty (is it new?)
        2. Non-obviousness (is it inventive?)
        3. Utility (is it useful?)
        4. Patentable subject matter (is it eligible?)

        Provide scores (0-100) for each criterion and overall assessment.

        Respond in JSON format:
        {
          "overallScore": number,
          "scores": {
            "novelty": number,
            "nonObviousness": number,
            "utility": number,
            "patentableSubjectMatter": number
          },
          "strengths": [string],
          "weaknesses": [string],
          "recommendations": [string],
          "analysis": "detailed analysis text"
        }
      `;

      const response = await this.callLLM(prompt);
      return JSON.parse(response);
    } catch (error) {
      console.error('Patentability scoring failed:', error.message);
      return {
        overallScore: 50,
        scores: { novelty: 50, nonObviousness: 50, utility: 50, patentableSubjectMatter: 50 },
        strengths: [],
        weaknesses: [],
        recommendations: [],
        analysis: `Error during patentability analysis: ${error.message}`,
      };
    }
  }

  async rewriteClaimsForNovelty(
    originalClaims: string[],
    patentContext: string,
  ): Promise<{
    rewrittenClaims: Array<{
      original: string;
      rewritten: string;
      improvements: string[];
    }>;
    overallImprovements: string[];
    analysis: string;
  }> {
    try {
      const prompt = `
        Rewrite the following patent claims to improve their novelty and strength:

        PATENT CONTEXT (first 2000 chars):
        ${patentContext.substring(0, 2000)}

        ORIGINAL CLAIMS:
        ${originalClaims.map((claim, i) => `${i + 1}. ${claim}`).join('\n')}

        For each claim, provide:
        1. Rewritten version with improved specificity and novelty
        2. Specific improvements made
        3. Overall recommendations for the claim set

        Focus on:
        - Adding technical specificity
        - Including novel features
        - Improving clarity and precision
        - Strengthening against prior art

        Respond in JSON format:
        {
          "rewrittenClaims": [
            {
              "original": string,
              "rewritten": string,
              "improvements": [string]
            }
          ],
          "overallImprovements": [string],
          "analysis": "detailed analysis text"
        }
      `;

      const response = await this.callLLM(prompt);
      return JSON.parse(response);
    } catch (error) {
      console.error('Claim rewriting failed:', error.message);
      return {
        rewrittenClaims: originalClaims.map(claim => ({
          original: claim,
          rewritten: claim,
          improvements: [],
        })),
        overallImprovements: [],
        analysis: `Error during claim rewriting: ${error.message}`,
      };
    }
  }

  private async callLLM(prompt: string): Promise<string> {
    try {
      if (!this.openaiApiKey) {
        throw new Error('OpenAI API key not configured');
      }

      const response = await this.httpService.post(
        `${this.aiGatewayUrl}/chat/completions`,
        {
          model: 'gpt-4-turbo-preview',
          messages: [
            {
              role: 'system',
              content: `You are an expert patent attorney and AI assistant specialized in patent analysis. 
              Always respond with valid JSON as requested. Be thorough but concise in your analysis.`,
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          max_tokens: 2000,
          temperature: 0.1,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openaiApiKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('LLM call failed:', error.message);
      throw error;
    }
  }

  // Helper method to calculate semantic similarity between two texts
  async calculateTextSimilarity(text1: string, text2: string): Promise<number> {
    try {
      const [embedding1, embedding2] = await Promise.all([
        this.generateEmbeddings(text1),
        this.generateEmbeddings(text2),
      ]);

      // Calculate cosine similarity
      const dotProduct = embedding1.reduce((sum, a, i) => sum + a * embedding2[i], 0);
      const magnitude1 = Math.sqrt(embedding1.reduce((sum, a) => sum + a * a, 0));
      const magnitude2 = Math.sqrt(embedding2.reduce((sum, a) => sum + a * a, 0));
      
      const similarity = dotProduct / (magnitude1 * magnitude2);
      return Math.round((similarity + 1) * 50); // Convert from [-1, 1] to [0, 100]
    } catch (error) {
      console.error('Similarity calculation failed:', error.message);
      return 0;
    }
  }

  // Advanced analysis methods
  async performComprehensiveAnalysis(
    patentData: {
      title: string;
      abstract: string;
      claims: string[];
      description: string;
    },
    priorArt: Array<{
      title: string;
      abstract: string;
      claims?: string[];
    }>,
  ): Promise<any> {
    try {
      const analyses = await Promise.all([
        this.generatePatentabilityScore(
          patentData.description,
          patentData.claims,
        ),
        ...priorArt.map(prior =>
          this.extractNoveltyDifferences(
            patentData.description,
            prior.abstract,
          ),
        ),
      ]);

      const patentabilityScore = analyses[0];
      const noveltyAnalyses = analyses.slice(1);

      return {
        patentabilityScore,
        noveltyAnalyses: noveltyAnalyses.map((analysis, i) => ({
          priorArt: priorArt[i],
          analysis,
        })),
        overallAssessment: {
          averageNoveltyScore: noveltyAnalyses.reduce((sum, a: any) => sum + a.noveltyScore, 0) / noveltyAnalyses.length,
          riskLevel: this.calculateRiskLevel(patentabilityScore, noveltyAnalyses),
          recommendations: this.generateComprehensiveRecommendations(patentabilityScore, noveltyAnalyses),
        },
      };
    } catch (error) {
      throw new BadRequestException(`Comprehensive analysis failed: ${error.message}`);
    }
  }

  private calculateRiskLevel(patentabilityScore: any, noveltyAnalyses: any[]): string {
    const avgNovelty = noveltyAnalyses.reduce((sum, a: any) => sum + a.noveltyScore, 0) / noveltyAnalyses.length;
    const overall = patentabilityScore.overallScore;

    if (overall > 80 && avgNovelty > 75) return 'Low';
    if (overall > 60 && avgNovelty > 50) return 'Medium';
    return 'High';
  }

  private generateComprehensiveRecommendations(patentabilityScore: any, noveltyAnalyses: any[]): string[] {
    const recommendations = [...patentabilityScore.recommendations];
    
    noveltyAnalyses.forEach(analysis => {
      recommendations.push(...analysis.recommendations);
    });

    // Remove duplicates and return top recommendations
    return [...new Set(recommendations)].slice(0, 10);
  }
}