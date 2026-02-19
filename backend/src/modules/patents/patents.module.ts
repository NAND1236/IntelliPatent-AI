import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PatentsController } from './patents.controller';
import { PatentsService } from './patents.service';
import { PatentsRepository } from './patents.repository';
import { Patent, ComparisonResult, SearchHistory } from './entities/patent.entity';
import { StorageModule } from '../storage/storage.module';
import { AiGatewayModule } from '../ai-gateway/ai-gateway.module';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Patent, ComparisonResult, SearchHistory]),
    StorageModule,
    AiGatewayModule,
    CommonModule,
  ],
  controllers: [PatentsController],
  providers: [PatentsService, PatentsRepository],
  exports: [PatentsService, PatentsRepository],
})
export class PatentsModule {}