import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Project } from '../project/project.entity';

@Entity()
export class OperationHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  entityType: string; // project, contract, ticket

  @Column()
  entityId: number;

  @Column()
  operationType: string; // create, update, delete, approve, reject, submit, assign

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

  // 与项目的关联（可选）
  @ManyToOne(() => Project, { nullable: true })
  @JoinColumn({ name: 'projectId' })
  project?: Project;
}