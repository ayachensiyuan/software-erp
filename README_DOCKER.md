# 微服务架构 Docker 部署指南

本指南提供了如何使用 Docker 和 Docker Compose 部署和管理微服务架构，以及如何使用 KBS (Key Based Secret Service) 集中管理服务密钥。

## 项目结构

项目包含以下微服务：
- project-service (端口: 3000)
- analytics-service (端口: 3001)
- contract-service (端口: 3002)
- message-service (端口: 3003)
- ticket-service (端口: 3004)
- kbs (密钥管理服务, 端口: 8080)

以及基础设施服务：
- mongodb (端口: 27017)
- redis (端口: 6379)

## 前提条件

- 安装 [Docker](https://docs.docker.com/get-docker/)
- 安装 [Docker Compose](https://docs.docker.com/compose/install/)

## 快速开始

### 1. 构建和启动所有服务

在项目根目录下运行：

```bash
# 构建并启动所有容器
docker-compose up -d --build

# 查看容器状态
docker-compose ps

# 查看服务日志
docker-compose logs -f
```

### 2. 停止和删除容器

```bash
# 停止所有容器
docker-compose down

# 停止并删除卷（将删除所有数据）
docker-compose down -v
```

## KBS (密钥管理服务) 使用指南

KBS 提供了 REST API 用于管理微服务的密钥。所有请求都需要在请求头中包含 `x-api-key`，值为 `docker-compose.yml` 中配置的 `KBS_MASTER_KEY`。

### API 端点

#### 健康检查
```
GET /api/health
GET /api/health/details
```

#### 密钥管理

- **创建密钥**
  ```
  POST /api/secrets
  Headers: x-api-key: {KBS_MASTER_KEY}
  Body: {"serviceId": "project-service", "key": "db_password", "value": "secret-value"}
  ```

- **获取密钥**
  ```
  GET /api/secrets/{serviceId}/{key}
  Headers: x-api-key: {KBS_MASTER_KEY}
  ```

- **更新密钥**
  ```
  PUT /api/secrets/{serviceId}/{key}
  Headers: x-api-key: {KBS_MASTER_KEY}
  Body: {"value": "new-secret-value"}
  ```

- **删除密钥**
  ```
  DELETE /api/secrets/{serviceId}/{key}
  Headers: x-api-key: {KBS_MASTER_KEY}
  ```

- **获取服务的所有密钥**
  ```
  GET /api/secrets/{serviceId}
  Headers: x-api-key: {KBS_MASTER_KEY}
  ```

### 微服务集成 KBS

每个微服务可以通过 HTTP 请求从 KBS 获取密钥。建议在服务启动时获取所有需要的密钥，并缓存到内存中。

## 环境变量配置

### Docker Compose 环境变量

在 `docker-compose.yml` 中，您可以配置以下关键环境变量：

- `KBS_MASTER_KEY`: KBS 主密钥，**生产环境必须更改**
- `MONGODB_URI`: MongoDB 连接字符串
- `REDIS_HOST` 和 `REDIS_PORT`: Redis 连接信息

### KBS 环境变量

在 `src/kbs/.env` 文件中，您可以配置：

```
PORT=8080
KBS_MASTER_KEY=master-key-change-me-in-production
NODE_ENV=production
LOG_LEVEL=info
```

## 数据持久化

Docker Compose 配置了以下卷用于数据持久化：
- `mongo-data`: 存储 MongoDB 数据
- `redis-data`: 存储 Redis 数据
- `kbs-data`: 存储 KBS 密钥数据

## 生产环境注意事项

1. **安全配置**
   - 更改 `KBS_MASTER_KEY` 为强密钥
   - 更改 MongoDB 管理员密码
   - 考虑使用 HTTPS 加密通信
   - 限制外部访问敏感端口

2. **性能优化**
   - 根据实际负载调整容器资源限制
   - 考虑使用 Docker Swarm 或 Kubernetes 进行容器编排

3. **监控和日志**
   - 集成日志聚合系统（如 ELK Stack）
   - 配置容器健康检查和自动恢复策略

## 故障排除

### 常见问题

1. **服务无法启动**
   - 检查容器日志：`docker-compose logs {service-name}`
   - 确保端口未被占用
   - 检查环境变量配置是否正确

2. **KBS 无法访问**
   - 确保 `x-api-key` 请求头正确设置
   - 检查 `KBS_MASTER_KEY` 环境变量

3. **数据库连接问题**
   - 确保 MongoDB 和 Redis 容器正常运行
   - 检查连接字符串和凭证

## 扩展指南

### 添加新服务

1. 在 `src/backend/` 目录下创建新服务文件夹
2. 创建 `Dockerfile` 和 `package.json`
3. 在 `docker-compose.yml` 中添加服务配置
4. 确保服务加入 `microservice-network` 网络
5. 配置必要的环境变量和依赖关系

### 自定义 KBS

- 扩展 `src/kbs/src/services/secretManager.ts` 添加更多功能
- 增强安全策略，如添加 JWT 认证或 IP 白名单
- 实现密钥轮换和审计日志功能

## 版本控制

建议将 `docker-compose.yml` 和各服务的 `Dockerfile` 纳入版本控制，但不要将 `.env` 文件和敏感配置纳入版本控制。