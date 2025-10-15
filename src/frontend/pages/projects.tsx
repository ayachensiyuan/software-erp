import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '../src/components/Layout';
import {
  Card,
  Typography,
  Button,
  ActivityIndicator,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
  Badge,
  Avatar,
  TextField,
  Dropdown,
  DropdownItem,
  DropdownTrigger,
  DropdownMenu,
  Select,
  SelectItem,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Textarea,
  ProgressBar
} from '@fluentui/react-components';
import {
  SearchIcon,
  PlusIcon,
  FilterIcon,
  MoreHorizontalIcon,
  ChevronDownIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  ClockIcon,
  FileTextIcon,
  UsersIcon,
  CalendarIcon,
  DollarSignIcon
} from '@fluentui/react-icons';
import { projectAPI } from '../src/services/apiService';

// 项目类型定义
interface Project {
  id: string;
  name: string;
  description: string;
  status: 'planning' | 'active' | 'completed' | 'on_hold' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  budget?: number;
  startDate: string;
  endDate?: string;
  progress: number;
  manager: {
    id: string;
    name: string;
    avatar?: string;
  };
  teamMembers: Array<{
    id: string;
    name: string;
    avatar?: string;
    role: string;
  }>;
  tasks?: number;
  completedTasks?: number;
  createdAt: string;
  updatedAt: string;
}

const ProjectsPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    status: 'planning' as Project['status'],
    priority: 'medium' as Project['priority'],
    budget: 0,
    startDate: '',
    endDate: ''
  });

  // 处理登出
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  // 获取项目列表
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = {
        status: statusFilter !== 'all' ? statusFilter : undefined,
        priority: priorityFilter !== 'all' ? priorityFilter : undefined,
        page: currentPage,
        limit: itemsPerPage,
        search: searchQuery
      };
      const response = await projectAPI.getProjects(params);
      setProjects(response.data || []);
      setTotalCount(response.total || 0);
    } catch (error) {
      console.error('获取项目列表失败', error);
    } finally {
      setLoading(false);
    }
  };

  // 创建项目
  const handleCreateProject = async () => {
    try {
      await projectAPI.createProject(newProject);
      setIsCreateOpen(false);
      setNewProject({
        name: '',
        description: '',
        status: 'planning',
        priority: 'medium',
        budget: 0,
        startDate: '',
        endDate: ''
      });
      fetchProjects();
    } catch (error) {
      console.error('创建项目失败', error);
    }
  };

  // 查看项目详情
  const handleViewProject = (project: Project) => {
    setSelectedProject(project);
    setIsDetailOpen(true);
  };

  // 处理分页变化
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // 过滤项目
  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || project.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // 计算分页
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  // 获取状态样式
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'planning':
        return <Badge color="info" shape="rounded">规划中</Badge>;
      case 'active':
        return <Badge color="success" shape="rounded">进行中</Badge>;
      case 'completed':
        return <Badge color="success" shape="rounded">已完成</Badge>;
      case 'on_hold':
        return <Badge color="warning" shape="rounded">暂停</Badge>;
      case 'cancelled':
        return <Badge color="danger" shape="rounded">已取消</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  // 获取优先级样式
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'low':
        return <Badge color="neutral" shape="rounded">低</Badge>;
      case 'medium':
        return <Badge color="info" shape="rounded">中</Badge>;
      case 'high':
        return <Badge color="warning" shape="rounded">高</Badge>;
      case 'urgent':
        return <Badge color="danger" shape="rounded">紧急</Badge>;
      default:
        return <Badge>{priority}</Badge>;
    }
  };

  // 初始加载和筛选条件变化时重新获取数据
  useEffect(() => {
    fetchProjects();
  }, [currentPage, itemsPerPage]);

  // 模拟数据（在API调用失败时使用）
  useEffect(() => {
    if (loading && projects.length === 0) {
      // 模拟API延迟
      const timer = setTimeout(() => {
        const mockProjects: Project[] = [
          {
            id: '1',
            name: '企业官网重构',
            description: '重新设计和开发企业官网，提升用户体验和品牌形象',
            status: 'active',
            priority: 'high',
            budget: 150000,
            startDate: '2023-05-15T09:00:00Z',
            endDate: '2023-07-30T18:00:00Z',
            progress: 65,
            manager: {
              id: '301',
              name: '张三',
              avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
            },
            teamMembers: [
              {
                id: '301',
                name: '张三',
                avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
                role: '项目经理'
              },
              {
                id: '302',
                name: '李四',
                avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
                role: '前端开发'
              },
              {
                id: '303',
                name: '王五',
                avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
                role: '后端开发'
              },
              {
                id: '304',
                name: '赵六',
                avatar: 'https://randomuser.me/api/portraits/women/28.jpg',
                role: 'UI设计师'
              }
            ],
            tasks: 25,
            completedTasks: 16,
            createdAt: '2023-05-10T10:30:00Z',
            updatedAt: '2023-06-02T14:45:00Z'
          },
          {
            id: '2',
            name: '客户关系管理系统开发',
            description: '开发一套完整的客户关系管理系统，包含客户管理、销售跟踪等功能',
            status: 'planning',
            priority: 'urgent',
            budget: 350000,
            startDate: '2023-06-15T09:00:00Z',
            endDate: '2023-12-15T18:00:00Z',
            progress: 10,
            manager: {
              id: '305',
              name: '孙七',
              avatar: 'https://randomuser.me/api/portraits/men/55.jpg'
            },
            teamMembers: [
              {
                id: '305',
                name: '孙七',
                avatar: 'https://randomuser.me/api/portraits/men/55.jpg',
                role: '项目经理'
              },
              {
                id: '306',
                name: '周八',
                avatar: 'https://randomuser.me/api/portraits/women/76.jpg',
                role: '产品经理'
              }
            ],
            tasks: 50,
            completedTasks: 5,
            createdAt: '2023-05-20T09:15:00Z',
            updatedAt: '2023-06-01T11:30:00Z'
          },
          {
            id: '3',
            name: '数据分析平台优化',
            description: '对现有数据分析平台进行性能优化和功能增强',
            status: 'active',
            priority: 'medium',
            budget: 80000,
            startDate: '2023-04-01T09:00:00Z',
            endDate: '2023-06-15T18:00:00Z',
            progress: 85,
            manager: {
              id: '307',
              name: '吴九',
              avatar: 'https://randomuser.me/api/portraits/men/12.jpg'
            },
            teamMembers: [
              {
                id: '307',
                name: '吴九',
                avatar: 'https://randomuser.me/api/portraits/men/12.jpg',
                role: '技术负责人'
              },
              {
                id: '308',
                name: '郑十',
                avatar: 'https://randomuser.me/api/portraits/women/12.jpg',
                role: '数据分析师'
              }
            ],
            tasks: 15,
            completedTasks: 13,
            createdAt: '2023-03-15T16:20:00Z',
            updatedAt: '2023-05-28T10:15:00Z'
          },
          {
            id: '4',
            name: '移动应用开发',
            description: '开发企业级移动应用，支持iOS和Android平台',
            status: 'on_hold',
            priority: 'high',
            budget: 200000,
            startDate: '2023-03-01T09:00:00Z',
            endDate: '2023-09-30T18:00:00Z',
            progress: 40,
            manager: {
              id: '309',
              name: '钱十一',
              avatar: 'https://randomuser.me/api/portraits/men/89.jpg'
            },
            teamMembers: [
              {
                id: '309',
                name: '钱十一',
                avatar: 'https://randomuser.me/api/portraits/men/89.jpg',
                role: '项目经理'
              },
              {
                id: '310',
                name: '李十二',
                avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
                role: '移动端开发'
              }
            ],
            tasks: 30,
            completedTasks: 12,
            createdAt: '2023-02-15T14:00:00Z',
            updatedAt: '2023-05-10T16:30:00Z'
          },
          {
            id: '5',
            name: '内部OA系统升级',
            description: '升级内部办公自动化系统，提升员工工作效率',
            status: 'completed',
            priority: 'medium',
            budget: 120000,
            startDate: '2023-01-01T09:00:00Z',
            endDate: '2023-03-31T18:00:00Z',
            progress: 100,
            manager: {
              id: '311',
              name: '王十三',
              avatar: 'https://randomuser.me/api/portraits/men/22.jpg'
            },
            teamMembers: [
              {
                id: '311',
                name: '王十三',
                avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
                role: '项目经理'
              },
              {
                id: '312',
                name: '张十四',
                avatar: 'https://randomuser.me/api/portraits/women/55.jpg',
                role: '全栈开发'
              }
            ],
            tasks: 20,
            completedTasks: 20,
            createdAt: '2022-12-15T09:00:00Z',
            updatedAt: '2023-03-31T18:00:00Z'
          }
        ];
        setProjects(mockProjects);
        setTotalCount(mockProjects.length);
        setLoading(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [loading, projects.length]);

  if (loading) {
    return (
      <Layout onLogout={handleLogout}>
        <div style={{
          height: '50vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <ActivityIndicator size="large" />
        </div>
      </Layout>
    );
  }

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
          <Typography variant="h3">项目管理</Typography>
          <Button 
            variant="primary" 
            icon={<PlusIcon />} 
            onClick={() => setIsCreateOpen(true)}
          >
            创建项目
          </Button>
        </div>

        {/* 搜索和筛选区域 */}
        <Card style={{
          marginBottom: '2rem',
          padding: '1rem',
          backgroundColor: '#f8f9fa'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '1rem',
            '@media (min-width: 768px)': {
              gridTemplateColumns: '2fr 1fr 1fr',
            }
          }}>
            <TextField
              placeholder="搜索项目名称或描述"
              prefix={<SearchIcon />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Select
              placeholder="状态筛选"
              value={statusFilter}
              onOptionSelect={(e) => setStatusFilter(e.selectedOptions[0]?.value || 'all')}
            >
              <SelectItem value="all" text="全部状态" />
              <SelectItem value="planning" text="规划中" />
              <SelectItem value="active" text="进行中" />
              <SelectItem value="completed" text="已完成" />
              <SelectItem value="on_hold" text="暂停" />
              <SelectItem value="cancelled" text="已取消" />
            </Select>
            <Select
              placeholder="优先级筛选"
              value={priorityFilter}
              onOptionSelect={(e) => setPriorityFilter(e.selectedOptions[0]?.value || 'all')}
            >
              <SelectItem value="all" text="全部优先级" />
              <SelectItem value="low" text="低" />
              <SelectItem value="medium" text="中" />
              <SelectItem value="high" text="高" />
              <SelectItem value="urgent" text="紧急" />
            </Select>
          </div>
        </Card>

        {/* 项目列表 */}
        <Card style={{
          marginBottom: '2rem',
          overflow: 'hidden'
        }}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>项目名称</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>优先级</TableHead>
                <TableHead>进度</TableHead>
                <TableHead>项目经理</TableHead>
                <TableHead>团队成员</TableHead>
                <TableHead>预算</TableHead>
                <TableHead>开始日期</TableHead>
                <TableHead>结束日期</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProjects.length > 0 ? (
                filteredProjects.map((project) => (
                  <TableRow 
                    key={project.id} 
                    style={{
                      cursor: 'pointer',
                      transition: 'background-color 0.2s',
                      '&:hover': {
                        backgroundColor: '#f0f7ff'
                      }
                    }}
                    onClick={() => handleViewProject(project)}
                  >
                    <TableCell style={{ fontWeight: 500 }}>{project.name}</TableCell>
                    <TableCell>{getStatusBadge(project.status)}</TableCell>
                    <TableCell>{getPriorityBadge(project.priority)}</TableCell>
                    <TableCell>
                      <div style={{ width: '100px', marginRight: '1rem' }}>
                        <ProgressBar value={project.progress} />
                      </div>
                      <span>{project.progress}%</span>
                    </TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar name={project.manager.name} src={project.manager.avatar} size="small" />
                        <span style={{ marginLeft: '0.5rem' }}>{project.manager.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                        {/* 显示前3个团队成员的头像 */}
                        {project.teamMembers.slice(0, 3).map((member, index) => (
                          <Avatar 
                            key={member.id} 
                            name={member.name} 
                            src={member.avatar} 
                            size="small" 
                            style={{ marginLeft: index > 0 ? '-8px' : '0', zIndex: 3 - index }}
                          />
                        ))}
                        {/* 如果团队成员超过3个，显示数量 */}
                        {project.teamMembers.length > 3 && (
                          <div style={{
                            position: 'relative',
                            marginLeft: '-8px',
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            backgroundColor: '#6b7280',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '10px',
                            fontWeight: 'bold',
                            border: '2px solid white'
                          }}>
                            +{project.teamMembers.length - 3}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {project.budget ? (
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <DollarSignIcon size={16} style={{ marginRight: '0.25rem' }} />
                          <span>{project.budget.toLocaleString()}</span>
                        </div>
                      ) : (
                        '-' 
                      )}
                    </TableCell>
                    <TableCell>{new Date(project.startDate).toLocaleDateString('zh-CN')}</TableCell>
                    <TableCell>{project.endDate ? new Date(project.endDate).toLocaleDateString('zh-CN') : '-'}</TableCell>
                    <TableCell>
                      <Dropdown>
                        <DropdownTrigger asChild>
                          <Button variant="ghost" icon={<MoreHorizontalIcon />} onClick={(e) => e.stopPropagation()} />
                        </DropdownTrigger>
                        <DropdownMenu>
                          <DropdownItem onClick={(e) => {
                            e.stopPropagation();
                            handleViewProject(project);
                          }}>
                            查看详情
                          </DropdownItem>
                          <DropdownItem onClick={(e) => {
                            e.stopPropagation();
                            // 编辑项目逻辑
                          }}>
                            编辑
                          </DropdownItem>
                          <DropdownItem onClick={(e) => {
                            e.stopPropagation();
                            // 删除项目逻辑
                          }}>
                            删除
                          </DropdownItem>
                        </DropdownMenu>
                      </Dropdown>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={10} style={{ textAlign: 'center', padding: '2rem' }}>
                    <Typography variant="body1" color="secondary">
                      没有找到符合条件的项目
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>

        {/* 分页控件 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Typography variant="body2" color="secondary">
            显示 {Math.min((currentPage - 1) * itemsPerPage + 1, totalCount)} - {Math.min(currentPage * itemsPerPage, totalCount)} 条，共 {totalCount} 条
          </Typography>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <Button
              variant="ghost"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
            >
              上一页
            </Button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              // 简单的分页逻辑，实际项目中可能需要更复杂的分页控件
              let pageNum = i + 1;
              if (totalPages > 5 && currentPage > 3) {
                pageNum = currentPage - 3 + i;
                if (pageNum > totalPages) pageNum = totalPages - 4 + i;
              }
              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? "primary" : "ghost"}
                  onClick={() => handlePageChange(pageNum)}
                  style={{ minWidth: '36px', height: '36px', padding: '0' }}
                >
                  {pageNum}
                </Button>
              );
            })}
            <Button
              variant="ghost"
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => handlePageChange(currentPage + 1)}
            >
              下一页
            </Button>
          </div>
        </div>

        {/* 项目详情对话框 */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent style={{ maxWidth: '900px' }}>
            <DialogHeader>
              <DialogTitle>项目详情</DialogTitle>
            </DialogHeader>
            {selectedProject && (
              <div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <Typography variant="h5">{selectedProject.name}</Typography>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                    {getStatusBadge(selectedProject.status)}
                    {getPriorityBadge(selectedProject.priority)}
                  </div>
                </div>
                
                <div style={{ marginBottom: '1.5rem' }}>
                  <Typography variant="body1" style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
                    描述：
                  </Typography>
                  <Typography variant="body1">
                    {selectedProject.description}
                  </Typography>
                </div>
                
                <div style={{ marginBottom: '1.5rem' }}>
                  <Typography variant="body1" style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
                    进度：
                  </Typography>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <ProgressBar value={selectedProject.progress} style={{ width: '100%' }} />
                    <Typography variant="body1" style={{ minWidth: '40px' }}>
                      {selectedProject.progress}%
                    </Typography>
                  </div>
                  {selectedProject.tasks !== undefined && (
                    <Typography variant="body2" color="secondary" style={{ marginTop: '0.25rem' }}>
                      已完成 {selectedProject.completedTasks} / {selectedProject.tasks} 个任务
                    </Typography>
                  )}
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div>
                    <Typography variant="body2" color="secondary">项目经理</Typography>
                    <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
                      <Avatar name={selectedProject.manager.name} src={selectedProject.manager.avatar} size="small" />
                      <span style={{ marginLeft: '0.5rem' }}>{selectedProject.manager.name}</span>
                    </div>
                  </div>
                  <div>
                    <Typography variant="body2" color="secondary">团队成员</Typography>
                    <div style={{ display: 'flex', flexWrap: 'wrap', marginTop: '0.25rem', gap: '0.5rem' }}>
                      {selectedProject.teamMembers.map((member) => (
                        <div key={member.id} style={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar name={member.name} src={member.avatar} size="small" />
                          <span style={{ marginLeft: '0.25rem' }}>{member.name} ({member.role})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {selectedProject.budget && (
                    <div>
                      <Typography variant="body2" color="secondary">预算</Typography>
                      <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
                        <DollarSignIcon size={16} style={{ marginRight: '0.25rem' }} />
                        <Typography variant="body1">{selectedProject.budget.toLocaleString()}</Typography>
                      </div>
                    </div>
                  )}
                  <div>
                    <Typography variant="body2" color="secondary">开始日期</Typography>
                    <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
                      <CalendarIcon size={16} style={{ marginRight: '0.25rem' }} />
                      <Typography variant="body1">{new Date(selectedProject.startDate).toLocaleDateString('zh-CN')}</Typography>
                    </div>
                  </div>
                  {selectedProject.endDate && (
                    <div>
                      <Typography variant="body2" color="secondary">结束日期</Typography>
                      <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
                        <CalendarIcon size={16} style={{ marginRight: '0.25rem' }} />
                        <Typography variant="body1">{new Date(selectedProject.endDate).toLocaleDateString('zh-CN')}</Typography>
                      </div>
                    </div>
                  )}
                  <div>
                    <Typography variant="body2" color="secondary">创建时间</Typography>
                    <Typography variant="body1">{new Date(selectedProject.createdAt).toLocaleString('zh-CN')}</Typography>
                  </div>
                  <div>
                    <Typography variant="body2" color="secondary">更新时间</Typography>
                    <Typography variant="body1">{new Date(selectedProject.updatedAt).toLocaleString('zh-CN')}</Typography>
                  </div>
                </div>
                
                <div style={{ marginTop: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <Typography variant="h6">任务列表</Typography>
                    <Button variant="ghost" size="small">查看全部</Button>
                  </div>
                  <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    {/* 任务列表 - 简化版 */}
                    {selectedProject.tasks && selectedProject.tasks > 0 ? (
                      <div style={{ display: 'grid', gap: '0.5rem' }}>
                        {Array.from({ length: Math.min(5, selectedProject.tasks) }, (_, i) => (
                          <Card key={i} style={{ padding: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="body1">
                                任务 {i + 1}: {['需求分析', 'UI设计', '前端开发', '后端开发', '测试部署'][i % 5]}
                              </Typography>
                              <Badge color={i % 3 === 0 ? 'success' : i % 3 === 1 ? 'warning' : 'info'}>
                                {i % 3 === 0 ? '已完成' : i % 3 === 1 ? '进行中' : '待处理'}
                              </Badge>
                            </div>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <Typography variant="body2" color="secondary">暂无任务</Typography>
                    )}
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsDetailOpen(false)}>
                关闭
              </Button>
              <Button variant="primary">
                更新项目
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 创建项目对话框 */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent style={{ maxWidth: '600px' }}>
            <DialogHeader>
              <DialogTitle>创建新项目</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'grid', gap: '1rem', marginBottom: '1rem' }}>
              <TextField
                label="项目名称"
                required
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
              />
              <Textarea
                label="项目描述"
                required
                rows={4}
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              />
              <Select
                label="项目状态"
                placeholder="选择状态"
                value={newProject.status}
                onOptionSelect={(e) => setNewProject({ ...newProject, status: e.selectedOptions[0]?.value as Project['status'] || 'planning' })}
              >
                <SelectItem value="planning" text="规划中" />
                <SelectItem value="active" text="进行中" />
                <SelectItem value="completed" text="已完成" />
                <SelectItem value="on_hold" text="暂停" />
                <SelectItem value="cancelled" text="已取消" />
              </Select>
              <Select
                label="优先级"
                placeholder="选择优先级"
                value={newProject.priority}
                onOptionSelect={(e) => setNewProject({ ...newProject, priority: e.selectedOptions[0]?.value as Project['priority'] || 'medium' })}
              >
                <SelectItem value="low" text="低" />
                <SelectItem value="medium" text="中" />
                <SelectItem value="high" text="高" />
                <SelectItem value="urgent" text="紧急" />
              </Select>
              <TextField
                label="预算"
                type="number"
                value={newProject.budget || ''}
                onChange={(e) => setNewProject({ ...newProject, budget: parseFloat(e.target.value) || 0 })}
                prefix={<DollarSignIcon size={16} />}
              />
              <TextField
                label="开始日期"
                type="date"
                required
                value={newProject.startDate}
                onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
              />
              <TextField
                label="结束日期"
                type="date"
                value={newProject.endDate}
                onChange={(e) => setNewProject({ ...newProject, endDate: e.target.value })}
              />
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>
                取消
              </Button>
              <Button variant="primary" onClick={handleCreateProject}>
                创建
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default ProjectsPage;