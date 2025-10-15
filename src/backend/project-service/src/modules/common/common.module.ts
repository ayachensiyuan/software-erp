import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OperationHistory } from './operation-history.entity';
import { OperationHistoryService } from './operation-history.service';
import { CryptoService } from './crypto.service';

@Module({
  imports: [TypeOrmModule.forFeature([OperationHistory])],
  providers: [OperationHistoryService, CryptoService],
  exports: [OperationHistoryService, CryptoService],
}) 
export class CommonModule {}