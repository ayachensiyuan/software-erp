# 项目管理服务数据库文档

## 1. 数据库配置

### 1.1 MySQL配置
- **主机**: mysql
- **端口**: 3306
- **用户名**: admin
- **密码**: adminpassword
- **数据库名**: projectdb

### 1.2 MongoDB配置
- **连接URL**: mongodb://mongodb:27017/projectdb

### 1.3 Redis配置
- **主机**: redis
- **端口**: 6379

## 2. MySQL表结构

### 2.1 projects表

```sql
CREATE TABLE `projects` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `status` varchar(50) NOT NULL,
  `startDate` datetime NOT NULL,
  `endDate` datetime NOT NULL,
  `managerId` int NOT NULL,
  `clientId` int NOT NULL,
  `budget` decimal(10,2) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 2.2 其他相关表 (示例)

#### 2.2.1 users表
```sql
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(50) NOT NULL,
  `department` varchar(100) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

#### 2.2.2 clients表
```sql
CREATE TABLE `clients` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `contactPerson` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(50) NOT NULL,
  `address` text,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## 3. MongoDB集合结构

### 3.1 projects集合

MongoDB中的projects集合存储更详细的项目信息，包括任务列表、团队成员和文档等。

**Schema结构**: 
```javascript
{
  name: String,            // 项目名称
  description: String,     // 项目描述
  status: String,          // 项目状态
  startDate: Date,         // 开始日期
  endDate: Date,           // 结束日期
  managerId: Number,       // 项目经理ID
  clientId: Number,        // 客户ID
  budget: Number,          // 项目预算
  tasks: [                 // 任务列表
    {
      id: Number,          // 任务ID
      name: String,        // 任务名称
      description: String, // 任务描述
      status: String,      // 任务状态
      assignee: Number,    // 负责人ID
      startDate: Date,     // 任务开始日期
      dueDate: Date        // 任务截止日期
    }
  ],
  teamMembers: [Number],   // 团队成员ID列表
  documents: [             // 文档列表
    {
      id: String,          // 文档ID
      name: String,        // 文档名称
      url: String,         // 文档URL
      type: String,        // 文档类型
      size: Number,        // 文档大小
      uploadedBy: Number,  // 上传者ID
      uploadedAt: Date     // 上传时间
    }
  ],
  createdAt: Date,         // 创建时间
  updatedAt: Date          // 更新时间
}
```

## 4. API接口CURL操作示例

### 4.1 创建项目 (MySQL)

```bash
curl -X POST http://localhost:3000/projects \
  -H "Content-Type: application/json" \
  -d '{"name": "企业官网重构项目", "description": "对现有企业官网进行全面重构，提升用户体验", "status": "planning", "startDate": "2023-06-01T00:00:00.000Z", "endDate": "2023-08-31T00:00:00.000Z", "managerId": 1, "clientId": 1, "budget": 150000.00}'
```

### 4.2 获取所有项目 (MySQL)

```bash
curl -X GET http://localhost:3000/projects
```

### 4.3 获取单个项目 (MySQL)

```bash
curl -X GET http://localhost:3000/projects/1
```

### 4.4 更新项目 (MySQL)

```bash
curl -X PUT http://localhost:3000/projects/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress", "endDate": "2023-09-15T00:00:00.000Z"}'
```

### 4.5 删除项目 (MySQL)

```bash
curl -X DELETE http://localhost:3000/projects/1
```

### 4.6 创建项目详情 (MongoDB)

```bash
curl -X POST http://localhost:3000/projects/mongo \
  -H "Content-Type: application/json" \
  -d '{"name": "企业官网重构项目", "description": "对现有企业官网进行全面重构，提升用户体验", "status": "planning", "startDate": "2023-06-01T00:00:00.000Z", "endDate": "2023-08-31T00:00:00.000Z", "managerId": 1, "clientId": 1, "budget": 150000.00, "teamMembers": [1, 2, 3]}'
```

### 4.7 获取项目详情 (MongoDB)

```bash
curl -X GET http://localhost:3000/projects/mongo/6123456789abcdef12345678
```

### 4.8 添加团队成员

```bash
curl -X POST http://localhost:3000/projects/6123456789abcdef12345678/team-members \
  -H "Content-Type: application/json" \
  -d '{"memberId": 4}'
```

### 4.9 添加任务

```bash
curl -X POST http://localhost:3000/projects/6123456789abcdef12345678/tasks \
  -H "Content-Type: application/json" \
  -d '{"id": 1, "name": "需求分析", "description": "收集和分析客户需求", "status": "todo", "assignee": 1, "startDate": "2023-06-01T00:00:00.000Z", "dueDate": "2023-06-15T00:00:00.000Z"}'
```