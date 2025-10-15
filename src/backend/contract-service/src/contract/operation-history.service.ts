import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OperationHistory } from './operation-history.entity';
import { Web3Service } from './web3.service';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class OperationHistoryService {
  private readonly logger = new Logger(OperationHistoryService.name);

  constructor(
    @InjectRepository(OperationHistory)
    private operationHistoryRepository: Repository<OperationHistory>,
    private web3Service: Web3Service
  ) {}

  /**
   * 创建操作历史记录
   * @param entityType 实体类型（contract, project, ticket）
   * @param entityId 实体ID
   * @param operationType 操作类型
   * @param operatedById 操作人ID
   * @param operationDetails 操作详情
   * @param contractId 可选的合同ID（如果与合同直接相关）
   * @param recordToBlockchain 是否记录到区块链
   */
  async createOperationHistory(
    entityType: string,
    entityId: number,
    operationType: string,
    operatedById: number,
    operationDetails: string,
    contractId?: number,
    recordToBlockchain: boolean = false
  ): Promise<OperationHistory> {
    try {
      let blockchainTransactionHash: string | null = null;
      
      // 如果需要记录到区块链，并且是合同相关操作，则调用Web3服务
      if (recordToBlockchain && (entityType === 'contract' || contractId)) {
        try {
          const targetContractId = contractId || (entityType === 'contract' ? entityId : null);
          if (targetContractId) {
            blockchainTransactionHash = await this.web3Service.recordContractOperation(
              targetContractId,
              operationType,
              operationDetails,
              operatedById
            );
          }
        } catch (error) {
          this.logger.error('记录到区块链时出错，但继续保存数据库记录:', error);
        }
      }

      // 创建操作历史记录
      const operationHistory = this.operationHistoryRepository.create({
        entityType,
        entityId,
        operationType,
        operatedById,
        operationDetails,
        blockchainTransactionHash,
        contract: contractId ? { id: contractId } as any : undefined
      });

      // 保存到数据库
      const savedHistory = await this.operationHistoryRepository.save(operationHistory);
      this.logger.log(`创建了${entityType}的操作历史记录: ${savedHistory.id}`);
      
      return savedHistory;
    } catch (error) {
      this.logger.error('创建操作历史记录时出错:', error);
      throw error;
    }
  }

  /**
   * 根据实体类型和ID查询操作历史
   */
  async getOperationHistoryByEntity(entityType: string, entityId: number, limit: number = 50): Promise<OperationHistory[]> {
    try {
      return await this.operationHistoryRepository.find({
        where: { entityType, entityId },
        order: { createdAt: 'DESC' },
        take: limit
      });
    } catch (error) {
      this.logger.error('查询操作历史记录时出错:', error);
      throw error;
    }
  }

  /**
   * 根据合同ID查询操作历史
   */
  async getOperationHistoryByContractId(contractId: number, limit: number = 50): Promise<OperationHistory[]> {
    try {
      return await this.operationHistoryRepository.find({
        where: { contract: { id: contractId } },
        order: { createdAt: 'DESC' },
        take: limit
      });
    } catch (error) {
      this.logger.error('根据合同ID查询操作历史记录时出错:', error);
      throw error;
    }
  }

  /**
   * 根据操作ID获取操作历史详情
   */
  async getOperationHistoryById(id: number): Promise<OperationHistory> {
    try {
      const history = await this.operationHistoryRepository.findOne({ where: { id } });
      if (!history) {
        throw new Error(`找不到ID为${id}的操作历史记录`);
      }
      return history;
    } catch (error) {
      this.logger.error('获取操作历史详情时出错:', error);
      throw error;
    }
  }

  /**
   * 根据区块链交易哈希查询操作历史
   */
  async getOperationHistoryByTransactionHash(transactionHash: string): Promise<OperationHistory | null> {
    try {
      return await this.operationHistoryRepository.findOne({
        where: { blockchainTransactionHash: transactionHash }
      });
    } catch (error) {
      this.logger.error('根据区块链交易哈希查询操作历史时出错:', error);
      throw error;
    }
  }

  /**
   * 批量创建操作历史记录（用于大批量数据处理）
   */
  async bulkCreateOperationHistory(
    historyRecords: Array<{
      entityType: string;
      entityId: number;
      operationType: string;
      operatedById: number;
      operationDetails: string;
      contractId?: number;
    }>
  ): Promise<OperationHistory[]> {
    try {
      const createdRecords = this.operationHistoryRepository.create(historyRecords);
      return await this.operationHistoryRepository.save(createdRecords);
    } catch (error) {
      this.logger.error('批量创建操作历史记录时出错:', error);
      throw error;
    }
  }
}