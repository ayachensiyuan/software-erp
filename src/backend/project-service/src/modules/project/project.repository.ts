import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectModel } from '@nestjs/mongoose';
import { Repository } from 'typeorm';
import { Model } from 'mongoose';
import { Project } from './project.entity';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

// MongoDB中的Project接口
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
export class ProjectRepository {
  private redisClient: Redis;

  constructor(
    @InjectRepository(Project) 
    private readonly mysqlRepository: Repository<Project>,
    
    @InjectModel('Project') 
    private readonly mongoRepository: Model<MongoProject>,
    
    private readonly configService: ConfigService,
  ) {
    // 初始化Redis客户端
    const host = this.configService.get('REDIS_HOST', 'localhost');
    const port = parseInt(this.configService.get('REDIS_PORT', '6379'), 10);
    this.redisClient = new Redis({ host, port });
  }

  // MySQL操作 - 获取所有项目
  async findAllFromMySQL(): Promise<Project[]> {
    return this.mysqlRepository.find();
  }

  // MySQL操作 - 根据ID获取项目
  async findOneFromMySQL(id: number): Promise<Project | null> {
    return this.mysqlRepository.findOneBy({ id });
  }

  // MySQL操作 - 创建项目
  async createInMySQL(project: Partial<Project>): Promise<Project> {
    const newProject = this.mysqlRepository.create(project);
    return this.mysqlRepository.save(newProject);
  }

  // MySQL操作 - 更新项目
  async updateInMySQL(id: number, project: Partial<Project>): Promise<Project | null> {
    await this.mysqlRepository.update(id, project);
    return this.mysqlRepository.findOneBy({ id });
  }

  // MySQL操作 - 删除项目
  async deleteFromMySQL(id: number): Promise<void> {
    await this.mysqlRepository.delete(id);
  }

  // MongoDB操作 - 获取所有项目
  async findAllFromMongoDB(): Promise<MongoProject[]> {
    return this.mongoRepository.find().exec();
  }

  // MongoDB操作 - 根据ID获取项目
  async findOneFromMongoDB(id: string): Promise<MongoProject | null> {
    return this.mongoRepository.findById(id).exec();
  }

  // MongoDB操作 - 创建项目
  async createInMongoDB(project: Partial<MongoProject>): Promise<MongoProject> {
    const newProject = new this.mongoRepository(project);
    return newProject.save();
  }

  // MongoDB操作 - 更新项目
  async updateInMongoDB(id: string, project: Partial<MongoProject>): Promise<MongoProject | null> {
    project.updatedAt = new Date();
    return this.mongoRepository.findByIdAndUpdate(id, project, { new: true }).exec();
  }

  // MongoDB操作 - 删除项目
  async deleteFromMongoDB(id: string): Promise<void> {
    await this.mongoRepository.findByIdAndDelete(id).exec();
  }

  // Redis缓存操作 - 设置缓存
  async setCache(key: string, value: any, ttl: number = 3600): Promise<void> {
    await this.redisClient.set(key, JSON.stringify(value), 'EX', ttl);
  }

  // Redis缓存操作 - 获取缓存
  async getCache(key: string): Promise<any | null> {
    const data = await this.redisClient.get(key);
    return data ? JSON.parse(data) : null;
  }

  // Redis缓存操作 - 删除缓存
  async deleteCache(key: string): Promise<void> {
    await this.redisClient.del(key);
  }

  // 清除项目相关的所有缓存
  async clearProjectCache(): Promise<void> {
    const keys = await this.redisClient.keys('project:*');
    if (keys.length > 0) {
      await this.redisClient.del(keys);
    }
  }
}