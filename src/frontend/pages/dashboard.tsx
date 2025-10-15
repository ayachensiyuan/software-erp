import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '../src/components/Layout';
import {
  Card,
  Typography,
  Button,
  Avatar,
  Badge,
  Chip,
  ProgressBar,
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  Tooltip,
  Separator,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  DropdownSeparator,
  ActivityIndicator
} from '@fluentui/react-components';
import {
  BellIcon,
  CalendarIcon,
  ClockIcon,
  FileTextIcon,
  HomeIcon,
  MessageSquareIcon,
  PieChartIcon,
  SettingsIcon,
  TicketIcon,
  UsersIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ChevronRightIcon,
  PlusIcon,
  MoreHorizontalIcon,
  SearchIcon
} from '@fluentui/react-icons';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { analyticsAPI } from '../src/services/apiService';

// 定义统计数据接口
interface DashboardStats {
  totalTickets: number;
  openTickets: number;
  pendingTickets: number;
  closedTickets: number;
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  onHoldProjects: number;
  totalClients: number;
  totalUsers: number;
  totalContracts: number;
  activeContracts: number;
}

// 定义图表数据接口
interface ChartData {
  name: string;
  value: number;
  color?: string;
}

// 定义工单接口
interface Ticket {
  id: string;
  title: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'pending' | 'closed' | 'resolved';
  createdDate: string;
  dueDate: string;
  assignee: {
    id: string;
    name: string;
    avatar?: string;
  };
  client: {
    id: string;
    name: string;
  };
}

// 定义项目接口
interface Project {
  id: string;
  name: string;
  status: 'active' | 'completed' | 'onHold' | 'planning';
  progress: number;
  startDate: string;
  endDate: string;
  manager: {
    id: string;
    name: string;
    avatar?: string;
  };
  budget: number;
}

const DashboardPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalTickets: 0,
    openTickets: 0,
    pendingTickets: 0,
    closedTickets: 0,
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    onHoldProjects: 0,
    totalClients: 0,
    totalUsers: 0,
    totalContracts: 0,
    activeContracts: 0
  });
  const [recentTickets, setRecentTickets] = useState<Ticket[]>([]);
  const [activeProjects, setActiveProjects] = useState<Project[]>([]);
  const [ticketTrendData, setTicketTrendData] = useState<ChartData[]>([]);
  const [ticketStatusData, setTicketStatusData] = useState<ChartData[]>([]);
  const [projectStatusData, setProjectStatusData] = useState<ChartData[]>([]);
  const [timeRange, setTimeRange] = useState('week'); // 'week', 'month', 'quarter'
  const [notifications, setNotifications] = useState<{
    id: string;
    title: string;
    message: string;
    type: 'info' | 'warning' | 'success' | 'error';
    time: string;
    read: boolean;
  }[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // 处理登出
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  // 获取仪表盘数据
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 模拟API调用
      // const response = await analyticsAPI.getDashboardData({ timeRange });
      
      // 模拟统计数据
      const mockStats: DashboardStats = {
        totalTickets: 128,
        openTickets: 32,
        pendingTickets: 18,
        closedTickets: 78,
        totalProjects: 42,
        activeProjects: 28,
        completedProjects: 12,
        onHoldProjects: 2,
        totalClients: 76,
        totalUsers: 35,
        totalContracts: 52,
        activeContracts: 45
      };
      
      // 模拟最近工单数据
      const mockTickets: Ticket[] = [
        {
          id: 'TK-001',
          title: '系统登录异常',
          priority: 'high',
          status: 'open',
          createdDate: '2023-07-15T09:30:00Z',
          dueDate: '2023-07-16T18:00:00Z',
          assignee: {
            id: 'USR-001',
            name: '张三',
            avatar: 'https://via.placeholder.com/150?text=张三'
          },
          client: {
            id: 'CLT-001',
            name: '示例科技有限公司'
          }
        },
        {
          id: 'TK-002',
          title: '数据导出功能异常',
          priority: 'medium',
          status: 'pending',
          createdDate: '2023-07-15T11:45:00Z',
          dueDate: '2023-07-17T18:00:00Z',
          assignee: {
            id: 'USR-002',
            name: '李四',
            avatar: 'https://via.placeholder.com/150?text=李四'
          },
          client: {
            id: 'CLT-002',
            name: '创新科技有限公司'
          }
        },
        {
          id: 'TK-003',
          title: '添加新的报表功能',
          priority: 'low',
          status: 'open',
          createdDate: '2023-07-14T14:20:00Z',
          dueDate: '2023-07-20T18:00:00Z',
          assignee: {
            id: 'USR-003',
            name: '王五',
            avatar: 'https://via.placeholder.com/150?text=王五'
          },
          client: {
            id: 'CLT-003',
            name: '未来科技有限公司'
          }
        },
        {
          id: 'TK-004',
          title: '系统性能优化',
          priority: 'urgent',
          status: 'open',
          createdDate: '2023-07-14T16:10:00Z',
          dueDate: '2023-07-16T12:00:00Z',
          assignee: {
            id: 'USR-001',
            name: '张三',
            avatar: 'https://via.placeholder.com/150?text=张三'
          },
          client: {
            id: 'CLT-001',
            name: '示例科技有限公司'
          }
        },
        {
          id: 'TK-005',
          title: '用户权限问题',
          priority: 'medium',
          status: 'closed',
          createdDate: '2023-07-13T10:05:00Z',
          dueDate: '2023-07-14T18:00:00Z',
          assignee: {
            id: 'USR-004',
            name: '赵六',
            avatar: 'https://via.placeholder.com/150?text=赵六'
          },
          client: {
            id: 'CLT-004',
            name: '智慧科技有限公司'
          }
        }
      ];
      
      // 模拟活跃项目数据
      const mockProjects: Project[] = [
        {
          id: 'PRJ-001',
          name: '企业资源管理系统升级',
          status: 'active',
          progress: 68,
          startDate: '2023-06-10T00:00:00Z',
          endDate: '2023-08-15T00:00:00Z',
          manager: {
            id: 'USR-001',
            name: '张三',
            avatar: 'https://via.placeholder.com/150?text=张三'
          },
          budget: 150000
        },
        {
          id: 'PRJ-002',
          name: '客户关系管理系统开发',
          status: 'active',
          progress: 42,
          startDate: '2023-07-01T00:00:00Z',
          endDate: '2023-09-30T00:00:00Z',
          manager: {
            id: 'USR-002',
            name: '李四',
            avatar: 'https://via.placeholder.com/150?text=李四'
          },
          budget: 250000
        },
        {
          id: 'PRJ-003',
          name: '数据分析平台搭建',
          status: 'active',
          progress: 35,
          startDate: '2023-07-05T00:00:00Z',
          endDate: '2023-10-15T00:00:00Z',
          manager: {
            id: 'USR-003',
            name: '王五',
            avatar: 'https://via.placeholder.com/150?text=王五'
          },
          budget: 180000
        }
      ];
      
      // 模拟工单趋势数据
      const mockTicketTrendData = [
        { name: '周一', value: 15 },
        { name: '周二', value: 12 },
        { name: '周三', value: 18 },
        { name: '周四', value: 25 },
        { name: '周五', value: 20 },
        { name: '周六', value: 8 },
        { name: '周日', value: 5 }
      ];
      
      // 模拟工单状态数据
      const mockTicketStatusData = [
        { name: '待处理', value: 32, color: '#ef4444' },
        { name: '处理中', value: 18, color: '#f59e0b' },
        { name: '已解决', value: 78, color: '#10b981' }
      ];
      
      // 模拟项目状态数据
      const mockProjectStatusData = [
        { name: '进行中', value: 28, color: '#3b82f6' },
        { name: '已完成', value: 12, color: '#10b981' },
        { name: '暂停', value: 2, color: '#f59e0b' }
      ];
      
      // 模拟通知数据
      const mockNotifications = [
        {
          id: 'NOTIF-001',
          title: '新工单创建',
          message: '有一个新的高优先级工单需要处理',
          type: 'warning',
          time: '10分钟前',
          read: false
        },
        {
          id: 'NOTIF-002',
          title: '项目截止日期提醒',
          message: '"数据分析平台搭建"项目将在3天后截止',
          type: 'info',
          time: '1小时前',
          read: false
        },
        {
          id: 'NOTIF-003',
          title: '合同已到期',
          message: '客户"创新科技有限公司"的合同已到期',
          type: 'error',
          time: '昨天',
          read: true
        },
        {
          id: 'NOTIF-004',
          title: '系统更新',
          message: '系统已更新至最新版本',
          type: 'success',
          time: '3天前',
          read: true
        }
      ];
      
      setStats(mockStats);
      setRecentTickets(mockTickets);
      setActiveProjects(mockProjects);
      setTicketTrendData(mockTicketTrendData);
      setTicketStatusData(mockTicketStatusData);
      setProjectStatusData(mockProjectStatusData);
      setNotifications(mockNotifications);
    } catch (error) {
      console.error('获取仪表盘数据失败', error);
    } finally {
      setLoading(false);
    }
  };

  // 获取未读通知数量
  const getUnreadNotificationCount = () => {
    return notifications.filter(notification => !notification.read).length;
  };

  // 格式化日期显示
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  // 获取优先级样式
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low':
        return '#10b981'; // 绿色
      case 'medium':
        return '#f59e0b'; // 黄色
      case 'high':
        return '#ef4444'; // 红色
      case 'urgent':
        return '#8b5cf6'; // 紫色
      default:
        return '#6b7280'; // 灰色
    }
  };

  // 获取状态样式
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
      case 'active':
        return '#3b82f6'; // 蓝色
      case 'pending':
        return '#f59e0b'; // 黄色
      case 'closed':
      case 'completed':
        return '#10b981'; // 绿色
      case 'onHold':
        return '#6b7280'; // 灰色
      default:
        return '#6b7280'; // 灰色
    }
  };

  // 获取通知图标
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'info':
        return <MessageSquareIcon size={16} color="#3b82f6" />;
      case 'warning':
        return <AlertTriangleIcon size={16} color="#f59e0b" />;
      case 'success':
        return <CheckCircleIcon size={16} color="#10b981" />;
      case 'error':
        return <AlertTriangleIcon size={16} color="#ef4444" />;
      default:
        return <MessageSquareIcon size={16} color="#6b7280" />;
    }
  };

  // 初始加载
  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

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
        {/* 页面标题和操作栏 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <Typography variant="h3">仪表盘</Typography>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <Button
                variant="ghost"
                icon={<BellIcon size={20} />}
                onClick={() => setShowNotifications(!showNotifications)}
              >
                {getUnreadNotificationCount() > 0 && (
                  <Badge
                    style={{
                      position: 'absolute',
                      top: '0.5rem',
                      right: '0.5rem',
                      minWidth: '1rem',
                      height: '1rem',
                      fontSize: '0.625rem',
                      padding: '0 0.25rem'
                    }}
                  >
                    {getUnreadNotificationCount()}
                  </Badge>
                )}
              </Button>
              {showNotifications && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: '0',
                  marginTop: '0.5rem',
                  width: '350px',
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                  maxHeight: '400px',
                  overflowY: 'auto',
                  zIndex: 1000
                }}>
                  <div style={{
                    padding: '1rem',
                    borderBottom: '1px solid #e5e7eb',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <Typography variant="h6">通知 ({getUnreadNotificationCount()} 未读)</Typography>
                    <Button variant="ghost" size="small">全部标为已读</Button>
                  </div>
                  <div>
                    {notifications.map(notification => (
                      <div
                        key={notification.id}
                        style={{
                          padding: '1rem',
                          borderBottom: '1px solid #e5e7eb',
                          backgroundColor: !notification.read ? '#f9fafb' : 'white',
                          cursor: 'pointer',
                          display: 'flex',
                          gap: '0.75rem'
                        }}
                        onClick={() => setNotifications(prev => 
                          prev.map(n => 
                            n.id === notification.id ? { ...n, read: true } : n
                          )
                        )}
                      >
                        <div style={{ marginTop: '0.25rem' }}>
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                            <Typography variant="body1" style={{ fontWeight: !notification.read ? 'bold' : 'normal' }}>
                              {notification.title}
                            </Typography>
                            <Typography variant="body2" color="secondary">
                              {notification.time}
                            </Typography>
                          </div>
                          <Typography variant="body2" color="secondary">
                            {notification.message}
                          </Typography>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div style={{
                    padding: '1rem',
                    textAlign: 'center',
                    backgroundColor: '#f9fafb'
                  }}>
                    <Button variant="ghost" size="small" onClick={() => router.push('/notifications')}>
                      查看全部通知 <ChevronRightIcon size={16} />
                    </Button>
                  </div>
                </div>
              )}
            </div>
            <Avatar src="https://via.placeholder.com/150?text=AD" alt="管理员" />
          </div>
        </div>

        {/* 统计卡片区域 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '1rem',
          marginBottom: '2rem',
          '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' },
          '@media (min-width: 1024px)': { gridTemplateColumns: '1fr 1fr 1fr 1fr' }
        }}>
          {/* 工单统计卡片 */}
          <Card style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <Typography variant="body2" color="secondary">工单总数</Typography>
                <Typography variant="h4" style={{ marginTop: '0.25rem' }}>{stats.totalTickets}</Typography>
              </div>
              <div style={{ backgroundColor: '#dbeafe', borderRadius: '50%', padding: '0.5rem' }}>
                <TicketIcon size={24} color="#3b82f6" />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Badge style={{ backgroundColor: '#fee2e2', color: '#ef4444', minWidth: '1.25rem' }}>
                  {stats.openTickets}
                </Badge>
                <Typography variant="body2">待处理</Typography>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Badge style={{ backgroundColor: '#fef3c7', color: '#f59e0b', minWidth: '1.25rem' }}>
                  {stats.pendingTickets}
                </Badge>
                <Typography variant="body2">处理中</Typography>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Badge style={{ backgroundColor: '#d1fae5', color: '#10b981', minWidth: '1.25rem' }}>
                  {stats.closedTickets}
                </Badge>
                <Typography variant="body2">已解决</Typography>
              </div>
            </div>
          </Card>

          {/* 项目统计卡片 */}
          <Card style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <Typography variant="body2" color="secondary">项目总数</Typography>
                <Typography variant="h4" style={{ marginTop: '0.25rem' }}>{stats.totalProjects}</Typography>
              </div>
              <div style={{ backgroundColor: '#dcfce7', borderRadius: '50%', padding: '0.5rem' }}>
                <FileTextIcon size={24} color="#10b981" />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Badge style={{ backgroundColor: '#dbeafe', color: '#3b82f6', minWidth: '1.25rem' }}>
                  {stats.activeProjects}
                </Badge>
                <Typography variant="body2">进行中</Typography>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Badge style={{ backgroundColor: '#d1fae5', color: '#10b981', minWidth: '1.25rem' }}>
                  {stats.completedProjects}
                </Badge>
                <Typography variant="body2">已完成</Typography>
              </div>
            </div>
          </Card>

          {/* 客户统计卡片 */}
          <Card style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <Typography variant="body2" color="secondary">客户总数</Typography>
                <Typography variant="h4" style={{ marginTop: '0.25rem' }}>{stats.totalClients}</Typography>
              </div>
              <div style={{ backgroundColor: '#ede9fe', borderRadius: '50%', padding: '0.5rem' }}>
                <UsersIcon size={24} color="#8b5cf6" />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Button variant="ghost" size="small" style={{ padding: '0.25rem 0.5rem' }}>
                查看所有客户 <ChevronRightIcon size={16} />
              </Button>
            </div>
          </Card>

          {/* 合同统计卡片 */}
          <Card style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <Typography variant="body2" color="secondary">合同总数</Typography>
                <Typography variant="h4" style={{ marginTop: '0.25rem' }}>{stats.totalContracts}</Typography>
              </div>
              <div style={{ backgroundColor: '#fce7f3', borderRadius: '50%', padding: '0.5rem' }}>
                <FileTextIcon size={24} color="#ec4899" />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Badge style={{ backgroundColor: '#dbeafe', color: '#3b82f6', minWidth: '1.25rem' }}>
                {stats.activeContracts}
              </Badge>
              <Typography variant="body2">有效合同</Typography>
            </div>
          </Card>
        </div>

        {/* 图表区域 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '2rem',
          marginBottom: '2rem',
          '@media (min-width: 1024px)': { gridTemplateColumns: '2fr 1fr' }
        }}>
          {/* 工单趋势图表 */}
          <Card style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <Typography variant="h5">工单趋势</Typography>
              <Dropdown defaultValue={timeRange} onOptionSelect={(e) => setTimeRange(e.selectedOptions[0]?.value || 'week')}>
                <DropdownTrigger>
                  <Button variant="ghost" size="small">
                    {timeRange === 'week' ? '本周' : timeRange === 'month' ? '本月' : '本季度'}
                    <ChevronRightIcon size={16} />
                  </Button>
                </DropdownTrigger>
                <DropdownMenu>
                  <DropdownItem value="week">本周</DropdownItem>
                  <DropdownItem value="month">本月</DropdownItem>
                  <DropdownItem value="quarter">本季度</DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </div>
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ticketTrendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <RechartsTooltip />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 工单状态和项目状态饼图 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
            {/* 工单状态饼图 */}
            <Card style={{ padding: '1.5rem' }}>
              <Typography variant="h5" style={{ marginBottom: '1.5rem' }}>工单状态分布</Typography>
              <div style={{ height: '200px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={ticketStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {ticketStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '1rem' }}>
                {ticketStatusData.map((item, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '12px', height: '12px', backgroundColor: item.color, borderRadius: '50%' }}></div>
                    <Typography variant="body2">
                      {item.name}: {item.value}
                    </Typography>
                  </div>
                ))}
              </div>
            </Card>

            {/* 项目状态饼图 */}
            <Card style={{ padding: '1.5rem' }}>
              <Typography variant="h5" style={{ marginBottom: '1.5rem' }}>项目状态分布</Typography>
              <div style={{ height: '200px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={projectStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {projectStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '1rem' }}>
                {projectStatusData.map((item, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '12px', height: '12px', backgroundColor: item.color, borderRadius: '50%' }}></div>
                    <Typography variant="body2">
                      {item.name}: {item.value}
                    </Typography>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* 最近工单和活跃项目区域 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '2rem',
          '@media (min-width: 1024px)': { gridTemplateColumns: '1fr 1fr' }
        }}>
          {/* 最近工单表格 */}
          <Card style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <Typography variant="h5">最近工单</Typography>
              <Button variant="ghost" size="small" onClick={() => router.push('/tickets')}>
                查看全部 <ChevronRightIcon size={16} />
              </Button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>工单编号</TableHead>
                    <TableHead>标题</TableHead>
                    <TableHead>优先级</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>分配给</TableHead>
                    <TableHead>截止日期</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTickets.map(ticket => (
                    <TableRow key={ticket.id} onClick={() => router.push(`/tickets/${ticket.id}`)}>
                      <TableCell>{ticket.id}</TableCell>
                      <TableCell>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Tooltip content="点击查看详情">
                            <Typography variant="body1" style={{ cursor: 'pointer' }}>
                              {ticket.title}
                            </Typography>
                          </Tooltip>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge style={{ backgroundColor: getPriorityColor(ticket.priority) + '20', color: getPriorityColor(ticket.priority) }}>
                          {ticket.priority === 'low' ? '低' : 
                           ticket.priority === 'medium' ? '中' : 
                           ticket.priority === 'high' ? '高' : '紧急'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge style={{ backgroundColor: getStatusColor(ticket.status) + '20', color: getStatusColor(ticket.status) }}>
                          {ticket.status === 'open' ? '待处理' : 
                           ticket.status === 'pending' ? '处理中' : '已解决'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {ticket.assignee.avatar && (
                            <Avatar src={ticket.assignee.avatar} size="small" />
                          )}
                          <Typography variant="body2">{ticket.assignee.name}</Typography>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{formatDate(ticket.dueDate)}</Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          {/* 活跃项目表格 */}
          <Card style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <Typography variant="h5">活跃项目</Typography>
              <Button variant="ghost" size="small" onClick={() => router.push('/projects')}>
                查看全部 <ChevronRightIcon size={16} />
              </Button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>项目名称</TableHead>
                    <TableHead>进度</TableHead>
                    <TableHead>项目经理</TableHead>
                    <TableHead>开始日期</TableHead>
                    <TableHead>截止日期</TableHead>
                    <TableHead>预算</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeProjects.map(project => (
                    <TableRow key={project.id} onClick={() => router.push(`/projects/${project.id}`)}>
                      <TableCell>
                        <Tooltip content="点击查看详情">
                          <Typography variant="body1" style={{ cursor: 'pointer' }}>
                            {project.name}
                          </Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell>
                        <div style={{ width: '100px' }}>
                          <ProgressBar value={project.progress} />
                          <Typography variant="body2" align="center" style={{ marginTop: '0.25rem' }}>
                            {project.progress}%
                          </Typography>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {project.manager.avatar && (
                            <Avatar src={project.manager.avatar} size="small" />
                          )}
                          <Typography variant="body2">{project.manager.name}</Typography>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{formatDate(project.startDate)}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{formatDate(project.endDate)}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">¥{project.budget.toLocaleString()}</Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default DashboardPage;