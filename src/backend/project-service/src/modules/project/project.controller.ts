import { Controller, Post, Get, Put, Delete, Body, Param, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ProjectService } from './project.service';
import { Project } from './project.entity';
import { OperationHistory } from '../common/operation-history.entity';

interface CreateProjectDto {
  name: string;
  description: string;
  status: string;
  startDate: Date;
  endDate: Date;
  managerId: number;
  clientId: number;
  budget: number;
}

interface UpdateProjectDto {
  name?: string;
  description?: string;
  status?: string;
  startDate?: Date;
  endDate?: Date;
  managerId?: number;
  clientId?: number;
  budget?: number;
}

interface MongoProject {
  _id?: string;
  name: string;
  description: string;
  status: string;
  startDate: Date;
  endDate: Date;
  managerId: number;
  clientId: number;
  budget: number;
  tasks?: Array<any>;
  teamMembers?: Array<number>;
  documents?: Array<any>;
  createdAt?: Date;
  updatedAt?: Date;
}

@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  // 创建项目 - MySQL
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createProject(@Body() createProjectDto: CreateProjectDto): Promise<Project> {
    return this.projectService.createProject(createProjectDto);
  }

  // 获取所有项目 - MySQL
  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllProjects(): Promise<Project[]> {
    return this.projectService.getAllProjects();
  }

  // 获取单个项目 - MySQL
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getProjectById(@Param('id') id: number): Promise<Project> {
    return this.projectService.getProjectById(id);
  }

  // 更新项目 - MySQL
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async updateProject(
    @Param('id') id: number,
    @Body() updateProjectDto: UpdateProjectDto
  ): Promise<Project> {
    return this.projectService.updateProject(id, updateProjectDto);
  }

  // 删除项目 - MySQL
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteProject(@Param('id') id: number): Promise<void> {
    return this.projectService.deleteProject(id);
  }

  // 创建项目详情 - MongoDB
  @Post('mongo')
  @HttpCode(HttpStatus.CREATED)
  async createProjectInMongoDB(@Body() projectData: Partial<MongoProject>): Promise<MongoProject> {
    return this.projectService.createProjectInMongoDB(projectData);
  }

  // 获取项目详情 - MongoDB
  @Get('mongo/:id')
  @HttpCode(HttpStatus.OK)
  async getProjectDetailsFromMongoDB(@Param('id') id: string): Promise<MongoProject> {
    return this.projectService.getProjectDetailsFromMongoDB(id);
  }

  // 添加团队成员
  @Post(':id/team-members')
  @HttpCode(HttpStatus.OK)
  async addTeamMemberToProject(
    @Param('id') projectId: string,
    @Body('memberId') memberId: number
  ): Promise<MongoProject> {
    return this.projectService.addTeamMemberToProject(projectId, memberId);
  }

  // 添加任务
  @Post(':id/tasks')
  @HttpCode(HttpStatus.OK)
  async addTaskToProject(
    @Param('id') projectId: string,
    @Body() task: any,
    @Query('userId') userId: number
  ): Promise<MongoProject> {
    return this.projectService.addTaskToProject(projectId, task, userId);
  }

  // 获取项目操作历史
  @Get(':id/operation-history')
  @HttpCode(HttpStatus.OK)
  async getProjectOperationHistory(
    @Param('id') projectId: number,
    @Query('limit') limit: number = 50
  ): Promise<OperationHistory[]> {
    return this.projectService.getProjectOperationHistory(projectId, limit);
  }

  // 获取特定实体的操作历史
  @Get('operation-history/entity')
  @HttpCode(HttpStatus.OK)
  async getOperationHistoryByEntity(
    @Query('entityType') entityType: string,
    @Query('entityId') entityId: number,
    @Query('limit') limit: number = 50
  ): Promise<OperationHistory[]> {
    return this.projectService.getOperationHistoryByEntity(entityType, entityId, limit);
  }
}