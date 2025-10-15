import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Contract } from './contract.entity';

@Entity()
export class OperationHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  entityType: string; // contract, project, ticket

  @Column()
  entityId: number;

  @Column()
  operationType: string; // create, update, delete, approve, reject, submit, sign

  @Column()
  operatedById: number;

  @Column({ nullable: true })
  operatedByName: string;

  @Column('text', { nullable: true })
  operationDetails: string; // 修改详情，如字段变更信息

  @Column({ nullable: true })
  blockchainTransactionHash: string; // 区块链交易哈希值

  @CreateDateColumn()
  createdAt: Date;

  // 与合同的关联（可选）
  @ManyToOne(() => Contract, { nullable: true })
  @JoinColumn({ name: 'contractId' })
  contract?: Contract;
}