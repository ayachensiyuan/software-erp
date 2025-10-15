import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContractController } from './contract.controller';
import { ContractService } from './contract.service';
import { Contract } from './contract.entity';
import { OperationHistory } from './operation-history.entity';
import { OperationHistoryService } from './operation-history.service';
import { Web3Service } from './web3.service';
import { CodeGeneratorService } from './code-generator.service';

@Module({
  imports: [TypeOrmModule.forFeature([Contract, OperationHistory])],
  controllers: [ContractController],
  providers: [ContractService, OperationHistoryService, Web3Service, CodeGeneratorService],
  exports: [ContractService, OperationHistoryService, Web3Service, CodeGeneratorService],
}) 
export class ContractModule {}
