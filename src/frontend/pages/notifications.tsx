import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '../src/components/Layout';
import {
  Card,
  Typography,
  Button,
  TextField,
  ActivityIndicator,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Checkbox,
  Badge,
  Select,
  SelectItem,
  Input,
  Label,
  Tooltip,
  Separator,
  Switch,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@fluentui/react-components';
import {
  SearchIcon,
  FilterIcon,
  DownloadIcon,
  BellIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  InfoIcon,
  CalendarIcon,
  ClockIcon,
  MoreHorizontalIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  RefreshCwIcon,
  TrashIcon,
  MarkAsReadIcon,
  MarkAllAsReadIcon,
  SettingsIcon,
  XIcon
} from '@fluentui/react-icons';
import { messageAPI } from '../src/services/apiService';

// 定义通知接口
interface Notification {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'error' | 'success' | 'system';
  isRead: boolean;
  createdAt: string;
  relatedResource?: string;
  relatedId?: string;
  sender?: string;
  priority: 'low' | 'medium' | 'high';
}

const NotificationsPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTab, setSelectedTab] = useState('all');
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showRead, setShowRead] = useState(true);
  const [showUnread, setShowUnread] = useState(true);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [sortField, setSortField] = useState<'createdAt' | 'priority'>('createdAt');

  // 处理登出
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  // 获取通知列表
  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await messageAPI.getMessages();
      setNotifications(response.data || []);
      setFilteredNotifications(response.data || []);
    } catch (error) {
      console.error('获取通知列表失败', error);
    } finally {
      setLoading(false);
    }
  };

  // 标记为已读
  const markAsRead = async (notificationId: string) => {
    try {
      await messageAPI.markAsRead(notificationId);
      // 更新本地状态
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId ? { ...notif, isRead: true } : notif
        )
      );
    } catch (error) {
      console.error('标记通知为已读失败', error);
    }
  };

  // 标记所有为已读
  const markAllAsRead = async () => {
    try {
      // messageAPI没有markAllAsRead方法，我们可以实现一个模拟版本
      const unreadNotifications = notifications.filter(n => !n.isRead);
      await Promise.all(unreadNotifications.map(n => messageAPI.markAsRead(n.id)));
      // 更新本地状态
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, isRead: true }))
      );
    } catch (error) {
      console.error('标记所有通知为已读失败', error);
    }
  };

  // 删除通知
  const deleteNotification = async (notificationId: string) => {
    try {
      // messageAPI没有delete方法，我们可以添加一个删除功能的模拟实现
      // await messageAPI.deleteMessage(notificationId);
      // 暂时只更新本地状态
      setNotifications(prev => 
        prev.filter(notif => notif.id !== notificationId)
      );
    } catch (error) {
      console.error('删除通知失败', error);
    }
  };

  // 批量删除
  const batchDelete = async () => {
    try {
      // messageAPI没有批量删除方法，我们可以实现一个模拟版本
      // await Promise.all(selectedNotifications.map(id => messageAPI.deleteMessage(id)));
      // 暂时只更新本地状态
      setNotifications(prev => 
        prev.filter(notif => !selectedNotifications.includes(notif.id))
      );
      setSelectedNotifications([]);
    } catch (error) {
      console.error('批量删除通知失败', error);
    }
  };

  // 处理搜索和筛选
  const handleSearchAndFilter = () => {
    let result = [...notifications];
    
    // 搜索筛选
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(notification => 
        notification.title.toLowerCase().includes(query) ||
        notification.content.toLowerCase().includes(query) ||
        (notification.sender && notification.sender.toLowerCase().includes(query))
      );
    }
    
    // 类型筛选
    if (typeFilter !== 'all') {
      result = result.filter(notification => notification.type === typeFilter);
    }
    
    // 状态筛选
    if (statusFilter !== 'all') {
      result = result.filter(notification => 
        (statusFilter === 'unread' && !notification.isRead) ||
        (statusFilter === 'read' && notification.isRead)
      );
    }
    
    // 优先级筛选
    if (priorityFilter !== 'all') {
      result = result.filter(notification => notification.priority === priorityFilter);
    }
    
    // 标签页筛选
    if (selectedTab === 'unread') {
      result = result.filter(notification => !notification.isRead);
    } else if (selectedTab === 'read') {
      result = result.filter(notification => notification.isRead);
    }
    
    // 显示设置筛选
    if (!showRead) {
      result = result.filter(notification => !notification.isRead);
    }
    if (!showUnread) {
      result = result.filter(notification => notification.isRead);
    }
    
    // 排序
    result.sort((a, b) => {
      if (sortField === 'createdAt') {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      } else if (sortField === 'priority') {
        const priorityMap = { low: 1, medium: 2, high: 3 };
        const priorityA = priorityMap[a.priority as keyof typeof priorityMap];
        const priorityB = priorityMap[b.priority as keyof typeof priorityMap];
        return sortOrder === 'asc' ? priorityA - priorityB : priorityB - priorityA;
      }
      return 0;
    });
    
    setFilteredNotifications(result);
    setCurrentPage(1); // 重置到第一页
  };

  // 处理选择通知
  const handleSelectNotification = (notificationId: string) => {
    setSelectedNotifications(prev => 
      prev.includes(notificationId) 
        ? prev.filter(id => id !== notificationId) 
        : [...prev, notificationId]
    );
  };

  // 处理全选
  const handleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map(notification => notification.id));
    }
  };

  // 打开详情对话框
  const openDetailDialog = (notification: Notification) => {
    setSelectedNotification(notification);
    setIsDetailOpen(true);
    
    // 如果是未读状态，标记为已读
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
  };

  // 处理排序
  const handleSort = (field: 'createdAt' | 'priority') => {
    if (sortField === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // 刷新通知
  const handleRefresh = () => {
    fetchNotifications();
  };

  // 分页逻辑
  const totalPages = Math.ceil(filteredNotifications.length / pageSize);
  const paginatedNotifications = filteredNotifications.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // 初始加载
  useEffect(() => {
    fetchNotifications();
  }, []);

  // 搜索和筛选变化时重新应用筛选
  useEffect(() => {
    handleSearchAndFilter();
  }, [searchQuery, typeFilter, statusFilter, priorityFilter, selectedTab, notifications, showRead, showUnread, sortField, sortOrder]);

  // 模拟数据（在API调用失败时使用）
  useEffect(() => {
    if (loading && notifications.length === 0) {
      // 模拟API延迟
      const timer = setTimeout(() => {
        const mockNotifications: Notification[] = [
          {
            id: '1',
            title: '新工单创建',
            content: '用户创建了一个新的支持工单，工单编号为TK-20230710-001，请及时处理。',
            type: 'info',
            isRead: false,
            createdAt: '2023-07-10T09:15:00Z',
            relatedResource: 'ticket',
            relatedId: 'TK-20230710-001',
            sender: '系统',
            priority: 'high'
          },
          {
            id: '2',
            title: '项目状态更新',
            content: '项目「企业官网改版」已更新为进行中状态，预计完成时间为2023年8月15日。',
            type: 'success',
            isRead: false,
            createdAt: '2023-07-10T08:30:00Z',
            relatedResource: 'project',
            relatedId: 'PRJ-202306-003',
            sender: '项目经理',
            priority: 'medium'
          },
          {
            id: '3',
            title: '合同到期提醒',
            content: '客户「ABC科技有限公司」的合同将于7天后到期，请及时跟进续约事宜。',
            type: 'warning',
            isRead: false,
            createdAt: '2023-07-09T16:45:00Z',
            relatedResource: 'contract',
            relatedId: 'CON-202207-012',
            sender: '系统',
            priority: 'high'
          },
          {
            id: '4',
            title: '系统维护通知',
            content: '系统将于2023年7月15日凌晨2:00-4:00进行例行维护，期间服务可能会短暂中断。',
            type: 'info',
            isRead: true,
            createdAt: '2023-07-08T14:20:00Z',
            sender: '系统管理员',
            priority: 'medium'
          },
          {
            id: '5',
            title: '数据备份完成',
            content: '系统数据已于2023年7月07日成功完成备份，备份文件存储在云端服务器。',
            type: 'success',
            isRead: true,
            createdAt: '2023-07-07T01:30:00Z',
            sender: '系统',
            priority: 'low'
          },
          {
            id: '6',
            title: '客户反馈',
            content: '客户对「CRM系统升级」项目提出了新的需求，请查阅详情并评估可行性。',
            type: 'info',
            isRead: false,
            createdAt: '2023-07-06T10:15:00Z',
            relatedResource: 'project',
            relatedId: 'PRJ-202305-008',
            sender: '客户服务',
            priority: 'medium'
          },
          {
            id: '7',
            title: '操作失败提醒',
            content: '您在2023年7月05日尝试导出的数据分析报表失败，请重新尝试或联系技术支持。',
            type: 'error',
            isRead: true,
            createdAt: '2023-07-05T16:30:00Z',
            sender: '系统',
            priority: 'medium'
          },
          {
            id: '8',
            title: '登录提醒',
            content: '您的账户于2023年7月05日08:20在新设备上登录，如非本人操作，请立即修改密码。',
            type: 'warning',
            isRead: true,
            createdAt: '2023-07-05T08:25:00Z',
            sender: '安全中心',
            priority: 'high'
          },
          {
            id: '9',
            title: '新功能上线',
            content: '系统已更新至版本2.1.0，新增数据分析图表和自动化报表功能，欢迎体验！',
            type: 'info',
            isRead: true,
            createdAt: '2023-07-01T09:00:00Z',
            sender: '产品团队',
            priority: 'low'
          },
          {
            id: '10',
            title: '任务完成通知',
            content: '您分配给张三的任务「编写API文档」已完成，请进行验收。',
            type: 'success',
            isRead: false,
            createdAt: '2023-06-30T15:40:00Z',
            relatedResource: 'task',
            relatedId: 'TSK-202306-025',
            sender: '系统',
            priority: 'medium'
          }
        ];
        
        setNotifications(mockNotifications);
        setFilteredNotifications(mockNotifications);
        setLoading(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [loading, notifications.length]);

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) {
      return '刚刚';
    } else if (diffMins < 60) {
      return `${diffMins}分钟前`;
    } else if (diffHours < 24) {
      return `${diffHours}小时前`;
    } else if (diffDays < 7) {
      return `${diffDays}天前`;
    } else {
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  // 获取通知类型图标和样式
  const getNotificationTypeInfo = (type: string) => {
    switch (type) {
      case 'info':
        return { icon: <InfoIcon size={16} />, color: '#3b82f6', bgColor: '#dbeafe', label: '信息' };
      case 'warning':
        return { icon: <AlertCircleIcon size={16} />, color: '#f59e0b', bgColor: '#fef3c7', label: '警告' };
      case 'error':
        return { icon: <XIcon size={16} />, color: '#ef4444', bgColor: '#fee2e2', label: '错误' };
      case 'success':
        return { icon: <CheckCircleIcon size={16} />, color: '#10b981', bgColor: '#d1fae5', label: '成功' };
      case 'system':
        return { icon: <BellIcon size={16} />, color: '#6366f1', bgColor: '#ede9fe', label: '系统' };
      default:
        return { icon: <InfoIcon size={16} />, color: '#6b7280', bgColor: '#f3f4f6', label: '其他' };
    }
  };

  // 获取优先级样式
  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'high':
        return { backgroundColor: '#fee2e2', color: '#ef4444', label: '高' };
      case 'medium':
        return { backgroundColor: '#fef3c7', color: '#f59e0b', label: '中' };
      case 'low':
        return { backgroundColor: '#dbeafe', color: '#3b82f6', label: '低' };
      default:
        return { backgroundColor: '#f3f4f6', color: '#6b7280', label: '未知' };
    }
  };

  // 获取相关资源链接
  const getRelatedResourceLink = (resource?: string, id?: string) => {
    if (!resource || !id) return null;
    
    switch (resource) {
      case 'ticket':
        return `/tickets?id=${id}`;
      case 'project':
        return `/projects?id=${id}`;
      case 'contract':
        return `/contracts?id=${id}`;
      case 'task':
        return `/tasks?id=${id}`;
      case 'client':
        return `/clients?id=${id}`;
      default:
        return null;
    }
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
          <ActivityIndicator size="large" />
        </div>
      </Layout>
    );
  }

  // 计算未读通知数量
  const unreadCount = notifications.filter(notification => !notification.isRead).length;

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
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Typography variant="h3">通知中心</Typography>
            {unreadCount > 0 && (
              <Badge style={{ backgroundColor: '#ef4444', color: 'white' }}>{unreadCount}</Badge>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Button variant="ghost" onClick={handleRefresh} icon={<RefreshCwIcon />}>刷新</Button>
            <Button variant="ghost" onClick={markAllAsRead} icon={<MarkAllAsReadIcon />}>全部标为已读</Button>
            {selectedNotifications.length > 0 && (
              <Button variant="destructive" onClick={batchDelete} icon={<TrashIcon />}>
                删除选中
              </Button>
            )}
            <Button variant="ghost" onClick={() => setIsSettingsOpen(true)} icon={<SettingsIcon />}>设置</Button>
          </div>
        </div>

        {/* 标签页 */}
        <Tabs defaultValue="all" value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList>
            <TabsTrigger value="all">全部 ({notifications.length})</TabsTrigger>
            <TabsTrigger value="unread">未读 ({unreadCount})</TabsTrigger>
            <TabsTrigger value="read">已读 ({notifications.filter(n => n.isRead).length})</TabsTrigger>
            <TabsTrigger value="info">信息 ({notifications.filter(n => n.type === 'info').length})</TabsTrigger>
            <TabsTrigger value="warning">警告 ({notifications.filter(n => n.type === 'warning').length})</TabsTrigger>
            <TabsTrigger value="success">成功 ({notifications.filter(n => n.type === 'success').length})</TabsTrigger>
            <TabsTrigger value="error">错误 ({notifications.filter(n => n.type === 'error').length})</TabsTrigger>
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
                    placeholder="搜索通知标题或内容"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ paddingLeft: '2.5rem', width: '100%' }}
                  />
                </div>
                <Select
                  value={typeFilter}
                  onOptionSelect={(e) => setTypeFilter(e.selectedOptions[0]?.value || 'all')}
                >
                  <SelectItem value="all" text="全部类型" />
                  <SelectItem value="info" text="信息" />
                  <SelectItem value="warning" text="警告" />
                  <SelectItem value="success" text="成功" />
                  <SelectItem value="error" text="错误" />
                  <SelectItem value="system" text="系统" />
                </Select>
                <Select
                  value={statusFilter}
                  onOptionSelect={(e) => setStatusFilter(e.selectedOptions[0]?.value || 'all')}
                >
                  <SelectItem value="all" text="全部状态" />
                  <SelectItem value="unread" text="未读" />
                  <SelectItem value="read" text="已读" />
                </Select>
                <Select
                  value={priorityFilter}
                  onOptionSelect={(e) => setPriorityFilter(e.selectedOptions[0]?.value || 'all')}
                >
                  <SelectItem value="all" text="全部优先级" />
                  <SelectItem value="high" text="高" />
                  <SelectItem value="medium" text="中" />
                  <SelectItem value="low" text="低" />
                </Select>
              </div>
            </Card>

            {/* 通知列表表格 */}
            <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead style={{ width: '40px' }}>
                      <Checkbox
                        checked={selectedNotifications.length === filteredNotifications.length && filteredNotifications.length > 0}
                        indeterminate={selectedNotifications.length > 0 && selectedNotifications.length < filteredNotifications.length}
                        onChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead style={{ cursor: 'pointer' }} onClick={() => handleSort('createdAt')}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <CalendarIcon size={16} />
                        时间
                        {sortField === 'createdAt' && (sortOrder === 'asc' ? <ChevronUpIcon size={16} /> : <ChevronDownIcon size={16} />)}
                      </div>
                    </TableHead>
                    <TableHead>通知内容</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead style={{ cursor: 'pointer' }} onClick={() => handleSort('priority')}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        优先级
                        {sortField === 'priority' && (sortOrder === 'asc' ? <ChevronUpIcon size={16} /> : <ChevronDownIcon size={16} />)}
                      </div>
                    </TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedNotifications.length > 0 ? (
                    paginatedNotifications.map(notification => {
                      const typeInfo = getNotificationTypeInfo(notification.type);
                      const priorityStyle = getPriorityStyle(notification.priority);
                      const relatedLink = getRelatedResourceLink(notification.relatedResource, notification.relatedId);
                      return (
                        <TableRow 
                          key={notification.id} 
                          onClick={() => openDetailDialog(notification)}
                          style={{ cursor: 'pointer', backgroundColor: notification.isRead ? 'transparent' : '#f0f9ff' }}
                        >
                          <TableCell style={{ cursor: 'default' }}>
                            <Checkbox
                              checked={selectedNotifications.includes(notification.id)}
                              onChange={() => handleSelectNotification(notification.id)}
                            />
                          </TableCell>
                          <TableCell style={{ cursor: 'default' }}>{formatDate(notification.createdAt)}</TableCell>
                          <TableCell>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  justifyContent: 'center', 
                                  width: '24px', 
                                  height: '24px', 
                                  borderRadius: '50%', 
                                  backgroundColor: typeInfo.bgColor,
                                  color: typeInfo.color
                                }}>
                                  {typeInfo.icon}
                                </div>
                                <Typography variant="body1" fontWeight={notification.isRead ? 'normal' : 'bold'}>
                                  {notification.title}
                                </Typography>
                              </div>
                              <Typography variant="body2" color="secondary" style={{ paddingLeft: '32px' }}>
                                {notification.content.length > 100 ? `${notification.content.substring(0, 100)}...` : notification.content}
                              </Typography>
                              {notification.sender && (
                                <Typography variant="caption" color="secondary" style={{ paddingLeft: '32px' }}>
                                  发送者: {notification.sender}
                                </Typography>
                              )}
                              {relatedLink && (
                                <Button 
                                  variant="link" 
                                  size="small" 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    router.push(relatedLink);
                                  }}
                                  style={{ paddingLeft: '32px' }}
                                >
                                  查看相关资源
                                </Button>
                              )}
                            </div>
                          </TableCell>
                          <TableCell style={{ cursor: 'default' }}>
                            <Badge style={{ backgroundColor: typeInfo.bgColor, color: typeInfo.color }}>
                              {typeInfo.label}
                            </Badge>
                          </TableCell>
                          <TableCell style={{ cursor: 'default' }}>
                            <Badge style={{ backgroundColor: priorityStyle.backgroundColor, color: priorityStyle.color }}>
                              {priorityStyle.label}
                            </Badge>
                          </TableCell>
                          <TableCell style={{ cursor: 'default' }}>
                            {notification.isRead ? (
                              <Badge style={{ backgroundColor: '#e5e7eb', color: '#6b7280' }}>已读</Badge>
                            ) : (
                              <Badge style={{ backgroundColor: '#dbeafe', color: '#1e40af' }}>未读</Badge>
                            )}
                          </TableCell>
                          <TableCell style={{ cursor: 'default' }}>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              {!notification.isRead && (
                                <Tooltip content="标记为已读">
                                  <Button 
                                    variant="ghost" 
                                    size="small" 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      markAsRead(notification.id);
                                    }}
                                  >
                                    <MarkAsReadIcon size={16} />
                                  </Button>
                                </Tooltip>
                              )}
                              <Tooltip content="删除">
                                <Button 
                                  variant="ghost" 
                                  size="small" 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteNotification(notification.id);
                                  }}
                                >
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
                      <TableCell colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>
                        <Typography>No notifications found</Typography>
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
                显示 {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredNotifications.length)} 条，共 {filteredNotifications.length} 条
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

        {/* 通知详情对话框 */}
        {selectedNotification && (
          <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
            <DialogContent style={{ maxWidth: '800px' }}>
              <DialogHeader>
                <DialogTitle>{selectedNotification.title}</DialogTitle>
              </DialogHeader>
              <div style={{ marginTop: '1rem' }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem', 
                  marginBottom: '1.5rem',
                  padding: '1rem',
                  borderRadius: '8px',
                  backgroundColor: getNotificationTypeInfo(selectedNotification.type).bgColor
                }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    backgroundColor: 'white',
                    color: getNotificationTypeInfo(selectedNotification.type).color
                  }}>
                    {getNotificationTypeInfo(selectedNotification.type).icon}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <Typography variant="body1" fontWeight="bold">
                        {getNotificationTypeInfo(selectedNotification.type).label}
                      </Typography>
                      <Badge style={{
                        backgroundColor: getPriorityStyle(selectedNotification.priority).backgroundColor,
                        color: getPriorityStyle(selectedNotification.priority).color
                      }}>
                        {getPriorityStyle(selectedNotification.priority).label}优先级
                      </Badge>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                      <Typography variant="body2" color="secondary">
                        <ClockIcon size={14} style={{ marginRight: '0.25rem', verticalAlign: 'middle' }} />
                        {formatDate(selectedNotification.createdAt)}
                      </Typography>
                      {selectedNotification.sender && (
                        <Typography variant="body2" color="secondary">
                          发送者: {selectedNotification.sender}
                        </Typography>
                      )}
                    </div>
                  </div>
                </div>
                
                <Typography variant="body1" style={{ marginBottom: '1.5rem', lineHeight: '1.8' }}>
                  {selectedNotification.content}
                </Typography>
                
                {getRelatedResourceLink(selectedNotification.relatedResource, selectedNotification.relatedId) && (
                  <div style={{ 
                    padding: '1rem', 
                    backgroundColor: '#f9fafb', 
                    borderRadius: '8px', 
                    border: '1px solid #e5e7eb',
                    marginBottom: '1.5rem'
                  }}>
                    <Typography variant="body2" color="secondary" style={{ marginBottom: '0.5rem' }}>
                      相关资源
                    </Typography>
                    <Button 
                      variant="default" 
                      onClick={() => {
                        const link = getRelatedResourceLink(selectedNotification.relatedResource, selectedNotification.relatedId);
                        if (link) {
                          router.push(link);
                          setIsDetailOpen(false);
                        }
                      }}
                    >
                      查看{selectedNotification.relatedResource === 'ticket' ? '工单' : 
                           selectedNotification.relatedResource === 'project' ? '项目' :
                           selectedNotification.relatedResource === 'contract' ? '合同' :
                           selectedNotification.relatedResource === 'task' ? '任务' :
                           selectedNotification.relatedResource === 'client' ? '客户' : '资源'}
                    </Button>
                  </div>
                )}
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <Typography variant="body2" color="secondary">
                      创建时间: {new Date(selectedNotification.createdAt).toLocaleString('zh-CN')}
                    </Typography>
                    <Typography variant="body2" color="secondary">
                      状态: {selectedNotification.isRead ? '已读' : '未读'}
                    </Typography>
                  </div>
                  {!selectedNotification.isRead && (
                    <Button onClick={() => markAsRead(selectedNotification.id)}>
                      标记为已读
                    </Button>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setIsDetailOpen(false)}>关闭</Button>
                <Button variant="destructive" onClick={() => {
                  deleteNotification(selectedNotification.id);
                  setIsDetailOpen(false);
                }}>
                  删除通知
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* 通知设置对话框 */}
        <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>通知设置</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Typography variant="body1" fontWeight="bold">显示已读通知</Typography>
                  <Typography variant="body2" color="secondary">在列表中显示已读通知</Typography>
                </div>
                <Switch checked={showRead} onChange={(_, checked) => setShowRead(checked as boolean)} />
              </div>
              <Separator />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Typography variant="body1" fontWeight="bold">显示未读通知</Typography>
                  <Typography variant="body2" color="secondary">在列表中显示未读通知</Typography>
                </div>
                <Switch checked={showUnread} onChange={(_, checked) => setShowUnread(checked as boolean)} />
              </div>
              <Separator />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Typography variant="body1" fontWeight="bold">新通知提醒</Typography>
                  <Typography variant="body2" color="secondary">收到新通知时显示桌面提醒</Typography>
                </div>
                <Switch checked={true} onChange={(_, checked) => console.log('New notification alert setting changed:', checked)} />
              </div>
              <Separator />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Typography variant="body1" fontWeight="bold">邮件通知</Typography>
                  <Typography variant="body2" color="secondary">将重要通知发送到您的邮箱</Typography>
                </div>
                <Switch checked={true} onChange={(_, checked) => console.log('Email notification setting changed:', checked)} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsSettingsOpen(false)}>取消</Button>
              <Button onClick={() => {
                // 保存设置逻辑
                console.log('Notification settings saved');
                setIsSettingsOpen(false);
              }}>
                保存设置
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default NotificationsPage;