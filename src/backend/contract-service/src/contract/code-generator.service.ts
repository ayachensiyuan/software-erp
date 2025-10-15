import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * 编码生成服务
 * 用于生成系统中各种业务实体的唯一编码
 */
@Injectable()
export class CodeGeneratorService {
  private readonly logger = new Logger(CodeGeneratorService.name);
  private sequenceNumbers: Map<string, number> = new Map();
  private lastDate: string = '';

  constructor(private configService: ConfigService) {}

  /**
   * 生成业务实体编码
   * 格式: 类型前缀 + 时间戳(YYYYMMDD) + 流水号(NNN)
   * @param entityType 实体类型
   * @returns 生成的唯一编码
   */
  async generateEntityCode(entityType: 'REQ' | 'WO' | 'CON' | 'PRO' | 'REV'): Promise<string> {
    try {
      const now = new Date();
      const dateStr = this.formatDate(now);
      const sequenceNumber = this.getNextSequenceNumber(entityType, dateStr);
      
      // 重置日流水号
      this.resetDailySequence(dateStr);
      
      return `${entityType}-${dateStr}-${String(sequenceNumber).padStart(3, '0')}`;
    } catch (error) {
      this.logger.error('生成实体编码失败:', error);
      throw error;
    }
  }

  /**
   * 生成审核记录编码
   * 格式: REV-YYYYMMDD-NNN-N
   * @returns 生成的审核记录编码
   */
  async generateReviewCode(): Promise<string> {
    try {
      const baseCode = await this.generateEntityCode('REV');
      // 添加审核序列编号（简单实现，实际项目中可能需要从数据库获取）
      const reviewSequence = Math.floor(Math.random() * 10);
      return `${baseCode}-${reviewSequence}`;
    } catch (error) {
      this.logger.error('生成审核记录编码失败:', error);
      throw error;
    }
  }

  /**
   * 生成用户编码
   * 格式: USR-DEPT-XXXX
   * @param department 部门
   * @returns 生成的用户编码
   */
  async generateUserCode(department: string): Promise<string> {
    try {
      // 生成4位随机序列
      const randomSequence = Math.floor(1000 + Math.random() * 9000);
      return `USR-${department.toUpperCase()}-${randomSequence}`;
    } catch (error) {
      this.logger.error('生成用户编码失败:', error);
      throw error;
    }
  }

  /**
   * 生成文件编码
   * 格式: FILE-实体类型-实体ID-版本号
   * @param entityType 实体类型
   * @param entityId 实体ID
   * @param version 版本号
   * @returns 生成的文件编码
   */
  generateFileCode(entityType: string, entityId: number, version: string = 'V1.0'): string {
    try {
      return `FILE-${entityType.toUpperCase()}-${entityId}-${version}`;
    } catch (error) {
      this.logger.error('生成文件编码失败:', error);
      throw error;
    }
  }

  /**
   * 获取下一个流水号
   * @param entityType 实体类型
   * @param dateStr 日期字符串
   * @returns 下一个流水号
   */
  private getNextSequenceNumber(entityType: string, dateStr: string): number {
    const key = `${entityType}-${dateStr}`;
    const current = this.sequenceNumbers.get(key) || 0;
    const next = current + 1;
    this.sequenceNumbers.set(key, next);
    return next;
  }

  /**
   * 重置日流水号
   * @param currentDate 当前日期
   */
  private resetDailySequence(currentDate: string): void {
    if (this.lastDate !== currentDate) {
      this.sequenceNumbers.clear();
      this.lastDate = currentDate;
    }
  }

  /**
   * 格式化日期为YYYYMMDD格式
   * @param date 日期对象
   * @returns 格式化后的日期字符串
   */
  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  }

  /**
   * 获取状态枚举映射
   * @param entityType 实体类型
   * @param statusCode 状态编码
   * @returns 状态枚举
   */
  getStatusEnum(entityType: string, statusCode: string): string {
    const statusMap: Record<string, Record<string, string>> = {
      'REQ': {
        '01': 'NEW',
        '02': 'IN_REVIEW',
        '03': 'APPROVED',
        '04': 'REJECTED',
        '05': 'ARCHIVED'
      },
      'WO': {
        '01': 'DRAFT',
        '02': 'SUBMITTED',
        '03': 'REVIEWED',
        '04': 'COMPLETED'
      },
      'CON': {
        '01': 'DRAFT',
        '02': 'IN_REVIEW',
        '03': 'ACTIVE',
        '04': 'TERMINATED',
        '05': 'ARCHIVED'
      },
      'PRO': {
        '01': 'PLANNED',
        '02': 'IN_PROGRESS',
        '03': 'MILESTONE',
        '04': 'COMPLETED',
        '05': 'SUSPENDED'
      }
    };

    const typeMap = statusMap[entityType.toUpperCase()];
    if (!typeMap) {
      throw new Error(`不支持的实体类型: ${entityType}`);
    }

    const statusEnum = typeMap[statusCode];
    if (!statusEnum) {
      throw new Error(`不支持的状态编码: ${statusCode}`);
    }

    return statusEnum;
  }

  /**
   * 格式化日期时间
   * @param date 日期对象
   * @param formatType 格式化类型
   * @returns 格式化后的日期时间字符串
   */
  formatDateTime(date: Date, formatType: 'db' | 'list' | 'detail' | 'timestamp' | 'excel'): string | number {
    if (!date) return '';

    switch (formatType) {
      case 'db':
        // 数据库存储: ISO 8601 标准格式（YYYY-MM-DD HH:MM:SS）
        return date.toISOString().replace('T', ' ').substring(0, 19);
      
      case 'list':
        // 前端列表页展示: 中文简格式（YYYY 年 MM 月 DD 日）
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}年${month}月${day}日`;
      
      case 'detail':
        // 前端详情页展示: 中文全格式（YYYY 年 MM 月 DD 日 HH:MM）
        const listFormat = this.formatDateTime(date, 'list');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${listFormat} ${hours}:${minutes}`;
      
      case 'timestamp':
        // 时间戳存储: 毫秒级时间戳（Number 类型）
        return date.getTime();
      
      case 'excel':
        // 报表导出: Excel 标准格式（MM/DD/YYYY HH:MM）
        const excelMonth = String(date.getMonth() + 1).padStart(2, '0');
        const excelDay = String(date.getDate()).padStart(2, '0');
        const excelHours = String(date.getHours()).padStart(2, '0');
        const excelMinutes = String(date.getMinutes()).padStart(2, '0');
        return `${excelMonth}/${excelDay}/${date.getFullYear()} ${excelHours}:${excelMinutes}`;
      
      default:
        return date.toString();
    }
  }
}