import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OperationHistory } from './operation-history.entity';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class OperationHistoryService {
  private readonly logger = new Logger(OperationHistoryService.name);

  constructor(
    @InjectRepository(OperationHistory)
    private operationHistoryRepository: Repository<OperationHistory>,
    private configService: ConfigService
  ) {}

  /**
   * 创建操作历史记录
   * @param entityType 实体类型（project, contract, ticket）
   * @param entityId 实体ID
   * @param operationType 操作类型
   * @param operatedById 操作人ID
   * @param operationDetails 操作详情
   * @param projectId 可选的项目ID（如果与项目直接相关）
   */
  async createOperationHistory(
    entityType: string,
    entityId: number,
    operationType: string,
    operatedById: number,
    operationDetails: string,
    projectId?: number
  ): Promise<OperationHistory> {
    try {
      // 创建操作历史记录
      const operationHistory = this.operationHistoryRepository.create({
        entityType,
        entityId,
        operationType,
        operatedById,
        operationDetails,
        project: projectId ? { id: projectId } as any : undefined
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
   * 根据项目ID查询操作历史
   */
  async getOperationHistoryByProjectId(projectId: number, limit: number = 50): Promise<OperationHistory[]> {
    try {
      return await this.operationHistoryRepository.find({
        where: { project: { id: projectId } },
        order: { createdAt: 'DESC' },
        take: limit
      });
    } catch (error) {
      this.logger.error('根据项目ID查询操作历史记录时出错:', error);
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
   * 批量创建操作历史记录（用于大批量数据处理）
   */
  async bulkCreateOperationHistory(
    historyRecords: Array<{
      entityType: string;
      entityId: number;
      operationType: string;
      operatedById: number;
      operationDetails: string;
      projectId?: number;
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