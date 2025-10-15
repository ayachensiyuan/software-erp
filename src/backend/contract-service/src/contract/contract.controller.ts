import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ContractService } from './contract.service';
import { Contract } from './contract.entity';
import { Controller, Post, Get, Put, Delete, Body, Query, Param } from '@nestjs/common';

@Controller('contracts')
export class ContractController {
  constructor(private readonly contractService: ContractService) {}

  /**
   * 创建新合同
   */
  @Post()
  async createContract(@Body() contractData: Partial<Contract>, @Query('userId') userId: number) {
    return this.contractService.createContract(contractData, userId);
  }

  /**
   * 获取合同列表
   */
  @Get()
  async getContracts(
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('clientId') clientId?: number,
    @Query('createdById') createdById?: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const filter: any = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (clientId) filter.clientId = +clientId;
    if (createdById) filter.createdById = +createdById;
    if (startDate) filter.startDate = new Date(startDate);
    if (endDate) filter.endDate = new Date(endDate);
    
    return this.contractService.getContracts(filter);
  }

  /**
   * 获取合同详情
   */
  @Get(':id')
  async getContractById(@Param('id') id: number) {
    return this.contractService.getContractById(id);
  }

  /**
   * 更新合同信息
   */
  @Put(':id')
  async updateContract(
    @Param('id') id: number,
    @Body() updateData: Partial<Contract>,
    @Query('userId') userId: number
  ) {
    return this.contractService.updateContract(id, updateData, userId);
  }

  /**
   * 提交合同审批
   */
  @Put(':id/submit-for-approval')
  async submitContractForApproval(@Param('id') id: number, @Query('userId') userId: number) {
    return this.contractService.submitContractForApproval(id, userId);
  }

  /**
   * 审批合同
   */
  @Put(':id/approve')
  async approveContract(@Param('id') id: number, @Query('userId') userId: number) {
    return this.contractService.approveContract(id, userId);
  }

  /**
   * 拒绝合同
   */
  @Put(':id/reject')
  async rejectContract(
    @Param('id') id: number,
    @Query('userId') userId: number,
    @Query('reason') reason: string
  ) {
    return this.contractService.rejectContract(id, userId, reason);
  }

  /**
   * 签署合同
   */
  @Put(':id/sign')
  async signContract(@Param('id') id: number, @Query('userId') userId: number) {
    return this.contractService.signContract(id, userId);
  }

  /**
   * 获取合同操作历史
   */
  @Get(':id/history')
  async getContractHistory(@Param('id') id: number) {
    return this.contractService.getContractHistory(id);
  }
}