import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract } from './contract.entity';
import { OperationHistoryService } from './operation-history.service';
import { Injectable, Logger } from '@nestjs/common';
import { CodeGeneratorService } from './code-generator.service';

@Injectable()
export class ContractService {
  private readonly logger = new Logger(ContractService.name);

  constructor(
    @InjectRepository(Contract)
    private contractRepository: Repository<Contract>,
    private operationHistoryService: OperationHistoryService,
    private codeGeneratorService: CodeGeneratorService
  ) { }

  /**
   * 创建新合同
   */
  async createContract(contractData: Partial<Contract>, userId: number): Promise<Contract> {
    try {
      // 创建合同
      const contract = this.contractRepository.create(contractData);
      contract.status = ContractStatus.DRAFT; // 新建合同默认为草稿状态
      contract.createdById = userId;

      // 生成合同编号
      contract.contractNumber = await this.codeGeneratorService.generateEntityCode('CON');

      const savedContract = await this.contractRepository.save(contract);

      // 记录操作历史
      await this.operationHistoryService.createOperationHistory(
        'contract',
        savedContract.id,
        'create',
        userId,
        `创建合同: ${savedContract.title}`,
        savedContract.id
      );

      this.logger.log(`用户${userId}创建了合同: ${savedContract.id}`);
      return savedContract;
    } catch (error) {
      this.logger.error('创建合同失败:', error);
      throw error;
    }
  }

  /**
   * 获取合同列表
   */
  async getContracts(filter: {
    status?: string;
    type?: string;
    clientId?: number;
    createdById?: number;
    startDate?: Date;
    endDate?: Date
  } = {}): Promise<Contract[]> {
    try {
      const query = this.contractRepository.createQueryBuilder('contract');

      // 添加过滤条件
      if (filter.status) query.where('contract.status = :status', { status: filter.status });
      if (filter.type) query.andWhere('contract.type = :type', { type: filter.type });
      if (filter.clientId) query.andWhere('contract.clientId = :clientId', { clientId: filter.clientId });
      if (filter.createdById) query.andWhere('contract.createdById = :createdById', { createdById: filter.createdById });
      if (filter.startDate) query.andWhere('contract.startDate >= :startDate', { startDate: filter.startDate });
      if (filter.endDate) query.andWhere('contract.endDate <= :endDate', { endDate: filter.endDate });

      query.orderBy('contract.createdAt', 'DESC');

      return await query.getMany();
    } catch (error) {
      this.logger.error('获取合同列表失败:', error);
      throw error;
    }
  }

  /**
   * 根据ID获取合同详情
   */
  async getContractById(id: number): Promise<Contract> {
    try {
      const contract = await this.contractRepository.findOne({ where: { id } });
      if (!contract) {
        throw new Error(`找不到ID为${id}的合同`);
      }
      return contract;
    } catch (error) {
      this.logger.error('获取合同详情失败:', error);
      throw error;
    }
  }

  /**
   * 更新合同信息
   */
  async updateContract(id: number, updateData: Partial<Contract>, userId: number): Promise<Contract> {
    try {
      const contract = await this.getContractById(id);

      // 保存更新前的状态用于记录操作历史
      const oldStatus = contract.status;

      // 更新合同信息
      const updatedContract = await this.contractRepository.save({
        ...contract,
        ...updateData
      });

      // 生成操作详情
      const operationDetails = `更新合同信息: ${JSON.stringify(updateData)}`;

      // 记录操作历史，合同修改需要记录到区块链
      await this.operationHistoryService.createOperationHistory(
        'contract',
        id,
        'update',
        userId,
        operationDetails,
        id,
        true // 记录到区块链
      );

      this.logger.log(`用户${userId}更新了合同: ${id}`);
      return updatedContract;
    } catch (error) {
      this.logger.error('更新合同失败:', error);
      throw error;
    }
  }

  /**
   * 提交合同审批
   */
  async submitContractForApproval(id: number, userId: number): Promise<Contract> {
    try {
      const contract = await this.getContractById(id);

      // 检查合同状态是否允许提交审批
      if (contract.status !== ContractStatus.DRAFT) {
        throw new Error(`合同状态为${contract.status}，无法提交审批`);
      }

      // 更新合同状态为待审批
      contract.status = ContractStatus.IN_REVIEW;
      const updatedContract = await this.contractRepository.save(contract);

      // 记录操作历史
      await this.operationHistoryService.createOperationHistory(
        'contract',
        id,
        'submit_for_approval',
        userId,
        '提交合同审批',
        id
      );

      this.logger.log(`用户${userId}提交了合同${id}进行审批`);
      return updatedContract;
    } catch (error) {
      this.logger.error('提交合同审批失败:', error);
      throw error;
    }
  }

  /**
   * 审批合同
   */
  async approveContract(id: number, userId: number): Promise<Contract> {
    try {
      const contract = await this.getContractById(id);

      // 检查合同状态是否允许审批
      if (contract.status !== ContractStatus.IN_REVIEW) {
        throw new Error(`合同状态为${contract.status}，无法进行审批`);
      }

      // 更新合同状态为已批准
      contract.status = ContractStatus.ACTIVE;
      contract.approvedById = userId;
      contract.approvedAt = new Date();
      const updatedContract = await this.contractRepository.save(contract);

      // 记录操作历史
      await this.operationHistoryService.createOperationHistory(
        'contract',
        id,
        'approve',
        userId,
        '审批通过合同',
        id
      );

      this.logger.log(`用户${userId}审批通过了合同${id}`);
      return updatedContract;
    } catch (error) {
      this.logger.error('审批合同失败:', error);
      throw error;
    }
  }

  /**
   * 拒绝合同
   */
  async rejectContract(id: number, userId: number, reason: string): Promise<Contract> {
    try {
      const contract = await this.getContractById(id);

      // 检查合同状态是否允许拒绝
      if (contract.status !== ContractStatus.IN_REVIEW) {
        throw new Error(`合同状态为${contract.status}，无法拒绝`);
      }

      // 更新合同状态为已拒绝
      contract.status = ContractStatus.TERMINATED;
      const updatedContract = await this.contractRepository.save(contract);

      // 记录操作历史
      await this.operationHistoryService.createOperationHistory(
        'contract',
        id,
        'reject',
        userId,
        `拒绝合同: ${reason}`,
        id
      );

      this.logger.log(`用户${userId}拒绝了合同${id}`);
      return updatedContract;
    } catch (error) {
      this.logger.error('拒绝合同失败:', error);
      throw error;
    }
  }

  /**
   * 签署合同
   */
  async signContract(id: number, userId: number): Promise<Contract> {
    try {
      const contract = await this.getContractById(id);

      // 检查合同状态是否允许签署
      if (contract.status !== ContractStatus.ACTIVE) {
        throw new Error(`合同状态为${contract.status}，无法签署`);
      }

      // 更新合同状态为已签署
      contract.status = ContractStatus.SIGNED;
      const updatedContract = await this.contractRepository.save(contract);

      // 记录操作历史，合同签署需要记录到区块链
      await this.operationHistoryService.createOperationHistory(
        'contract',
        id,
        'sign',
        userId,
        '签署合同',
        id,
        true // 记录到区块链
      );

      this.logger.log(`用户${userId}签署了合同${id}`);
      return updatedContract;
    } catch (error) {
      this.logger.error('签署合同失败:', error);
      throw error;
    }
  }

  /**
   * 获取合同的操作历史
   */
  async getContractHistory(id: number): Promise<any[]> {
    try {
      // 首先验证合同是否存在
      await this.getContractById(id);

      // 获取操作历史
      const history = await this.operationHistoryService.getOperationHistoryByEntity('contract', id);

      return history;
    } catch (error) {
      this.logger.error('获取合同操作历史失败:', error);
      throw error;
    }
  }

  /**
   * 归档合同
   */
  async archiveContract(id: number, userId: number): Promise<Contract> {
    try {
      const contract = await this.getContractById(id);

      // 检查合同状态是否允许归档
      if (contract.status !== ContractStatus.ACTIVE && 
          contract.status !== ContractStatus.TERMINATED && 
          contract.status !== ContractStatus.SIGNED) {
        throw new Error(`合同状态为${contract.status}，无法归档`);
      }

      // 更新合同状态为已归档
      contract.status = ContractStatus.ARCHIVED;
      contract.archivedById = userId;
      contract.archivedAt = new Date();
      const updatedContract = await this.contractRepository.save(contract);

      // 记录操作历史
      await this.operationHistoryService.createOperationHistory(
        'contract',
        id,
        'archive',
        userId,
        '归档合同',
        id
      );

      this.logger.log(`用户${userId}归档了合同${id}`);
      return updatedContract;
    } catch (error) {
      this.logger.error('归档合同失败:', error);
      throw error;
    }
  }
}