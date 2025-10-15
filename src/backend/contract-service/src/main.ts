import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  // 创建应用实例
  const app = await NestFactory.create(AppModule);
  
  // 获取配置服务
  const configService = app.get(ConfigService);
  
  // 设置全局管道 - 数据验证
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  }));
  
  // 启用CORS
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });
  
  // 设置API前缀
  app.setGlobalPrefix('api');
  
  // 启动HTTP服务
  const port = configService.get('PORT', 3001);
  await app.listen(port);
  
  Logger.log(`合同服务(contract-service)已启动，监听端口: ${port}`, 'ContractService');
  
  // 如果需要，也可以同时启动微服务
  // await startMicroservice(app, configService);
}

/**
 * 启动微服务（可选）
 */
async function startMicroservice(app: any, configService: ConfigService) {
  try {
    const microservice = app.connectMicroservice({
      transport: Transport.KAFKA,
      options: {
        client: {
          clientId: 'contract-service-microservice',
          brokers: [`${configService.get('KAFKA_HOST', 'kafka')}:${configService.get('KAFKA_PORT', '9092')}`],
        },
        consumer: {
          groupId: 'contract-microservice-consumer-group',
        },
      },
    });

    await app.startAllMicroservices();
    Logger.log('合同服务微服务已启动', 'ContractService');
  } catch (error) {
    Logger.error('启动微服务失败:', error, 'ContractService');
  }
}

// 启动应用
bootstrap().catch(err => {
  Logger.error('启动合同服务失败:', err, 'ContractService');
  process.exit(1);
});