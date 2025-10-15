# CI/CD 配置指南

本项目已配置完整的GitHub Actions CI/CD流程，本文档将指导您如何设置和使用这些工作流。

## 工作流概述

项目包含两个主要的GitHub Actions工作流：

1. **基础CI/CD工作流** (`ci-cd.yml`) - 负责代码检查、单元测试和项目构建
2. **Docker CI/CD工作流** (`docker-ci-cd.yml`) - 负责构建Docker镜像并推送到容器仓库

## 环境要求

- Node.js 16.14.0 或更高版本
- pnpm 8.0.0 或更高版本
- Docker（如使用Docker工作流）

## GitHub Secrets 配置

为了使CI/CD工作流正常运行，您需要在GitHub仓库中设置以下Secrets：

### 基础构建所需Secrets

通常不需要特殊Secrets，GitHub Actions会自动处理依赖缓存。

### Docker构建和推送所需Secrets

| Secret名称 | 描述 | 是否必需 |
|------------|------|----------|
| `DOCKER_USERNAME` | Docker Hub或其他容器仓库的用户名 | 是（用于推送镜像） |
| `DOCKER_PASSWORD` | Docker Hub或其他容器仓库的密码或访问令牌 | 是（用于推送镜像） |
| `DOCKER_REGISTRY` | 容器仓库地址（默认为docker.io） | 否（使用默认值时可省略） |

### 部署所需Secrets（如使用部署功能）

| Secret名称 | 描述 | 是否必需 |
|------------|------|----------|
| `DEPLOY_USER` | 部署服务器的用户名 | 否（根据实际部署需求） |
| `DEPLOY_HOST` | 部署服务器的主机地址 | 否（根据实际部署需求） |
| `DEPLOY_KEY` | 用于SSH访问的私钥 | 否（根据实际部署需求） |

## 工作流触发条件

- 推送到 `main` 或 `master` 分支时触发完整的CI/CD流程
- 提交Pull Request到 `main` 或 `master` 分支时触发构建和测试流程（不进行推送或部署）

## 工作流详细说明

### 1. 基础CI/CD工作流 (ci-cd.yml)

此工作流执行以下步骤：

1. 检出代码
2. 设置Node.js环境
3. 安装pnpm包管理器
4. 安装项目依赖
5. 运行代码检查（lint）
6. 运行单元测试
7. 构建前端项目
8. 构建各个后端服务
9. 上传构建产物作为artifacts（便于查看和下载）

### 2. Docker CI/CD工作流 (docker-ci-cd.yml)

此工作流执行以下步骤：

1. 检出代码
2. 设置环境变量（包括Docker镜像标签）
3. 登录Docker容器仓库
4. 为前端项目构建Docker镜像并推送到仓库
5. 为各个后端服务构建Docker镜像并推送到仓库
   - project-service
   - analytics-service
   - contract-service
   - message-service
   - ticket-service
   - kbs
6. （可选）对于Pull Request，执行集成测试

## 自定义工作流

如果您需要自定义CI/CD流程，可以修改以下文件：

- `.github/workflows/ci-cd.yml` - 基础构建和测试工作流
- `.github/workflows/docker-ci-cd.yml` - Docker镜像构建和推送工作流

### 常见自定义需求

1. **添加新的后端服务**：在两个工作流中添加相应的构建步骤
2. **修改测试命令**：更新工作流中的测试命令以匹配您的测试框架
3. **更改部署目标**：修改`deploy`作业中的部署脚本

## 本地测试工作流

要在本地测试构建过程，可以运行以下命令：

```bash
# 安装依赖
pnpm install

# 运行代码检查
pnpm run lint

# 运行测试
pnpm run test

# 构建所有项目
pnpm run build

# 构建Docker镜像（本地测试）
docker build -t project-service ./src/backend/project-service
docker build -t frontend ./src/frontend
```

## 故障排除

### 常见问题及解决方案

1. **依赖安装失败**
   - 检查Node.js和pnpm版本是否符合要求
   - 尝试删除`pnpm-lock.yaml`并重新安装

2. **Docker构建失败**
   - 检查各服务目录下是否存在Dockerfile
   - 验证Dockerfile中的构建指令是否正确

3. **镜像推送失败**
   - 检查GitHub Secrets中的Docker凭证是否正确
   - 确认您有推送到目标仓库的权限

4. **集成测试失败**
   - 增加服务启动等待时间（目前为60秒）
   - 检查服务健康检查端点是否正确配置

## 注意事项

- 确保所有敏感信息（如密码、API密钥等）都存储在GitHub Secrets中，不要直接硬编码在工作流文件中
- 定期更新工作流中使用的GitHub Actions版本，以获取最新的功能和安全更新
- 在生产环境中使用前，建议在测试分支上验证所有CI/CD流程

## 相关文档

- [GitHub Actions 文档](https://docs.github.com/en/actions)
- [Docker 构建推送动作文档](https://github.com/marketplace/actions/build-and-push-docker-images)
- [pnpm 工作区文档](https://pnpm.io/workspaces)