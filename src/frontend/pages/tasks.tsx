import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '../src/components/Layout';
import {
  Card,
  Typography,
  Button,
  TextField,
  Avatar,
  Spinner,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Select,
  SelectItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Checkbox,
  Badge,
  Input,
  Label,
  Tooltip,
  Switch,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@fluentui/react-components';
import {
  SearchIcon,
  PlusIcon,
  FilterIcon,
  DownloadIcon,
  UploadIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CalendarIcon,
  FlagIcon,
  EditIcon,
  TrashIcon,
  PhoneIcon,
  MailIcon,
  MapPinIcon,
  CalendarIcon,
  ClockIcon,
  MoreHorizontalIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  UserPlusIcon,
  UserMinusIcon,
  ShieldIcon,
  UsersIcon,
  LockIcon,
  UnlockIcon,
  CheckSquareIcon,
  SquareIcon,
  FlagIcon,
  CalendarDaysIcon,
  Users2Icon,
  TagIcon,
  FileTextIcon,
  BarChart3Icon,
  SettingsIcon
} from '@fluentui/react-icons';
import { taskAPI } from '../src/services/apiService';

// 定义用户接口
interface User {
  id: string;
  fullName: string;
  avatar?: string;
  email: string;
  role: string;
}

// 定义项目接口
interface Project {
  id: string;
  name: string;
  code: string;
  status: string;
}

// 定义任务接口
interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'review' | 'completed' | 'blocked';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignee?: User;
  project?: Project;
  startDate: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  createdBy: User;
  tags?: string[];
  completedAt?: string;
}

// 定义创建任务接口
interface CreateTaskDto {
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'review' | 'completed' | 'blocked';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigneeId?: string;
  projectId?: string;
  startDate: string;
  dueDate: string;
  tags?: string[];
}

// 定义更新任务接口
interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: 'todo' | 'in_progress' | 'review' | 'completed' | 'blocked';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  assigneeId?: string;
  projectId?: string;
  startDate?: string;
  dueDate?: string;
  tags?: string[];
  completedAt?: string;
}

const TasksPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTab, setSelectedTab] = useState('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState<CreateTaskDto | UpdateTaskDto>({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    startDate: '',
    dueDate: ''
  });
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [sortField, setSortField] = useState<'dueDate' | 'priority' | 'createdAt'>('dueDate');
  const [newTag, setNewTag] = useState('');

  // 处理登出
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  // 获取任务列表
  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await taskAPI.getTasks();
      setTasks(response.data || []);
      setFilteredTasks(response.data || []);
    } catch (error) {
      console.error('获取任务列表失败', error);
    } finally {
      setLoading(false);
    }
  };

  // 获取用户列表
  const fetchUsers = async () => {
    try {
      const response = await taskAPI.getUsers();
      setUsers(response.data || []);
    } catch (error) {
      console.error('获取用户列表失败', error);
    }
  };

  // 获取项目列表
  const fetchProjects = async () => {
    try {
      const response = await taskAPI.getProjects();
      setProjects(response.data || []);
    } catch (error) {
      console.error('获取项目列表失败', error);
    }
  };

  // 获取标签列表
  const fetchTags = async () => {
    try {
      const response = await taskAPI.getTags();
      setAvailableTags(response.data || []);
    } catch (error) {
      console.error('获取标签列表失败', error);
    }
  };

  // 获取任务详情
  const fetchTaskDetail = async (taskId: string) => {
    try {
      const response = await taskAPI.getTaskById(taskId);
      setCurrentTask(response.data);
    } catch (error) {
      console.error('获取任务详情失败', error);
    }
  };

  // 创建任务
  const handleCreateTask = async () => {
    try {
      await taskAPI.createTask(formData as CreateTaskDto);
      setIsCreateDialogOpen(false);
      // 重置表单
      setFormData({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
        startDate: '',
        dueDate: ''
      });
      // 重新获取任务列表
      fetchTasks();
    } catch (error) {
      console.error('创建任务失败', error);
    }
  };

  // 更新任务
  const handleUpdateTask = async () => {
    if (!currentTask) return;
    try {
      await taskAPI.updateTask(currentTask.id, formData as UpdateTaskDto);
      setIsEditDialogOpen(false);
      // 重新获取任务列表
      fetchTasks();
    } catch (error) {
      console.error('更新任务失败', error);
    }
  };

  // 删除任务
  const handleDeleteTask = async () => {
    if (!currentTask) return;
    try {
      await taskAPI.deleteTask(currentTask.id);
      setIsDeleteDialogOpen(false);
      // 重新获取任务列表
      fetchTasks();
    } catch (error) {
      console.error('删除任务失败', error);
    }
  };

  // 处理表单变化
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 处理日期变化
  const handleDateChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 处理标签变化
  const handleTagChange = (tag: string) => {
    if (!formData.tags) {
      setFormData(prev => ({ ...prev, tags: [tag] }));
      return;
    }
    
    if (formData.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        tags: prev.tags?.filter(t => t !== tag)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags!, tag]
      }));
    }
  };

  // 添加新标签
  const handleAddTag = () => {
    if (newTag && !availableTags.includes(newTag)) {
      setAvailableTags([...availableTags, newTag]);
      setFormData(prev => ({
        ...prev,
        tags: prev.tags ? [...prev.tags, newTag] : [newTag]
      }));
      setNewTag('');
    }
  };

  // 处理搜索和筛选
  const handleSearchAndFilter = () => {
    let result = [...tasks];
    
    // 搜索筛选
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(task => 
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query) ||
        (task.tags && task.tags.some(tag => tag.toLowerCase().includes(query))) ||
        (task.assignee && task.assignee.fullName.toLowerCase().includes(query)) ||
        (task.project && task.project.name.toLowerCase().includes(query))
      );
    }
    
    // 状态筛选
    if (statusFilter !== 'all') {
      result = result.filter(task => task.status === statusFilter);
    }
    
    // 优先级筛选
    if (priorityFilter !== 'all') {
      result = result.filter(task => task.priority === priorityFilter);
    }
    
    // 负责人筛选
    if (assigneeFilter !== 'all') {
      result = result.filter(task => task.assignee && task.assignee.id === assigneeFilter);
    }
    
    // 项目筛选
    if (projectFilter !== 'all') {
      result = result.filter(task => task.project && task.project.id === projectFilter);
    }
    
    // 标签页筛选
    if (selectedTab !== 'all') {
      result = result.filter(task => task.status === selectedTab);
    }
    
    // 排序
    result.sort((a, b) => {
      if (sortField === 'dueDate') {
        const dateA = new Date(a.dueDate).getTime();
        const dateB = new Date(b.dueDate).getTime();
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      } else if (sortField === 'priority') {
        const priorityMap = { low: 1, medium: 2, high: 3, urgent: 4 };
        const priorityA = priorityMap[a.priority as keyof typeof priorityMap];
        const priorityB = priorityMap[b.priority as keyof typeof priorityMap];
        return sortOrder === 'asc' ? priorityA - priorityB : priorityB - priorityA;
      } else if (sortField === 'createdAt') {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      }
      return 0;
    });
    
    setFilteredTasks(result);
    setCurrentPage(1); // 重置到第一页
  };

  // 处理选择任务
  const handleSelectTask = (taskId: string) => {
    setSelectedTasks(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId) 
        : [...prev, taskId]
    );
  };

  // 处理全选
  const handleSelectAll = () => {
    if (selectedTasks.length === filteredTasks.length) {
      setSelectedTasks([]);
    } else {
      setSelectedTasks(filteredTasks.map(task => task.id));
    }
  };

  // 打开创建对话框
  const openCreateDialog = () => {
    setFormData({
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      startDate: '',
      dueDate: ''
    });
    setIsCreateDialogOpen(true);
  };

  // 打开编辑对话框
  const openEditDialog = (task: Task) => {
    setCurrentTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assigneeId: task.assignee?.id,
      projectId: task.project?.id,
      startDate: task.startDate,
      dueDate: task.dueDate,
      tags: task.tags
    });
    setIsEditDialogOpen(true);
  };

  // 打开删除对话框
  const openDeleteDialog = (task: Task) => {
    setCurrentTask(task);
    setIsDeleteDialogOpen(true);
  };

  // 打开任务详情
  const openTaskDetail = (task: Task) => {
    setCurrentTask(task);
    setIsTaskDetailOpen(true);
  };

  // 处理排序
  const handleSort = (field: 'dueDate' | 'priority' | 'createdAt') => {
    if (sortField === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // 处理批量操作
  const handleBulkAction = async (action: 'delete' | 'change_status', status?: string) => {
    try {
      if (action === 'delete') {
        await taskAPI.batchDelete(selectedTasks);
      } else if (action === 'change_status' && status) {
        await taskAPI.batchUpdateStatus(selectedTasks, status as 'todo' | 'in_progress' | 'review' | 'completed' | 'blocked');
      }
      // 重新获取任务列表
      fetchTasks();
      setSelectedTasks([]);
    } catch (error) {
      console.error(`批量${action === 'delete' ? '删除' : '更新状态'}失败`, error);
    }
  };

  // 分页逻辑
  const totalPages = Math.ceil(filteredTasks.length / pageSize);
  const paginatedTasks = filteredTasks.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // 初始加载
  useEffect(() => {
    fetchTasks();
    fetchUsers();
    fetchProjects();
    fetchTags();
  }, []);

  // 搜索和筛选变化时重新应用筛选
  useEffect(() => {
    handleSearchAndFilter();
  }, [searchQuery, statusFilter, priorityFilter, assigneeFilter, projectFilter, selectedTab, tasks, sortField, sortOrder]);

  // 模拟数据（在API调用失败时使用）
  useEffect(() => {
    if (loading && tasks.length === 0) {
      // 模拟API延迟
      const timer = setTimeout(() => {
        // 模拟用户数据
        const mockUsers: User[] = [
          {
            id: '1',
            fullName: '系统管理员',
            email: 'admin@example.com',
            role: 'admin'
          },
          {
            id: '2',
            fullName: '李经理',
            email: 'manager1@example.com',
            role: 'manager'
          },
          {
            id: '3',
            fullName: '张工',
            email: 'user1@example.com',
            role: 'user'
          },
          {
            id: '4',
            fullName: '王工',
            email: 'user2@example.com',
            role: 'user'
          },
          {
            id: '5',
            fullName: '赵实习生',
            email: 'guest1@example.com',
            role: 'guest'
          }
        ];
        
        // 模拟项目数据
        const mockProjects: Project[] = [
          {
            id: '1',
            name: '企业官网改版',
            code: 'PRJ-202306-003',
            status: 'in_progress'
          },
          {
            id: '2',
            name: 'CRM系统升级',
            code: 'PRJ-202305-008',
            status: 'todo'
          },
          {
            id: '3',
            name: '数据分析平台开发',
            code: 'PRJ-202304-005',
            status: 'review'
          }
        ];
        
        // 模拟任务数据
        const mockTasks: Task[] = [
          {
            id: '1',
            title: '编写API文档',
            description: '为项目中的所有API端点编写详细的技术文档，包括请求参数、响应格式和示例。',
            status: 'completed',
            priority: 'high',
            assignee: mockUsers[2],
            project: mockProjects[0],
            startDate: '2023-07-05T00:00:00Z',
            dueDate: '2023-07-10T00:00:00Z',
            createdAt: '2023-07-04T10:15:00Z',
            updatedAt: '2023-07-09T16:40:00Z',
            createdBy: mockUsers[1],
            tags: ['文档', '技术'],
            completedAt: '2023-07-09T16:40:00Z'
          },
          {
            id: '2',
            title: '修复首页布局问题',
            description: '解决在移动设备上首页布局错乱的问题，确保响应式设计正常工作。',
            status: 'in_progress',
            priority: 'urgent',
            assignee: mockUsers[3],
            project: mockProjects[0],
            startDate: '2023-07-09T00:00:00Z',
            dueDate: '2023-07-11T00:00:00Z',
            createdAt: '2023-07-08T14:20:00Z',
            updatedAt: '2023-07-09T10:30:00Z',
            createdBy: mockUsers[0],
            tags: ['前端', 'Bug修复']
          },
          {
            id: '3',
            title: '设计数据库架构',
            description: '根据业务需求设计新功能的数据库表结构和关系模型。',
            status: 'todo',
            priority: 'medium',
            assignee: mockUsers[2],
            project: mockProjects[1],
            startDate: '2023-07-11T00:00:00Z',
            dueDate: '2023-07-15T00:00:00Z',
            createdAt: '2023-07-07T10:00:00Z',
            updatedAt: '2023-07-07T10:00:00Z',
            createdBy: mockUsers[1],
            tags: ['后端', '数据库']
          },
          {
            id: '4',
            title: '用户调研报告',
            description: '收集用户反馈并编写详细的调研报告，提出产品改进建议。',
            status: 'review',
            priority: 'high',
            assignee: mockUsers[4],
            project: mockProjects[2],
            startDate: '2023-07-01T00:00:00Z',
            dueDate: '2023-07-08T00:00:00Z',
            createdAt: '2023-06-30T15:40:00Z',
            updatedAt: '2023-07-08T11:20:00Z',
            createdBy: mockUsers[1],
            tags: ['产品', '调研']
          },
          {
            id: '5',
            title: '集成第三方支付接口',
            description: '按照文档要求集成支付宝和微信支付接口，确保支付流程顺畅。',
            status: 'blocked',
            priority: 'medium',
            assignee: mockUsers[3],
            project: mockProjects[1],
            startDate: '2023-07-03T00:00:00Z',
            dueDate: '2023-07-12T00:00:00Z',
            createdAt: '2023-07-02T09:30:00Z',
            updatedAt: '2023-07-05T16:30:00Z',
            createdBy: mockUsers[0],
            tags: ['后端', '集成']
          },
          {
            id: '6',
            title: '编写单元测试',
            description: '为核心模块编写单元测试，提高代码覆盖率和稳定性。',
            status: 'todo',
            priority: 'low',
            assignee: mockUsers[2],
            project: mockProjects[0],
            startDate: '2023-07-16T00:00:00Z',
            dueDate: '2023-07-20T00:00:00Z',
            createdAt: '2023-07-09T14:15:00Z',
            updatedAt: '2023-07-09T14:15:00Z',
            createdBy: mockUsers[1],
            tags: ['测试', '质量保障']
          },
          {
            id: '7',
            title: '设计新功能原型',
            description: '根据需求文档设计新功能的交互原型和界面设计。',
            status: 'in_progress',
            priority: 'high',
            assignee: mockUsers[4],
            project: mockProjects[2],
            startDate: '2023-07-08T00:00:00Z',
            dueDate: '2023-07-14T00:00:00Z',
            createdAt: '2023-07-07T16:20:00Z',
            updatedAt: '2023-07-10T09:15:00Z',
            createdBy: mockUsers[1],
            tags: ['设计', '原型']
          },
          {
            id: '8',
            title: '部署测试环境',
            description: '搭建新的测试环境，配置CI/CD流程，确保自动化部署。',
            status: 'completed',
            priority: 'medium',
            assignee: mockUsers[2],
            project: mockProjects[1],
            startDate: '2023-06-25T00:00:00Z',
            dueDate: '2023-06-30T00:00:00Z',
            createdAt: '2023-06-24T10:45:00Z',
            updatedAt: '2023-06-29T14:30:00Z',
            createdBy: mockUsers[0],
            tags: ['运维', 'DevOps'],
            completedAt: '2023-06-29T14:30:00Z'
          }
        ];
        
        // 模拟标签数据
        const mockTags = ['文档', '技术', '前端', 'Bug修复', '后端', '数据库', '产品', '调研', '集成', '测试', '质量保障', '设计', '原型', '运维', 'DevOps'];
        
        setTasks(mockTasks);
        setFilteredTasks(mockTasks);
        setUsers(mockUsers);
        setProjects(mockProjects);
        setAvailableTags(mockTags);
        setLoading(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [loading, tasks.length]);

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  // 格式化时间
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // 获取状态样式
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'todo':
        return { backgroundColor: '#e5e7eb', color: '#6b7280', label: '待处理' };
      case 'in_progress':
        return { backgroundColor: '#dbeafe', color: '#1e40af', label: '进行中' };
      case 'review':
        return { backgroundColor: '#fef3c7', color: '#92400e', label: '审核中' };
      case 'completed':
        return { backgroundColor: '#d1fae5', color: '#065f46', label: '已完成' };
      case 'blocked':
        return { backgroundColor: '#fee2e2', color: '#dc2626', label: '已阻塞' };
      default:
        return { backgroundColor: '#f3f4f6', color: '#6b7280', label: status };
    }
  };

  // 获取优先级样式
  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'low':
        return { backgroundColor: '#dbeafe', color: '#3b82f6', label: '低' };
      case 'medium':
        return { backgroundColor: '#fef3c7', color: '#f59e0b', label: '中' };
      case 'high':
        return { backgroundColor: '#fed7aa', color: '#ea580c', label: '高' };
      case 'urgent':
        return { backgroundColor: '#fee2e2', color: '#ef4444', label: '紧急' };
      default:
        return { backgroundColor: '#f3f4f6', color: '#6b7280', label: priority };
    }
  };

  // 检查任务是否逾期
  const isOverdue = (dueDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    return due < today;
  };

  // 获取日期距离现在的天数
  const getDaysUntil = (dueDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading) {
    return (
      <Layout onLogout={handleLogout}>
        <div style={{
          height: '50vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Spinner size="large" />
        </div>
      </Layout>
    );
  }

  // 计算各状态任务数量
  const statusCounts = {
    todo: tasks.filter(task => task.status === 'todo').length,
    in_progress: tasks.filter(task => task.status === 'in_progress').length,
    review: tasks.filter(task => task.status === 'review').length,
    completed: tasks.filter(task => task.status === 'completed').length,
    blocked: tasks.filter(task => task.status === 'blocked').length
  };

  // 计算逾期任务数量
  const overdueCount = tasks.filter(task => task.status !== 'completed' && isOverdue(task.dueDate)).length;

  // 计算高优先级和紧急任务数量
  const highPriorityCount = tasks.filter(task => task.status !== 'completed' && (task.priority === 'high' || task.priority === 'urgent')).length;

  return (
    <Layout onLogout={handleLogout}>
      <div>
        {/* 页面标题和操作按钮 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <Typography variant="h3">任务管理</Typography>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Button variant="ghost" icon={<DownloadIcon />}>导出</Button>
            <Button variant="ghost" icon={<UploadIcon />}>导入</Button>
            {selectedTasks.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" icon={<MoreHorizontalIcon />}>批量操作</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleBulkAction('change_status', 'todo')}>标记为待处理</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleBulkAction('change_status', 'in_progress')}>标记为进行中</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleBulkAction('change_status', 'review')}>标记为审核中</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleBulkAction('change_status', 'completed')}>标记为已完成</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleBulkAction('delete')} style={{ color: '#ef4444' }}>删除选中</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <Button onClick={openCreateDialog} icon={<PlusIcon />}>新建任务</Button>
          </div>
        </div>

        {/* 统计卡片 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '1rem',
          marginBottom: '2rem',
          '@media (min-width: 768px)': {
            gridTemplateColumns: '1fr 1fr 1fr'
          }
        }}>
          <Card style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <Typography variant="body2" color="secondary">逾期任务</Typography>
                <Typography variant="h3" style={{ marginTop: '0.25rem', color: '#ef4444' }}>{overdueCount}</Typography>
              </div>
              <AlertCircleIcon size={24} color="#ef4444" />
            </div>
          </Card>
          <Card style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <Typography variant="body2" color="secondary">高优先级任务</Typography>
                <Typography variant="h3" style={{ marginTop: '0.25rem', color: '#ea580c' }}>{highPriorityCount}</Typography>
              </div>
              <FlagIcon size={24} color="#ea580c" />
            </div>
          </Card>
          <Card style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <Typography variant="body2" color="secondary">总任务数</Typography>
                <Typography variant="h3" style={{ marginTop: '0.25rem' }}>{tasks.length}</Typography>
              </div>
              <CheckSquareIcon size={24} />
            </div>
          </Card>
        </div>

        {/* 标签页 */}
        <Tabs defaultValue="all" value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList>
            <TabsTrigger value="all">全部 ({tasks.length})</TabsTrigger>
            <TabsTrigger value="todo">待处理 ({statusCounts.todo})</TabsTrigger>
            <TabsTrigger value="in_progress">进行中 ({statusCounts.in_progress})</TabsTrigger>
            <TabsTrigger value="review">审核中 ({statusCounts.review})</TabsTrigger>
            <TabsTrigger value="completed">已完成 ({statusCounts.completed})</TabsTrigger>
            <TabsTrigger value="blocked">已阻塞 ({statusCounts.blocked})</TabsTrigger>
          </TabsList>

          <TabsContent value={selectedTab} style={{ marginTop: '1.5rem' }}>
            {/* 搜索和筛选 */}
            <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: '1rem',
                '@media (min-width: 768px)': {
                  gridTemplateColumns: '2fr 1fr 1fr 1fr'
                }
              }}>
                <div style={{ position: 'relative' }}>
                  <SearchIcon style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
                  <Input
                    placeholder="搜索任务标题、描述或标签"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ paddingLeft: '2.5rem', width: '100%' }}
                  />
                </div>
                <Select
                  value={statusFilter}
                  onOptionSelect={(e) => setStatusFilter(e.selectedOptions[0]?.value || 'all')}
                >
                  <SelectItem value="all" text="全部状态" />
                  <SelectItem value="todo" text="待处理" />
                  <SelectItem value="in_progress" text="进行中" />
                  <SelectItem value="review" text="审核中" />
                  <SelectItem value="completed" text="已完成" />
                  <SelectItem value="blocked" text="已阻塞" />
                </Select>
                <Select
                  value={priorityFilter}
                  onOptionSelect={(e) => setPriorityFilter(e.selectedOptions[0]?.value || 'all')}
                >
                  <SelectItem value="all" text="全部优先级" />
                  <SelectItem value="low" text="低" />
                  <SelectItem value="medium" text="中" />
                  <SelectItem value="high" text="高" />
                  <SelectItem value="urgent" text="紧急" />
                </Select>
                <Select
                  value={assigneeFilter}
                  onOptionSelect={(e) => setAssigneeFilter(e.selectedOptions[0]?.value || 'all')}
                >
                  <SelectItem value="all" text="全部负责人" />
                  {users.map(user => (
                    <SelectItem key={user.id} value={user.id} text={user.fullName} />
                  ))}
                </Select>
                <Select
                  value={projectFilter}
                  onOptionSelect={(e) => setProjectFilter(e.selectedOptions[0]?.value || 'all')}
                  style={{ '@media (min-width: 768px)': { gridColumn: '1 / -1' } }}
                >
                  <SelectItem value="all" text="全部项目" />
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id} text={`${project.name} (${project.code})`} />
                  ))}
                </Select>
              </div>
            </Card>

            {/* 任务列表表格 */}
            <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead style={{ width: '40px' }}>
                      <Checkbox
                        checked={selectedTasks.length === filteredTasks.length && filteredTasks.length > 0}
                        indeterminate={selectedTasks.length > 0 && selectedTasks.length < filteredTasks.length}
                        onChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead>任务名称</TableHead>
                    <TableHead style={{ cursor: 'pointer' }} onClick={() => handleSort('dueDate')}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <CalendarIcon size={16} />
                        截止日期
                        {sortField === 'dueDate' && (sortOrder === 'asc' ? <ChevronUpIcon size={16} /> : <ChevronDownIcon size={16} />)}
                      </div>
                    </TableHead>
                    <TableHead>负责人</TableHead>
                    <TableHead>项目</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead style={{ cursor: 'pointer' }} onClick={() => handleSort('priority')}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FlagIcon size={16} />
                        优先级
                        {sortField === 'priority' && (sortOrder === 'asc' ? <ChevronUpIcon size={16} /> : <ChevronDownIcon size={16} />)}
                      </div>
                    </TableHead>
                    <TableHead>标签</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedTasks.length > 0 ? (
                    paginatedTasks.map(task => {
                      const statusStyle = getStatusStyle(task.status);
                      const priorityStyle = getPriorityStyle(task.priority);
                      const daysUntil = getDaysUntil(task.dueDate);
                      const isTaskOverdue = isOverdue(task.dueDate) && task.status !== 'completed';
                      return (
                        <TableRow key={task.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedTasks.includes(task.id)}
                              onChange={() => handleSelectTask(task.id)}
                            />
                          </TableCell>
                          <TableCell>
                            <div style={{ cursor: 'pointer' }} onClick={() => openTaskDetail(task)}>
                              <Typography variant="body1" fontWeight={task.status === 'completed' ? 'normal' : 'bold'}>
                                {task.title}
                              </Typography>
                              <Typography variant="body2" color="secondary" style={{ marginTop: '0.25rem' }}>
                                {task.description.length > 100 ? `${task.description.substring(0, 100)}...` : task.description}
                              </Typography>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div style={{ cursor: 'pointer' }} onClick={() => openTaskDetail(task)}>
                              <Typography variant={isTaskOverdue ? 'body1' : 'body1'} 
                                style={{ color: isTaskOverdue ? '#ef4444' : 'inherit' }}
                              >
                                {formatDate(task.dueDate)}
                              </Typography>
                              {task.status !== 'completed' && (
                                <Typography variant="body2" color={isTaskOverdue ? '#ef4444' : 'secondary'}>
                                  {daysUntil < 0 ? `逾期 ${Math.abs(daysUntil)} 天` : 
                                   daysUntil === 0 ? '今天到期' : 
                                   daysUntil === 1 ? '明天到期' : 
                                   `还有 ${daysUntil} 天`}
                                </Typography>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {task.assignee ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Avatar name={task.assignee.fullName} src={task.assignee.avatar} size={24} />
                                <Typography>{task.assignee.fullName}</Typography>
                              </div>
                            ) : (
                              <Typography variant="body2" color="secondary">未分配</Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            {task.project ? (
                              <Typography>{task.project.name}</Typography>
                            ) : (
                              <Typography variant="body2" color="secondary">无项目</Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge style={{ backgroundColor: statusStyle.backgroundColor, color: statusStyle.color }}>
                              {statusStyle.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge style={{ backgroundColor: priorityStyle.backgroundColor, color: priorityStyle.color }}>
                              {priorityStyle.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                              {task.tags?.map(tag => (
                                <Badge key={tag} variant="outline" size="small">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <Tooltip content="查看详情">
                                <Button variant="ghost" size="small" onClick={() => openTaskDetail(task)}>
                                  <FileTextIcon size={16} />
                                </Button>
                              </Tooltip>
                              <Tooltip content="编辑">
                                <Button variant="ghost" size="small" onClick={() => openEditDialog(task)}>
                                  <EditIcon size={16} />
                                </Button>
                              </Tooltip>
                              <Tooltip content="删除">
                                <Button variant="ghost" size="small" onClick={() => openDeleteDialog(task)}>
                                  <TrashIcon size={16} />
                                </Button>
                              </Tooltip>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} style={{ textAlign: 'center', padding: '2rem' }}>
                        <Typography>No tasks found</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* 分页控件 */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <Typography variant="body2" color="secondary">
                显示 {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredTasks.length)} 条，共 {filteredTasks.length} 条
              </Typography>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Button
                  variant="ghost"
                  size="small"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  上一页
                </Button>
                <Typography variant="body2">
                  {currentPage} / {totalPages || 1}
                </Typography>
                <Button
                  variant="ghost"
                  size="small"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages || totalPages === 0}
                >
                  下一页
                </Button>
                <Select
                  value={pageSize.toString()}
                  onOptionSelect={(e) => setPageSize(Number(e.selectedOptions[0]?.value))}
                  style={{ width: '100px' }}
                >
                  <SelectItem value="5" text="5条/页" />
                  <SelectItem value="10" text="10条/页" />
                  <SelectItem value="20" text="20条/页" />
                  <SelectItem value="50" text="50条/页" />
                </Select>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* 创建任务对话框 */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent style={{ maxWidth: '800px' }}>
            <DialogHeader>
              <DialogTitle>新建任务</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', marginTop: '1rem' }}>
              <TextField
                name="title"
                value={formData.title}
                onChange={handleFormChange}
                label="任务标题"
                placeholder="请输入任务标题"
                required
              />
              
              <TextField
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                label="任务描述"
                placeholder="请输入任务描述"
                multiline
                rows={4}
              />
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                <div>
                  <Label htmlFor="status">任务状态</Label>
                  <Select
                    id="status"
                    name="status"
                    value={formData.status}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, status: e.selectedOptions[0]?.value as 'todo' | 'in_progress' | 'review' | 'completed' | 'blocked' }))}
                  >
                    <SelectItem value="todo" text="待处理" />
                    <SelectItem value="in_progress" text="进行中" />
                    <SelectItem value="review" text="审核中" />
                    <SelectItem value="completed" text="已完成" />
                    <SelectItem value="blocked" text="已阻塞" />
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="priority">优先级</Label>
                  <Select
                    id="priority"
                    name="priority"
                    value={formData.priority}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, priority: e.selectedOptions[0]?.value as 'low' | 'medium' | 'high' | 'urgent' }))}
                  >
                    <SelectItem value="low" text="低" />
                    <SelectItem value="medium" text="中" />
                    <SelectItem value="high" text="高" />
                    <SelectItem value="urgent" text="紧急" />
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="assigneeId">负责人</Label>
                  <Select
                    id="assigneeId"
                    name="assigneeId"
                    value={formData.assigneeId || ''}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, assigneeId: e.selectedOptions[0]?.value }))}
                  >
                    <SelectItem value="" text="未分配" />
                    {users.map(user => (
                      <SelectItem key={user.id} value={user.id} text={user.fullName} />
                    ))}
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="projectId">所属项目</Label>
                  <Select
                    id="projectId"
                    name="projectId"
                    value={formData.projectId || ''}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, projectId: e.selectedOptions[0]?.value }))}
                  >
                    <SelectItem value="" text="无项目" />
                    {projects.map(project => (
                      <SelectItem key={project.id} value={project.id} text={`${project.name} (${project.code})`} />
                    ))}
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="startDate">开始日期</Label>
                  <input
                    type="date"
                    id="startDate"
                    name="startDate"
                    value={formData.startDate}
                    onChange={(e) => handleDateChange('startDate', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>
                
                <div>
                  <Label htmlFor="dueDate">截止日期</Label>
                  <input
                    type="date"
                    id="dueDate"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={(e) => handleDateChange('dueDate', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>
              </div>
              
              <div>
                <Label>标签</Label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem', marginBottom: '1rem' }}>
                  {availableTags.map(tag => (
                    <Badge
                      key={tag}
                      variant={formData.tags?.includes(tag) ? "filled" : "outline"}
                      onClick={() => handleTagChange(tag)}
                      style={{ cursor: 'pointer' }}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <TextField
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="输入新标签"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                  />
                  <Button onClick={handleAddTag} disabled={!newTag || availableTags.includes(newTag)}>
                    添加标签
                  </Button>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsCreateDialogOpen(false)}>取消</Button>
              <Button onClick={handleCreateTask} disabled={!formData.title || !formData.startDate || !formData.dueDate}>
                创建任务
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 编辑任务对话框 */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent style={{ maxWidth: '800px' }}>
            <DialogHeader>
              <DialogTitle>编辑任务</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', marginTop: '1rem' }}>
              <TextField
                name="title"
                value={formData.title}
                onChange={handleFormChange}
                label="任务标题"
                placeholder="请输入任务标题"
                required
              />
              
              <TextField
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                label="任务描述"
                placeholder="请输入任务描述"
                multiline
                rows={4}
              />
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                <div>
                  <Label htmlFor="edit-status">任务状态</Label>
                  <Select
                    id="edit-status"
                    name="status"
                    value={formData.status}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, status: e.selectedOptions[0]?.value as 'todo' | 'in_progress' | 'review' | 'completed' | 'blocked' }))}
                  >
                    <SelectItem value="todo" text="待处理" />
                    <SelectItem value="in_progress" text="进行中" />
                    <SelectItem value="review" text="审核中" />
                    <SelectItem value="completed" text="已完成" />
                    <SelectItem value="blocked" text="已阻塞" />
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="edit-priority">优先级</Label>
                  <Select
                    id="edit-priority"
                    name="priority"
                    value={formData.priority}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, priority: e.selectedOptions[0]?.value as 'low' | 'medium' | 'high' | 'urgent' }))}
                  >
                    <SelectItem value="low" text="低" />
                    <SelectItem value="medium" text="中" />
                    <SelectItem value="high" text="高" />
                    <SelectItem value="urgent" text="紧急" />
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="edit-assigneeId">负责人</Label>
                  <Select
                    id="edit-assigneeId"
                    name="assigneeId"
                    value={formData.assigneeId || ''}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, assigneeId: e.selectedOptions[0]?.value }))}
                  >
                    <SelectItem value="" text="未分配" />
                    {users.map(user => (
                      <SelectItem key={user.id} value={user.id} text={user.fullName} />
                    ))}
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="edit-projectId">所属项目</Label>
                  <Select
                    id="edit-projectId"
                    name="projectId"
                    value={formData.projectId || ''}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, projectId: e.selectedOptions[0]?.value }))}
                  >
                    <SelectItem value="" text="无项目" />
                    {projects.map(project => (
                      <SelectItem key={project.id} value={project.id} text={`${project.name} (${project.code})`} />
                    ))}
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="edit-startDate">开始日期</Label>
                  <input
                    type="date"
                    id="edit-startDate"
                    name="startDate"
                    value={formData.startDate}
                    onChange={(e) => handleDateChange('startDate', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>
                
                <div>
                  <Label htmlFor="edit-dueDate">截止日期</Label>
                  <input
                    type="date"
                    id="edit-dueDate"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={(e) => handleDateChange('dueDate', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>
              </div>
              
              <div>
                <Label>标签</Label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem', marginBottom: '1rem' }}>
                  {availableTags.map(tag => (
                    <Badge
                      key={tag}
                      variant={formData.tags?.includes(tag) ? "filled" : "outline"}
                      onClick={() => handleTagChange(tag)}
                      style={{ cursor: 'pointer' }}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <TextField
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="输入新标签"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                  />
                  <Button onClick={handleAddTag} disabled={!newTag || availableTags.includes(newTag)}>
                    添加标签
                  </Button>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)}>取消</Button>
              <Button onClick={handleUpdateTask} disabled={!formData.title || !formData.startDate || !formData.dueDate}>
                保存修改
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 删除任务对话框 */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>确认删除</DialogTitle>
            </DialogHeader>
            <div style={{ marginTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <AlertCircleIcon size={24} color="#ef4444" />
                <Typography variant="body1">
                  您确定要删除任务 <strong>{currentTask?.title}</strong> 吗？此操作无法撤销。
                </Typography>
              </div>
              <Typography variant="body2" color="secondary">
                删除任务将同时删除与该任务相关的所有数据，请谨慎操作。
              </Typography>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)}>取消</Button>
              <Button variant="destructive" onClick={handleDeleteTask}>删除</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 任务详情对话框 */}
        {currentTask && (
          <Dialog open={isTaskDetailOpen} onOpenChange={setIsTaskDetailOpen}>
            <DialogContent style={{ maxWidth: '900px' }}>
              <DialogHeader>
                <DialogTitle>{currentTask.title}</DialogTitle>
              </DialogHeader>
              <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                  <Badge style={{
                    backgroundColor: getStatusStyle(currentTask.status).backgroundColor,
                    color: getStatusStyle(currentTask.status).color,
                    fontSize: '14px'
                  }}>
                    {getStatusStyle(currentTask.status).label}
                  </Badge>
                  <Badge style={{
                    backgroundColor: getPriorityStyle(currentTask.priority).backgroundColor,
                    color: getPriorityStyle(currentTask.priority).color,
                    fontSize: '14px'
                  }}>
                    {getPriorityStyle(currentTask.priority).label}优先级
                  </Badge>
                  {currentTask.tags?.map(tag => (
                    <Badge key={tag} variant="outline" fontSize="14px">
                      {tag}
                    </Badge>
                  ))}
                </div>
                
                <div style={{ marginBottom: '2rem' }}>
                  <Typography variant="h6" style={{ marginBottom: '0.5rem' }}>任务描述</Typography>
                  <Typography variant="body1" style={{ lineHeight: '1.8' }}>
                    {currentTask.description || '无描述'}
                  </Typography>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', marginBottom: '2rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                  <div>
                    <Typography variant="h6" style={{ marginBottom: '1rem' }}>基本信息</Typography>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div>
                        <Typography variant="body2" color="secondary">创建时间</Typography>
                        <Typography>{formatDateTime(currentTask.createdAt)}</Typography>
                      </div>
                      <div>
                        <Typography variant="body2" color="secondary">创建人</Typography>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Avatar name={currentTask.createdBy.fullName} src={currentTask.createdBy.avatar} size={24} />
                          <Typography>{currentTask.createdBy.fullName}</Typography>
                        </div>
                      </div>
                      <div>
                        <Typography variant="body2" color="secondary">更新时间</Typography>
                        <Typography>{formatDateTime(currentTask.updatedAt)}</Typography>
                      </div>
                      {currentTask.completedAt && (
                        <div>
                          <Typography variant="body2" color="secondary">完成时间</Typography>
                          <Typography>{formatDateTime(currentTask.completedAt)}</Typography>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <Typography variant="h6" style={{ marginBottom: '1rem' }}>时间安排</Typography>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div>
                        <Typography variant="body2" color="secondary">开始日期</Typography>
                        <Typography>{formatDate(currentTask.startDate)}</Typography>
                      </div>
                      <div>
                        <Typography variant="body2" color="secondary">截止日期</Typography>
                        <Typography>
                          {formatDate(currentTask.dueDate)}
                          {currentTask.status !== 'completed' && (
                            <span style={{ marginLeft: '0.5rem' }}>
                              {isOverdue(currentTask.dueDate) ? (
                                <Badge style={{ backgroundColor: '#fee2e2', color: '#ef4444' }}>
                                  逾期 {Math.abs(getDaysUntil(currentTask.dueDate))} 天
                                </Badge>
                              ) : (
                                <Badge style={{ backgroundColor: '#d1fae5', color: '#065f46' }}>
                                  还有 {getDaysUntil(currentTask.dueDate)} 天
                                </Badge>
                              )}
                            </span>
                          )}
                        </Typography>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', marginBottom: '2rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                  {currentTask.assignee && (
                    <div>
                      <Typography variant="h6" style={{ marginBottom: '1rem' }}>负责人</Typography>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <Avatar name={currentTask.assignee.fullName} src={currentTask.assignee.avatar} size={48} />
                        <div>
                          <Typography variant="body1" fontWeight="bold">{currentTask.assignee.fullName}</Typography>
                          <Typography variant="body2" color="secondary">{currentTask.assignee.email}</Typography>
                          <Typography variant="body2" color="secondary">{currentTask.assignee.role}</Typography>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {currentTask.project && (
                    <div>
                      <Typography variant="h6" style={{ marginBottom: '1rem' }}>所属项目</Typography>
                      <div>
                        <Typography variant="body1" fontWeight="bold">{currentTask.project.name}</Typography>
                        <Typography variant="body2" color="secondary">项目编号: {currentTask.project.code}</Typography>
                        <Typography variant="body2" color="secondary">项目状态: {getStatusStyle(currentTask.project.status).label}</Typography>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setIsTaskDetailOpen(false)}>关闭</Button>
                <Button variant="outline" onClick={() => {
                  setIsTaskDetailOpen(false);
                  setTimeout(() => openEditDialog(currentTask), 300);
                }}>编辑任务</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </Layout>
  );
};

export default TasksPage;