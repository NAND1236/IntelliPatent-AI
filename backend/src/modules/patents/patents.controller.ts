import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { PatentsService } from './patents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  UploadPatentDto,
  SearchPatentsDto,
  ComparePatentsDto,
  PatentAnalysisDto,
} from './dto/patent.dto';

@ApiTags('patents')
@Controller('patents')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PatentsController {
  constructor(private readonly patentsService: PatentsService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a patent file for analysis' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Patent file (PDF or TXT)',
        },
        title: {
          type: 'string',
          description: 'Patent title',
        },
        description: {
          type: 'string',
          description: 'Patent description',
        },
        inventors: {
          type: 'array',
          items: { type: 'string' },
          description: 'Patent inventors',
        },
        patentNumber: {
          type: 'string',
          description: 'Patent number',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit
    },
    fileFilter: (req, file, cb) => {
      if (file.mimetype === 'application/pdf' || 
          file.mimetype === 'text/plain' || 
          file.mimetype === 'text/txt') {
        cb(null, true);
      } else {
        cb(new Error('Only PDF and TXT files are allowed'), false);
      }
    },
  }))
  async uploadPatent(
    @Body() uploadData: UploadPatentDto,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    const userId = req.user.id;
    return await this.patentsService.uploadPatent(uploadData, userId, file);
  }

  @Get(':id/results')
  @ApiOperation({ summary: 'Get patent analysis results by ID' })
  async getPatentResults(@Param('id') patentId: string, @Request() req: any) {
    const userId = req.user.id;
    return await this.patentsService.getPatentResults(patentId, userId);
  }

  @Post('search')
  @ApiOperation({ summary: 'Search for similar patents across multiple databases' })
  async searchPatents(
    @Body() searchParams: SearchPatentsDto,
    @Request() req: any,
  ) {
    const userId = req.user.id;
    return await this.patentsService.searchPatents(searchParams, userId);
  }

  @Post('compare')
  @ApiOperation({ summary: 'Compare patents for similarity and novelty analysis' })
  async comparePatents(
    @Body() compareParams: ComparePatentsDto,
    @Request() req: any,
  ) {
    const userId = req.user.id;
    return await this.patentsService.comparePatents(compareParams, userId);
  }

  @Post('analyze')
  @ApiOperation({ summary: 'Analyze patent text for novelty, similarity, or patentability' })
  async analyzePatent(
    @Body() analysisParams: PatentAnalysisDto,
    @Request() req: any,
  ) {
    const userId = req.user.id;
    return await this.patentsService.analyzePatent(analysisParams, userId);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get user patent and search history' })
  async getUserHistory(@Request() req: any) {
    const userId = req.user.id;
    return await this.patentsService.getUserHistory(userId);
  }

  // API endpoint to get search suggestions
  @Get('search/suggestions')
  @ApiOperation({ summary: 'Get search suggestions based on user history' })
  async getSearchSuggestions(
    @Query('q') query: string,
    @Request() req: any,
  ) {
    const userId = req.user.id;
    // This could be extended to provide intelligent suggestions
    // based on user's previous searches and patent uploads
    return {
      suggestions: [
        `${query} patent`,
        `${query} technology`,
        `${query} invention`,
        `${query} claims`,
      ].filter(suggestion => suggestion.length > query.length),
    };
  }

  // Advanced search with filters
  @Post('search/advanced')
  @ApiOperation({ summary: 'Advanced patent search with multiple filters' })
  async advancedSearch(
    @Body() searchParams: {
      query: string;
      inventors?: string[];
      cpcClasses?: string[];
      dateRange?: { start: string; end: string };
      sources?: string[];
      limit?: number;
    },
    @Request() req: any,
  ) {
    const userId = req.user.id;
    
    // Construct enhanced query with filters
    let enhancedQuery = searchParams.query;
    
    if (searchParams.inventors?.length) {
      enhancedQuery += ` inventor:(${searchParams.inventors.join(' OR ')})`;
    }
    
    if (searchParams.cpcClasses?.length) {
      enhancedQuery += ` cpc:(${searchParams.cpcClasses.join(' OR ')})`;
    }

    const searchDto: SearchPatentsDto = {
      query: enhancedQuery,
      limit: searchParams.limit || 20,
      source: searchParams.sources?.length === 1 ? searchParams.sources[0] : 'all',
    };

    return await this.patentsService.searchPatents(searchDto, userId);
  }

  // Bulk comparison endpoint
  @Post('compare/bulk')
  @ApiOperation({ summary: 'Compare a patent against multiple patents in bulk' })
  async bulkComparePatents(
    @Body() params: {
      sourcePatentId: string;
      searchQuery: string;
      limit?: number;
    },
    @Request() req: any,
  ) {
    const userId = req.user.id;

    // First search for similar patents
    const searchResults = await this.patentsService.searchPatents(
      {
        query: params.searchQuery,
        limit: params.limit || 10,
        source: 'all',
      },
      userId,
    );

    // Then compare against all found patents
    const compareParams: ComparePatentsDto = {
      patentId: params.sourcePatentId,
      comparePatentIds: searchResults.patents.map((p: any) => p.id),
    };

    return await this.patentsService.comparePatents(compareParams, userId);
  }
}