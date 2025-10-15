import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Contract {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  contractNumber: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column()
  status: string; // 使用ContractStatus枚举值: DRAFT, IN_REVIEW, ACTIVE, TERMINATED, ARCHIVED, SIGNED

  @Column()
  type: string; // 服务合同, 许可协议, 采购合同, 其他

  @Column('decimal', { precision: 15, scale: 2 })
  value: number;

  @Column()
  currency: string;

  @Column()
  startDate: Date;

  @Column()
  endDate: Date;

  @Column()
  clientId: number;

  @Column()
  createdById: number;

  @Column({ nullable: true })
  approvedById: number;

  @Column({ nullable: true })
  approvedAt: Date;

  @Column({ nullable: true })
  archivedById: number;

  @Column({ nullable: true })
  archivedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}