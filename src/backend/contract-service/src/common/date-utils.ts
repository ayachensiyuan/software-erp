/**
 * 日期时间工具类
 * 统一处理不同场景的日期时间格式
 */

import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

/**
 * 日期时间格式化工具类
 */
export class DateUtils {
  /**
   * 获取当前时间的ISO 8601标准格式（YYYY-MM-DD HH:MM:SS）
   * @param date 可选的日期对象，默认为当前时间
   * @returns ISO 8601标准格式的日期时间字符串
   */
  static getISOFormat(date: Date = new Date()): string {
    return format(date, 'yyyy-MM-dd HH:mm:ss', { locale: zhCN });
  }

  /**
   * 获取中文简格式（YYYY 年 MM 月 DD 日）
   * @param date 可选的日期对象，默认为当前时间
   * @returns 中文简格式的日期字符串
   */
  static getChineseShortFormat(date: Date = new Date()): string {
    return format(date, 'yyyy年MM月dd日', { locale: zhCN });
  }

  /**
   * 获取中文全格式（YYYY 年 MM 月 DD 日 HH:MM）
   * @param date 可选的日期对象，默认为当前时间
   * @returns 中文全格式的日期时间字符串
   */
  static getChineseFullFormat(date: Date = new Date()): string {
    return format(date, 'yyyy年MM月dd日 HH:mm', { locale: zhCN });
  }

  /**
   * 获取毫秒级时间戳
   * @param date 可选的日期对象，默认为当前时间
   * @returns 毫秒级时间戳
   */
  static getTimestamp(date: Date = new Date()): number {
    return date.getTime();
  }

  /**
   * 获取Excel标准格式（MM/DD/YYYY HH:MM）
   * @param date 可选的日期对象，默认为当前时间
   * @returns Excel标准格式的日期时间字符串
   */
  static getExcelFormat(date: Date = new Date()): string {
    return format(date, 'MM/dd/yyyy HH:mm', { locale: zhCN });
  }

  /**
   * 将ISO格式的日期字符串转换为日期对象
   * @param dateString ISO格式的日期字符串
   * @returns 日期对象
   */
  static parseISODate(dateString: string): Date {
    return new Date(dateString);
  }

  /**
   * 将时间戳转换为日期对象
   * @param timestamp 毫秒级时间戳
   * @returns 日期对象
   */
  static parseTimestamp(timestamp: number): Date {
    return new Date(timestamp);
  }

  /**
   * 格式化日期时间为指定的格式
   * @param date 日期对象
   * @param pattern 格式化模式
   * @returns 格式化后的日期时间字符串
   */
  static formatCustom(date: Date, pattern: string): string {
    return format(date, pattern, { locale: zhCN });
  }

  /**
   * 获取当前日期的开始时间（00:00:00）
   * @param date 可选的日期对象，默认为当前时间
   * @returns 日期对象（当天开始时间）
   */
  static getStartOfDay(date: Date = new Date()): Date {
    const newDate = new Date(date);
    newDate.setHours(0, 0, 0, 0);
    return newDate;
  }

  /**
   * 获取当前日期的结束时间（23:59:59）
   * @param date 可选的日期对象，默认为当前时间
   * @returns 日期对象（当天结束时间）
   */
  static getEndOfDay(date: Date = new Date()): Date {
    const newDate = new Date(date);
    newDate.setHours(23, 59, 59, 999);
    return newDate;
  }

  /**
   * 获取东八区时间
   * @param date 可选的日期对象，默认为当前时间
   * @returns 东八区时间的日期对象
   */
  static getBeijingTime(date: Date = new Date()): Date {
    // 东八区比UTC时间早8小时
    const utcTime = date.getTime() + date.getTimezoneOffset() * 60000;
    return new Date(utcTime + 8 * 60 * 60 * 1000);
  }

  /**
   * 判断两个日期是否是同一天
   * @param date1 第一个日期
   * @param date2 第二个日期
   * @returns 是否是同一天
   */
  static isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }

  /**
   * 计算两个日期之间的天数差
   * @param startDate 开始日期
   * @param endDate 结束日期
   * @returns 天数差
   */
  static getDaysDifference(startDate: Date, endDate: Date): number {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }
}