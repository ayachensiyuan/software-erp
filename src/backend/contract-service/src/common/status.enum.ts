/**
 * 状态编码枚举类
 * 实现英文枚举 + 数字编码双标识
 */

// 需求单状态
export enum RequirementStatus {
  NEW = '01', // 新建
  IN_REVIEW = '02', // 审核中
  APPROVED = '03', // 已通过
  REJECTED = '04', // 已驳回
  ARCHIVED = '05', // 已归档
}

export const RequirementStatusText = {
  [RequirementStatus.NEW]: '新建',
  [RequirementStatus.IN_REVIEW]: '审核中',
  [RequirementStatus.APPROVED]: '已通过',
  [RequirementStatus.REJECTED]: '已驳回',
  [RequirementStatus.ARCHIVED]: '已归档',
};

// 工单状态
export enum WorkOrderStatus {
  DRAFT = '01', // 草稿
  SUBMITTED = '02', // 已提交
  REVIEWED = '03', // 已审核
  COMPLETED = '04', // 已完成
}

export const WorkOrderStatusText = {
  [WorkOrderStatus.DRAFT]: '草稿',
  [WorkOrderStatus.SUBMITTED]: '已提交',
  [WorkOrderStatus.REVIEWED]: '已审核',
  [WorkOrderStatus.COMPLETED]: '已完成',
};

// 合同状态
export enum ContractStatus {
  DRAFT = '01', // 草稿
  IN_REVIEW = '02', // 审核中
  ACTIVE = '03', // 生效
  TERMINATED = '04', // 终止
  ARCHIVED = '05', // 已归档
  SIGNED = '06', // 已签署
}

export const ContractStatusText = {
  [ContractStatus.DRAFT]: '草稿',
  [ContractStatus.IN_REVIEW]: '审核中',
  [ContractStatus.ACTIVE]: '生效',
  [ContractStatus.TERMINATED]: '终止',
  [ContractStatus.ARCHIVED]: '已归档',
  [ContractStatus.SIGNED]: '已签署',
};

// 项目状态
export enum ProjectStatus {
  PLANNED = '01', // 计划中
  IN_PROGRESS = '02', // 进行中
  MILESTONE = '03', // 里程碑达成
  COMPLETED = '04', // 已完成
  SUSPENDED = '05', // 暂停
}

export const ProjectStatusText = {
  [ProjectStatus.PLANNED]: '计划中',
  [ProjectStatus.IN_PROGRESS]: '进行中',
  [ProjectStatus.MILESTONE]: '里程碑达成',
  [ProjectStatus.COMPLETED]: '已完成',
  [ProjectStatus.SUSPENDED]: '暂停',
};

// 优先级编码
export enum PriorityLevel {
  HIGH = '01',
  MEDIUM = '02',
  LOW = '03',
}

export const PriorityLevelText = {
  [PriorityLevel.HIGH]: '高',
  [PriorityLevel.MEDIUM]: '中',
  [PriorityLevel.LOW]: '低',
};

export const PriorityLevelColor = {
  [PriorityLevel.HIGH]: '#FF4D4F',
  [PriorityLevel.MEDIUM]: '#FFC107',
  [PriorityLevel.LOW]: '#52C41A',
};

// 部门编码
export enum Department {
  SALE = '01', // 销售部
  BUSINESS = '02', // 业务部
  DEVELOPMENT = '03', // 开发部
  FINANCE = '04', // 财务部
  LEGAL = '05', // 法务部
  HR = '06', // 人力资源部
  ADMIN = '07', // 行政部
}

export const DepartmentText = {
  [Department.SALE]: '销售部',
  [Department.BUSINESS]: '业务部',
  [Department.DEVELOPMENT]: '开发部',
  [Department.FINANCE]: '财务部',
  [Department.LEGAL]: '法务部',
  [Department.HR]: '人力资源部',
  [Department.ADMIN]: '行政部',
};

// 权限编码
export enum PermissionCode {
  // 需求模块权限
  REQ_CREATE = 'REQ-001',
  REQ_VIEW = 'REQ-002',
  REQ_EDIT = 'REQ-003',
  REQ_DELETE = 'REQ-004',
  REQ_APPROVE = 'REQ-005',
  
  // 工单模块权限
  WO_CREATE = 'WO-001',
  WO_VIEW = 'WO-002',
  WO_EDIT = 'WO-003',
  WO_DELETE = 'WO-004',
  WO_ASSIGN = 'WO-005',
  
  // 合同模块权限
  CON_CREATE = 'CON-001',
  CON_VIEW = 'CON-002',
  CON_EDIT = 'CON-003',
  CON_APPROVE = 'CON-004',
  CON_SIGN = 'CON-005',
  
  // 项目模块权限
  PRO_CREATE = 'PRO-001',
  PRO_VIEW = 'PRO-002',
  PRO_EDIT = 'PRO-003',
  PRO_STATUS_CHANGE = 'PRO-004',
};