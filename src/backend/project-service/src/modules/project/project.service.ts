import { Injectable, Logger, HttpException, HttpStatus, NotFoundException } from '@nestjs/common';
import { ProjectRepository } from './project.repository';
import { Project } from './project.entity';
import { OperationHistoryService } from '../common/operation-history.service';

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

@Injectable()
export class ProjectService {
  private readonly logger = new Logger(ProjectService.name);

  constructor(
    private readonly projectRepository: ProjectRepository,
    private operationHistoryService: OperationHistoryService
  ) {}

  // 使用MySQL创建项目
  async createProject(createProjectDto: CreateProjectDto): Promise<Project> {
    try {
      const project = await this.projectRepository.createInMySQL(createProjectDto);
      
      // 创建项目后清除相关缓存
      await this.projectRepository.clearProjectCache();
      
      // 记录操作历史
      await this.operationHistoryService.createOperationHistory(
        'project',
        project.id,
        'CREATE',
        createProjectDto.managerId || 1,
        `创建项目: ${project.name}`,
        project.id
      );
      
      return project;
    } catch (error) {
      this.logger.error('创建项目失败:', error);
      throw new HttpException('创建项目失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 使用MySQL获取所有项目
  async getAllProjects(): Promise<Project[]> {
    // 先尝试从缓存获取
    const cachedProjects = await this.projectRepository.getCache('project:all');
    if (cachedProjects) {
      return cachedProjects;
    }
    
    // 缓存未命中，从数据库获取
    const projects = await this.projectRepository.findAllFromMySQL();
    
    // 存入缓存
    await this.projectRepository.setCache('project:all', projects);
    
    return projects;
  }

  // 使用MySQL获取单个项目
  async getProjectById(id: number): Promise<Project> {
    // 先尝试从缓存获取
    const cacheKey = `project:${id}`;
    const cachedProject = await this.projectRepository.getCache(cacheKey);
    if (cachedProject) {
      return cachedProject;
    }
    
    // 缓存未命中，从数据库获取
    const project = await this.projectRepository.findOneFromMySQL(id);
    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }
    
    // 存入缓存
    await this.projectRepository.setCache(cacheKey, project);
    
    return project;
  }

  // 使用MySQL更新项目
  async updateProject(id: number, updateProjectDto: UpdateProjectDto): Promise<Project> {
    try {
      // 查找原始项目数据
      const originalProject = await this.projectRepository.findOneFromMySQL(id);
      if (!originalProject) {
        throw new NotFoundException(`Project with ID ${id} not found`);
      }
      
      const project = await this.projectRepository.updateInMySQL(id, updateProjectDto);
      if (!project) {
        throw new NotFoundException(`Project with ID ${id} not found`);
      }
      
      // 更新后清除相关缓存
      await this.projectRepository.deleteCache(`project:${id}`);
      await this.projectRepository.deleteCache('project:all');
      
      // 构建操作详情
      const changes = [];
      for (const [key, value] of Object.entries(updateProjectDto)) {
        if (value !== originalProject[key]) {
          changes.push(`${key}: ${originalProject[key]} -> ${value}`);
        }
      }
      
      // 记录操作历史
      await this.operationHistoryService.createOperationHistory(
        'project',
        id,
        'UPDATE',
        updateProjectDto.managerId || 1,
        `更新项目属性: ${changes.join(', ')}`,
        id
      );
      
      return project;
    } catch (error) {
      this.logger.error('更新项目失败:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('更新项目失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 使用MySQL删除项目
  async deleteProject(id: number): Promise<void> {
    try {
      const project = await this.projectRepository.findOneFromMySQL(id);
      if (!project) {
        throw new NotFoundException(`Project with ID ${id} not found`);
      }
      
      // 记录操作历史
      await this.operationHistoryService.createOperationHistory(
        'project',
        id,
        'DELETE',
        1, // 默认为管理员ID
        `删除项目: ${project.name}`,
        id
      );
      
      await this.projectRepository.deleteFromMySQL(id);
      
      // 删除后清除相关缓存
      await this.projectRepository.deleteCache(`project:${id}`);
      await this.projectRepository.deleteCache('project:all');
    } catch (error) {
      this.logger.error('删除项目失败:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('删除项目失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 使用MongoDB创建项目（用于存储更复杂的项目数据）
  async createProjectInMongoDB(projectData: Partial<MongoProject>): Promise<MongoProject> {
    const project = await this.projectRepository.createInMongoDB(projectData);
    return project;
  }

  // 使用MongoDB获取项目详情
  async getProjectDetailsFromMongoDB(id: string): Promise<MongoProject> {
    const project = await this.projectRepository.findOneFromMongoDB(id);
    if (!project) {
      throw new NotFoundException(`Project details with ID ${id} not found`);
    }
    return project;
  }

  // 添加团队成员到项目
  async addTeamMemberToProject(projectId: string, memberId: number): Promise<MongoProject> {
    try {
      const project = await this.projectRepository.findOneFromMongoDB(projectId);
      if (!project) {
        throw new NotFoundException(`Project with ID ${projectId} not found`);
      }
      
      // 确保teamMembers数组存在
      if (!project.teamMembers) {
        project.teamMembers = [];
      }
      
      // 避免重复添加
      if (!project.teamMembers.includes(memberId)) {
        project.teamMembers.push(memberId);
      }
      
      const updatedProject = await this.projectRepository.updateInMongoDB(projectId, project);
      
      // 记录操作历史
      await this.operationHistoryService.createOperationHistory(
        'project_details',
        parseInt(projectId),
        'ADD_TEAM_MEMBER',
        1, // 默认为管理员ID
        `向项目添加团队成员: ID=${memberId}`,
        parseInt(projectId)
      );
      
      return updatedProject;
    } catch (error) {
      this.logger.error('添加团队成员失败:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('添加团队成员失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 添加任务到项目
  async addTaskToProject(projectId: string, task: any, userId: number = 1): Promise<MongoProject> {
    try {
      const project = await this.projectRepository.findOneFromMongoDB(projectId);
      if (!project) {
        throw new NotFoundException(`Project with ID ${projectId} not found`);
      }
      
      // 确保tasks数组存在
      if (!project.tasks) {
        project.tasks = [];
      }
      
      project.tasks.push(task);
      
      const updatedProject = await this.projectRepository.updateInMongoDB(projectId, project);
      
      // 记录操作历史
      await this.operationHistoryService.createOperationHistory(
        'project_details',
        parseInt(projectId),
        'ADD_TASK',
        userId,
        `向项目添加任务: ${task.name || '未命名任务'}`,
        parseInt(projectId)
      );
      
      return updatedProject;
    } catch (error) {
      this.logger.error('添加任务失败:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('添加任务失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 获取项目操作历史
  async getProjectOperationHistory(projectId: number, limit: number = 50): Promise<any[]> {
    try {
      return await this.operationHistoryService.getOperationHistoryByProjectId(projectId, limit);
    } catch (error) {
      this.logger.error('获取项目操作历史失败:', error);
      throw new HttpException('获取项目操作历史失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 根据实体类型和ID获取操作历史
  async getOperationHistoryByEntity(entityType: string, entityId: number, limit: number = 50): Promise<any[]> {
    try {
      return await this.operationHistoryService.getOperationHistoryByEntity(entityType, entityId, limit);
    } catch (error) {
      this.logger.error('获取操作历史失败:', error);
      throw new HttpException('获取操作历史失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}