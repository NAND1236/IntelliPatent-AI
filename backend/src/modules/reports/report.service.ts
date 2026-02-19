import { Injectable } from '@nestjs/common';
import { PatentsRepository } from '../patents/patents.repository';
import { AiService } from '../ai-gateway/ai.service';

export interface PatentabilityReportData {
  patent: {
    id: string;
    title: string;
    description: string;
    claims: string[];
    extractedText: string;
  };
  similarPatents: Array<{
    id: string;
    title: string;  
    abstract: string;
    source: string;
    similarityScore: number;
  }>;
  aiAnalysis: {
    patentabilityScore: any;
    noveltyAnalyses: any[];
    claimAnalyses: any[];
  };
  metadata: {
    generatedAt: Date;
    analysisVersion: string;
    totalPriorArt: number;
  };
}

@Injectable()
export class ReportService {
  constructor(
    private readonly patentsRepository: PatentsRepository,
    private readonly aiService: AiService,
  ) {}

  async generatePatentabilityReport(
    patentId: string,
    userId: string,
    options: {
      includeDetailedAnalysis?: boolean;
      includePriorArtComparisons?: boolean;
      includeClaimRecommendations?: boolean;
      maxPriorArt?: number;
    } = {},
  ): Promise<{
    success: boolean;
    report?: any;
    error?: string;
  }> {
    try {
      const {
        includeDetailedAnalysis = true,
        includePriorArtComparisons = true,
        includeClaimRecommendations = true,
        maxPriorArt = 10,
      } = options;

      // Get the patent data
      const patent = await this.patentsRepository.findPatentById(patentId);
      if (!patent || patent.userId !== userId) {
        return {
          success: false,
          error: 'Patent not found or access denied',
        };
      }

      // Get comparison results (similar patents)
      const comparisons = await this.patentsRepository.getPatentComparisons(
        patentId,
        maxPriorArt,
      );

      // Build report data
      const reportData: any = {
        patent: {
          id: patent.id,
          title: patent.title,
          description: patent.description,
          claims: patent.claims || [],
          extractedText: patent.extractedText,
          metadata: patent.metadata,
          status: patent.status,
          uploadDate: patent.createdAt,
        },
        analysis: {
          summary: {},
          details: {},
        },
        priorArt: [],
        recommendations: [],
        metadata: {
          generatedAt: new Date(),
          reportVersion: '1.0',
          analysisDepth: includeDetailedAnalysis ? 'detailed' : 'basic',
          priorArtCount: comparisons.length,
          options,
        },
      };

      // Add AI analysis if requested
      if (includeDetailedAnalysis) {
        const patentabilityScore = await this.aiService.generatePatentabilityScore(
          patent.extractedText || patent.description,
          patent.claims || [],
        );

        reportData.analysis.patentabilityAssessment = patentabilityScore;
        
        // Overall summary
        reportData.analysis.summary = {
          overallScore: patentabilityScore.overallScore,
          riskLevel: this.calculateRiskLevel(patentabilityScore.overallScore),
          keyStrengths: patentabilityScore.strengths.slice(0, 3),
          keyWeaknesses: patentabilityScore.weaknesses.slice(0, 3),
          primaryRecommendations: patentabilityScore.recommendations.slice(0, 5),
        };
      }

      // Add prior art comparisons if requested
      if (includePriorArtComparisons && comparisons.length > 0) {
        const priorArtAnalyses = [];

        for (const comparison of comparisons) {
          const priorArtData: any = {
            id: comparison.externalPatentId,
            title: comparison.externalPatentTitle,
            abstract: comparison.externalPatentAbstract,
            source: comparison.source,
            similarityScore: comparison.similarityScore,
            noveltyAnalysis: comparison.noveltyAnalysis,
            comparisonDate: comparison.createdAt,
          };

          if (includeDetailedAnalysis && comparison.noveltyAnalysis) {
            priorArtData.analysis = comparison.noveltyAnalysis;
          }

          priorArtAnalyses.push(priorArtData);
        }

        reportData.priorArt = priorArtAnalyses;

        // Calculate prior art summary statistics
        const scores = comparisons.map(c => c.similarityScore).filter(s => s > 0);
        reportData.analysis.priorArtSummary = {
          totalReviewed: comparisons.length,
          avgSimilarityScore: scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
          highRiskMatches: scores.filter(s => s > 80).length,
          mediumRiskMatches: scores.filter(s => s > 50 && s <= 80).length,
          lowRiskMatches: scores.filter(s => s <= 50).length,
        };
      }

      // Add claim recommendations if requested
      if (includeClaimRecommendations && patent.claims?.length > 0) {
        const claimRecommendations = await this.aiService.rewriteClaimsForNovelty(
          patent.claims,
          patent.extractedText || patent.description,
        );

        reportData.claimAnalysis = {
          originalClaims: patent.claims,
          recommendations: claimRecommendations,
          improvementSummary: this.summarizeClaimImprovements(claimRecommendations),
        };
      }

      // Generate executive summary
      reportData.executiveSummary = this.generateExecutiveSummary(reportData);

      // Add actionable recommendations
      reportData.recommendations = this.generateActionableRecommendations(reportData);

      return {
        success: true,
        report: reportData,
      };

    } catch (error) {
      console.error('Report generation failed:', error);
      return {
        success: false,
        error: `Failed to generate report: ${error.message}`,
      };
    }
  }

  private calculateRiskLevel(score: number): string {
    if (score >= 80) return 'Low';
    if (score >= 60) return 'Medium';
    if (score >= 40) return 'High';
    return 'Critical';
  }

  private summarizeClaimImprovements(claimRecommendations: any): any {
    if (!claimRecommendations?.rewrittenClaims) {
      return null;
    }

    const improvements = claimRecommendations.rewrittenClaims.reduce((acc: any, claim: any) => {
      claim.improvements?.forEach((improvement: string) => {
        const category = this.categorizeImprovement(improvement);
        acc[category] = (acc[category] || 0) + 1;
      });
      return acc;
    }, {});

    return {
      totalClaims: claimRecommendations.rewrittenClaims.length,
      improvementCategories: improvements,
      overallImprovements: claimRecommendations.overallImprovements || [],
    };
  }

  private categorizeImprovement(improvement: string): string {
    const categories = {
      'specificity': ['specific', 'detail', 'precise', 'exact'],
      'technical': ['technical', 'method', 'system', 'apparatus'],
      'novelty': ['novel', 'unique', 'new', 'distinct'],
      'clarity': ['clear', 'clarify', 'explicit', 'unambiguous'],
    };

    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => improvement.toLowerCase().includes(keyword))) {
        return category;
      }
    }

    return 'general';
  }

  private generateExecutiveSummary(reportData: any): any {
    const patent = reportData.patent;
    const analysis = reportData.analysis;

    return {
      patentTitle: patent.title,
      overallAssessment: analysis.summary?.overallScore 
        ? `${analysis.summary.overallScore}/100 (${analysis.summary.riskLevel} Risk)`
        : 'Assessment pending',
      
      keyFindings: [
        ...(analysis.summary?.keyStrengths?.map((s: string) => `Strength: ${s}`) || []),
        ...(analysis.summary?.keyWeaknesses?.map((w: string) => `Weakness: ${w}`) || []),
      ].slice(0, 5),

      priorArtRisk: reportData.priorArt?.length > 0 
        ? this.assessPriorArtRisk(reportData.analysis.priorArtSummary)
        : 'No prior art analyzed',

      recommendationSummary: analysis.summary?.primaryRecommendations?.[0] || 'No recommendations available',

      nextSteps: this.generateNextSteps(reportData),
    };
  }

  private assessPriorArtRisk(priorArtSummary: any): string {
    if (!priorArtSummary) return 'Unknown';

    const { highRiskMatches, mediumRiskMatches, avgSimilarityScore } = priorArtSummary;

    if (highRiskMatches > 0) {
      return `High Risk: ${highRiskMatches} high-similarity patent(s) found`;
    } else if (mediumRiskMatches > 2) {
      return `Medium Risk: ${mediumRiskMatches} moderately similar patents found`;
    } else if (avgSimilarityScore > 30) {
      return `Low-Medium Risk: Average similarity ${avgSimilarityScore.toFixed(1)}%`;
    } else {
      return 'Low Risk: No significant prior art conflicts identified';
    }
  }

  private generateNextSteps(reportData: any): string[] {
    const steps: string[] = [];
    const analysis = reportData.analysis;

    // Based on patentability score
    if (analysis.summary?.overallScore < 60) {
      steps.push('Review and strengthen patent claims before filing');
      steps.push('Consider additional technical details to improve novelty');
    }

    // Based on prior art
    if (reportData.analysis.priorArtSummary?.highRiskMatches > 0) {
      steps.push('Conduct detailed analysis of conflicting prior art');
      steps.push('Revise claims to differentiate from existing patents');
    }

    // Based on claim analysis
    if (reportData.claimAnalysis?.recommendations?.rewrittenClaims?.length > 0) {
      steps.push('Review suggested claim improvements');
      steps.push('Consider implementing recommended technical specifications');
    }

    // Default steps
    if (steps.length === 0) {
      steps.push('Proceed with patent application preparation');
      steps.push('Consider professional patent attorney review');
    }

    return steps.slice(0, 5);
  }

  private generateActionableRecommendations(reportData: any): Array<{
    category: string;
    priority: 'High' | 'Medium' | 'Low';
    action: string;
    description: string;
    estimatedImpact: string;
  }> {
    const recommendations: any[] = [];
    const analysis = reportData.analysis;

    // High priority recommendations based on scores
    if (analysis.patentabilityAssessment?.scores?.novelty < 60) {
      recommendations.push({
        category: 'Novelty Enhancement',
        priority: 'High',
        action: 'Strengthen novel aspects',
        description: 'Focus on unique technical features that differentiate your invention from prior art',
        estimatedImpact: 'Significantly improves patentability',
      });
    }

    if (reportData.analysis.priorArtSummary?.highRiskMatches > 0) {
      recommendations.push({
        category: 'Prior Art Mitigation',
        priority: 'High',
        action: 'Address conflicting patents',
        description: 'Revise claims to avoid overlap with high-similarity prior art',
        estimatedImpact: 'Reduces rejection risk',
      });
    }

    // Medium priority recommendations
    if (reportData.claimAnalysis?.recommendations?.rewrittenClaims?.length > 0) {
      recommendations.push({
        category: 'Claim Optimization',
        priority: 'Medium',
        action: 'Implement claim improvements',
        description: 'Apply AI-suggested enhancements to improve claim strength',
        estimatedImpact: 'Improves overall patent quality',
      });
    }

    // Low priority general recommendations
    recommendations.push({
      category: 'Documentation',
      priority: 'Low',
      action: 'Gather supporting evidence',
      description: 'Collect additional technical documentation and test results',
      estimatedImpact: 'Strengthens patent application',
    });

    return recommendations.slice(0, 6);
  }

  async generateComparisonReport(
    patentIds: string[],
    userId: string,
  ): Promise<any> {
    try {
      const patents = [];
      
      for (const patentId of patentIds) {
        const patent = await this.patentsRepository.findPatentById(patentId);
        if (patent && patent.userId === userId) {
          patents.push(patent);
        }
      }

      if (patents.length < 2) {
        return {
          success: false,
          error: 'At least 2 patents required for comparison',
        };
      }

      // Perform pairwise comparisons
      const comparisons = [];
      for (let i = 0; i < patents.length; i++) {
        for (let j = i + 1; j < patents.length; j++) {
          const comparison = await this.aiService.compareClaims(
            patents[i].claims || [],
            patents[j].claims || [],
          );
          
          comparisons.push({
            patent1: { id: patents[i].id, title: patents[i].title },
            patent2: { id: patents[j].id, title: patents[j].title },
            comparison,
          });
        }
      }

      return {
        success: true,
        report: {
          patents: patents.map(p => ({
            id: p.id,
            title: p.title,
            claimCount: p.claims?.length || 0,
          })),
          comparisons,
          summary: this.generateComparisonSummary(comparisons),
          generatedAt: new Date(),
        },
      };

    } catch (error) {
      return {
        success: false,
        error: `Comparison report generation failed: ${error.message}`,
      };
    }
  }

  private generateComparisonSummary(comparisons: any[]): any {
    const scores = comparisons.map(c => c.comparison.similarityScore);
    const avgSimilarity = scores.reduce((a, b) => a + b, 0) / scores.length;
    
    return {
      totalComparisons: comparisons.length,
      averageSimilarity: Math.round(avgSimilarity),
      highSimilarityPairs: comparisons.filter(c => c.comparison.similarityScore > 70).length,
      riskAssessment: avgSimilarity > 70 ? 'High overlap detected' : 
                     avgSimilarity > 40 ? 'Moderate overlap' : 'Low overlap',
    };
  }
}