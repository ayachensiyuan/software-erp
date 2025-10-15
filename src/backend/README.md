# 后端服务模块

此目录包含码联平台系统的所有后端服务模块，采用微服务架构设计。

## 服务模块列表

- **analytics-service**: 数据分析服务，提供实时BI分析和统计功能
- **contract-service**: 合同管理服务，处理合同的创建、审批和管理
- **message-service**: 消息服务，提供消息推送、通知和通信功能
- **project-service**: 项目管理服务，负责项目的创建、跟踪和管理
- **ticket-service**: 工单服务，处理工单的创建、分配和解决流程

## 技术栈

- Node.js
- NestJS
- TypeScript
- Redis (服务间通信)
- MongoDB/MySQL (数据存储)

## 开发说明

1. 进入对应的服务目录
2. 安装依赖: `pnpm install`
3. 启动服务: `pnpm run start:dev`

## 部署说明

服务支持容器化部署，可通过Docker和Kubernetes进行管理和扩展。