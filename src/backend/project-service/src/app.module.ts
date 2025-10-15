import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MongooseModule } from '@nestjs/mongoose';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ProjectModule } from './modules/project/project.module';
import { CommonModule } from './modules/common/common.module';

@Module({
  imports: [
    // 配置模块 - 支持更灵活的配置管理
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // MySQL数据库连接 - 支持连接池管理
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('MYSQL_HOST', 'localhost'),
        port: +configService.get('MYSQL_PORT', '3306'),
        username: configService.get('MYSQL_USER', 'admin'),
        password: configService.get('MYSQL_PASSWORD', 'adminpassword'),
        database: configService.get('MYSQL_DATABASE', 'projectdb'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: process.env.NODE_ENV !== 'production', // 开发环境使用，生产环境应关闭
        autoLoadEntities: true,
        logging: process.env.NODE_ENV !== 'production',
        poolSize: 10, // 连接池大小，支持高并发
        connectorPackage: 'mysql2',
        extra: {
          connectionTimeout: 30000, // 连接超时时间
          maxIdle: 10, // 最大空闲连接数
          idleTimeoutMillis: 60000, // 空闲连接超时时间
        },
      }),
      inject: [ConfigService],
    }),

    // MongoDB连接
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get('MONGODB_URI', 'mongodb://localhost:27017/projectdb'),
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }),
      inject: [ConfigService],
    }),

    // Kafka客户端 - 支持分布式消息队列和微服务间通信
    ClientsModule.registerAsync([
      {
        name: 'KAFKA_SERVICE',
        imports: [ConfigModule],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.KAFKA,
          options: {
            client: {
              clientId: 'project-service',
              brokers: [`${configService.get('KAFKA_HOST', 'kafka')}:${configService.get('KAFKA_PORT', '9092')}`],
            },
            consumer: {
              groupId: 'project-consumer-group',
            },
          },
        }),
        inject: [ConfigService],
      },
    ]),

    // 导入各个功能模块
    CommonModule,
    ProjectModule,
  ],
  controllers: [],
  providers: [],
}) 
export class AppModule {}