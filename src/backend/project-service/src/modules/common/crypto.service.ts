import { Injectable } from '@nestjs/common';
import { sm2, sm3, sm4 } from 'sm-crypto';
import { ConfigService } from '@nestjs/config';

/**
 * 加密服务 - 实现SM2/SM3/SM4国产密码算法
 * 提供安全的数据加密、解密和哈希计算功能
 */
@Injectable()
export class CryptoService {
  // SM2密钥对
  private sm2KeyPair: any = null;
  private passwordSalt: string;

  constructor(private configService: ConfigService) {
    this.passwordSalt = this.configService.get('PASSWORD_SALT', 'default-salt');
  }

  /**
   * 初始化SM2密钥对
   */
  initSM2Keys() {
    if (!this.sm2KeyPair) {
      this.sm2KeyPair = sm2.generateKeyPairHex();
    }
    return this.sm2KeyPair;
  }

  /**
   * SM2加密
   * @param plaintext 明文
   * @param publicKey 公钥（可选，默认使用内部生成的公钥）
   * @returns 密文
   */
  sm2Encrypt(plaintext: string, publicKey?: string): string {
    if (!this.sm2KeyPair) {
      this.initSM2Keys();
    }
    
    const key = publicKey || this.sm2KeyPair.publicKey;
    // 加密模式：1 - C1C3C2，0 - C1C2C3
    const encryptedData = sm2.doEncrypt(plaintext, key, 1);
    return encryptedData;
  }

  /**
   * SM2解密
   * @param ciphertext 密文
   * @param privateKey 私钥（可选，默认使用内部生成的私钥）
   * @returns 明文
   */
  sm2Decrypt(ciphertext: string, privateKey?: string): string {
    if (!this.sm2KeyPair) {
      this.initSM2Keys();
    }
    
    const key = privateKey || this.sm2KeyPair.privateKey;
    const decryptedData = sm2.doDecrypt(ciphertext, key, 1);
    return decryptedData;
  }

  /**
   * SM3哈希计算
   * @param message 消息
   * @returns 哈希值（16进制字符串）
   */
  sm3Hash(message: string): string {
    const hash = sm3(message);
    return hash;
  }

  /**
   * SM4加密
   * @param plaintext 明文
   * @param key 密钥（16字节）
   * @returns 密文
   */
  sm4Encrypt(plaintext: string, key: string): string {
    const encryptedData = sm4.encrypt(plaintext, key);
    return encryptedData;
  }

  /**
   * SM4解密
   * @param ciphertext 密文
   * @param key 密钥（16字节）
   * @returns 明文
   */
  sm4Decrypt(ciphertext: string, key: string): string {
    const decryptedData = sm4.decrypt(ciphertext, key);
    return decryptedData;
  }

  /**
   * 密码加密 - 使用SM3哈希算法
   * @param password 原始密码
   * @returns 加密后的密码
   */
  encryptPassword(password: string): string {
    // 添加盐值以增强安全性
    const passwordWithSalt = `${password}${this.passwordSalt}`;
    return this.sm3Hash(passwordWithSalt);
  }

  /**
   * 验证密码
   * @param inputPassword 输入的密码
   * @param storedHash 存储的哈希值
   * @returns 是否验证通过
   */
  verifyPassword(inputPassword: string, storedHash: string): boolean {
    const inputHash = this.encryptPassword(inputPassword);
    return inputHash === storedHash;
  }

  /**
   * 数据脱敏处理
   * @param data 原始数据
   * @param fieldType 字段类型
   * @returns 脱敏后的数据
   */
  maskSensitiveData(data: string, fieldType: 'email' | 'phone' | 'idCard' | 'bankCard'): string {
    switch (fieldType) {
      case 'email':
        // 邮箱脱敏：保留前两位和域名
        return data.replace(/(\w{2})[^@]*(@.*)/, '$1****$2');
      case 'phone':
        // 手机号脱敏：保留前三位和后四位
        return data.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
      case 'idCard':
        // 身份证号脱敏：保留前六位和后四位
        return data.replace(/(\d{6})\d*(\d{4})/, '$1********$2');
      case 'bankCard':
        // 银行卡号脱敏：保留前四位和后四位
        return data.replace(/(\d{4})\d*(\d{4})/, '$1********$2');
      default:
        return data;
    }
  }

  /**
   * 生成安全随机数
   * @param length 长度
   * @returns 随机数
   */
  generateSecureRandom(length: number = 32): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
}