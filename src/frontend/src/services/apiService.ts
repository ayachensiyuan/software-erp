import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';

// 创建基础axios实例
const createApiClient = (baseURL: string): AxiosInstance => {
  const client: AxiosInstance = axios.create({
    baseURL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // 请求拦截器 - 添加认证token
  client.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // 响应拦截器 - 处理错误
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      return response.data;
    },
    (error: AxiosError) => {
      // 统一错误处理
      if (error.response) {
        switch (error.response.status) {
          case 401:
            // 未授权，清除token并重定向到登录页
            localStorage.removeItem('authToken');
            localStorage.removeItem('userInfo');
            window.location.href = '/login';
            break;
          case 403:
            console.error('权限不足');
            break;
          case 404:
            console.error('请求的资源不存在');
            break;
          case 500:
            console.error('服务器内部错误');
            break;
          default:
            console.error('请求失败', error.response.data);
        }
      } else if (error.request) {
        console.error('网络错误，请检查您的网络连接');
      } else {
        console.error('请求配置错误', error.message);
      }
      return Promise.reject(error);
    }
  );

  return client;
};

// 创建各个微服务的API客户端
const projectService = createApiClient(process.env.NEXT_PUBLIC_PROJECT_SERVICE_URL || 'http://localhost:3000/api');
const analyticsService = createApiClient(process.env.NEXT_PUBLIC_ANALYTICS_SERVICE_URL || 'http://localhost:3001/api');
const contractService = createApiClient(process.env.NEXT_PUBLIC_CONTRACT_SERVICE_URL || 'http://localhost:3002/api');
const messageService = createApiClient(process.env.NEXT_PUBLIC_MESSAGE_SERVICE_URL || 'http://localhost:3003/api');
const ticketService = createApiClient(process.env.NEXT_PUBLIC_TICKET_SERVICE_URL || 'http://localhost:3004/api');

// 兼容旧的API调用方式
const apiClient = projectService;



// 认证相关API
export const authAPI = {
  // 用户登录
  login: async (email: string, password: string) => {
    return projectService.post('/auth/login', { email, password });
  },

  // 用户注册
  register: async (name: string, email: string, phone: string, password: string) => {
    return projectService.post('/auth/register', { name, email, phone, password });
  },

  // 获取当前用户信息
  getCurrentUser: async () => {
    return projectService.get('/auth/me');
  },

  // 登出
  logout: async () => {
    return projectService.post('/auth/logout');
  },
};

// 仪表盘相关API
export const dashboardAPI = {
  // 获取仪表盘统计数据
  getStats: async () => {
    return analyticsService.get('/dashboard/stats');
  },

  // 获取最近活动
  getRecentActivities: async () => {
    return analyticsService.get('/dashboard/activities');
  },
};

// 工单相关API
export const ticketAPI = {
  // 获取工单列表
  getTickets: async (params?: { status?: string; page?: number; limit?: number }) => {
    return ticketService.get('/tickets', { params });
  },

  // 获取工单详情
  getTicketById: async (id: string) => {
    return ticketService.get(`/tickets/${id}`);
  },

  // 创建新工单
  createTicket: async (data: any) => {
    return ticketService.post('/tickets', data);
  },

  // 更新工单
  updateTicket: async (id: string, data: any) => {
    return ticketService.put(`/tickets/${id}`, data);
  },
};

// 项目相关API
export const projectAPI = {
  // 获取项目列表
  getProjects: async (params?: { status?: string; page?: number; limit?: number }) => {
    return projectService.get('/projects', { params });
  },

  // 获取项目详情
  getProjectById: async (id: string) => {
    return projectService.get(`/projects/${id}`);
  },

  // 创建新项目
  createProject: async (data: any) => {
    return projectService.post('/projects', data);
  },
};

// 合同相关API
export const contractAPI = {
  // 获取合同列表
  getContracts: async (params?: { status?: string; page?: number; limit?: number }) => {
    return contractService.get('/contracts', { params });
  },

  // 获取合同详情
  getContractById: async (id: string) => {
    return contractService.get(`/contracts/${id}`);
  },
};

// 数据分析相关API
export const analyticsAPI = {
  // 获取工单统计数据
  getTicketAnalytics: async (params?: { startDate?: string; endDate?: string }) => {
    return analyticsService.get('/analytics/tickets', { params });
  },

  // 获取项目统计数据
  getProjectAnalytics: async (params?: { startDate?: string; endDate?: string }) => {
    return analyticsService.get('/analytics/projects', { params });
  },
};

// 消息服务API
export const messageAPI = {
  // 获取消息列表
  getMessages: async (params?: { page?: number; limit?: number; read?: boolean }) => {
    return messageService.get('/messages', { params });
  },

  // 获取消息详情
  getMessageById: async (id: string) => {
    return messageService.get(`/messages/${id}`);
  },

  // 标记消息为已读
  markAsRead: async (id: string) => {
    return messageService.put(`/messages/${id}/read`);
  },

  // 发送消息
  sendMessage: async (data: any) => {
    return messageService.post('/messages', data);
  },
};

export default apiClient;