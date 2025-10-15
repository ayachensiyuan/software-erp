import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column()
  status: string; // e.g., 'planning', 'in_progress', 'completed', 'on_hold'

  @Column()
  startDate: Date;

  @Column()
  endDate: Date;

  @Column()
  managerId: number;

  @Column()
  clientId: number;

  @Column('decimal', { precision: 10, scale: 2 })
  budget: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}