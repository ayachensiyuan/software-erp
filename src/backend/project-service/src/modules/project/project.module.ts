import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MongooseModule } from '@nestjs/mongoose';
import { Project } from './project.entity';
import { ProjectSchema } from './project.schema';
import { ProjectRepository } from './project.repository';
import { ProjectService } from './project.service';
import { ProjectController } from './project.controller';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [
    CommonModule,
    // MySQL实体配置
    TypeOrmModule.forFeature([Project]),
    
    // MongoDB模型配置
    MongooseModule.forFeature([{ name: 'Project', schema: ProjectSchema }]),
  ],
  controllers: [ProjectController],
  providers: [ProjectService, ProjectRepository],
  exports: [ProjectService],
}) 
export class ProjectModule {}