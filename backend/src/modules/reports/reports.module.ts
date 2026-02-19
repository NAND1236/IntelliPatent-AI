import { Module } from '@nestjs/common';
import { ReportService } from './report.service';
import { PatentsModule } from '../patents/patents.module';
import { AiGatewayModule } from '../ai-gateway/ai-gateway.module';

@Module({
  imports: [PatentsModule, AiGatewayModule],
  providers: [ReportService],
  exports: [ReportService],
})
export class ReportsModule {}