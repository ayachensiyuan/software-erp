import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Web3 from 'web3';
import { TransactionReceipt } from 'web3-core';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class Web3Service {
  private web3: Web3;
  private readonly logger = new Logger(Web3Service.name);
  private readonly contractAddress: string;
  private readonly privateKey: string;
  private readonly fromAddress: string;

  constructor(private configService: ConfigService) {
    // 初始化Web3实例
    const rpcUrl = this.configService.get('ETH_RPC_URL', 'http://localhost:8545');
    this.web3 = new Web3(new Web3.providers.HttpProvider(rpcUrl));
    
    // 获取配置
    this.contractAddress = this.configService.get('CONTRACT_REGISTRY_ADDRESS', '');
    this.privateKey = this.configService.get('ETH_PRIVATE_KEY', '');
    
    // 从私钥派生地址
    if (this.privateKey) {
      this.fromAddress = this.web3.eth.accounts.privateKeyToAccount(this.privateKey).address;
    }
  }

  /**
   * 连接到以太坊网络
   */
  async connect(): Promise<boolean> {
    try {
      const connected = await this.web3.eth.net.isListening();
      if (connected) {
        this.logger.log('成功连接到以太坊网络');
        return true;
      }
      this.logger.error('无法连接到以太坊网络');
      return false;
    } catch (error) {
      this.logger.error('连接以太坊网络时出错:', error);
      return false;
    }
  }

  /**
   * 获取当前网络ID
   */
  async getNetworkId(): Promise<number> {
    try {
      return await this.web3.eth.net.getId();
    } catch (error) {
      this.logger.error('获取网络ID时出错:', error);
      throw error;
    }
  }

  /**
   * 记录合同操作到区块链
   * @param contractId 合同ID
   * @param operationType 操作类型
   * @param operationDetails 操作详情
   * @param operatedBy 操作人ID
   */
  async recordContractOperation(
    contractId: number,
    operationType: string,
    operationDetails: string,
    operatedBy: number
  ): Promise<string> {
    try {
      // 检查连接状态
      await this.connect();
      
      // 准备交易数据
      const data = this.web3.utils.encodeParameters(
        ['uint256', 'string', 'string', 'uint256'],
        [contractId, operationType, operationDetails, operatedBy]
      );
      
      // 如果配置了合约地址，则调用合约方法
      if (this.contractAddress) {
        // 这里简化处理，实际应用中应使用合约ABI和正确的方法调用
        const tx = {
          from: this.fromAddress,
          to: this.contractAddress,
          data,
          gas: await this.web3.eth.estimateGas({ to: this.contractAddress, data }),
          gasPrice: await this.web3.eth.getGasPrice()
        };
        
        // 签名并发送交易
        if (this.privateKey) {
          const signedTx = await this.web3.eth.accounts.signTransaction(tx, this.privateKey);
          const receipt = await this.web3.eth.sendSignedTransaction(signedTx.rawTransaction!);
          this.logger.log(`合同操作已记录到区块链: ${receipt.transactionHash}`);
          return receipt.transactionHash;
        }
      }
      
      // 如果没有配置合约或私钥，生成一个模拟的哈希值（仅用于开发环境）
      const mockHash = `0x${this.web3.utils.randomHex(32).substring(2)}`;
      this.logger.warn(`使用模拟的区块链哈希值: ${mockHash}`);
      return mockHash;
    } catch (error) {
      this.logger.error('记录合同操作到区块链时出错:', error);
      throw error;
    }
  }

  /**
   * 获取交易详情
   */
  async getTransactionDetails(transactionHash: string): Promise<any> {
    try {
      return await this.web3.eth.getTransaction(transactionHash);
    } catch (error) {
      this.logger.error('获取交易详情时出错:', error);
      throw error;
    }
  }

  /**
   * 获取交易收据
   */
  async getTransactionReceipt(transactionHash: string): Promise<TransactionReceipt | null> {
    try {
      return await this.web3.eth.getTransactionReceipt(transactionHash);
    } catch (error) {
      this.logger.error('获取交易收据时出错:', error);
      throw error;
    }
  }

  /**
   * 检查交易是否成功
   */
  async isTransactionSuccessful(transactionHash: string): Promise<boolean> {
    try {
      const receipt = await this.getTransactionReceipt(transactionHash);
      return receipt !== null && receipt.status === true;
    } catch (error) {
      this.logger.error('检查交易状态时出错:', error);
      return false;
    }
  }
}