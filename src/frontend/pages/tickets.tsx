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
  Textarea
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
  MessageSquareIcon
} from '@fluentui/react-icons';
import { ticketAPI } from '../src/services/apiService';

// 工单类型定义
interface Ticket {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  type: string;
  createdBy: {
    id: string;
    name: string;
    avatar?: string;
  };
  assignedTo?: {
    id: string;
    name: string;
    avatar?: string;
  };
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
}

const TicketsPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    type: '',
    priority: 'medium',
    dueDate: ''
  });

  // 处理登出
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  // 获取工单列表
  const fetchTickets = async () => {
    setLoading(true);
    try {
      const params = {
        status: statusFilter !== 'all' ? statusFilter : undefined,
        priority: priorityFilter !== 'all' ? priorityFilter : undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined,
        page: currentPage,
        limit: itemsPerPage,
        search: searchQuery
      };
      const response = await ticketAPI.getTickets(params);
      setTickets(response.data || []);
      setTotalCount(response.total || 0);
    } catch (error) {
      console.error('获取工单列表失败', error);
    } finally {
      setLoading(false);
    }
  };

  // 创建工单
  const handleCreateTicket = async () => {
    try {
      await ticketAPI.createTicket(newTicket);
      setIsCreateOpen(false);
      setNewTicket({
        title: '',
        description: '',
        type: '',
        priority: 'medium',
        dueDate: ''
      });
      fetchTickets();
    } catch (error) {
      console.error('创建工单失败', error);
    }
  };

  // 查看工单详情
  const handleViewTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setIsDetailOpen(true);
  };

  // 处理分页变化
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // 过滤工单
  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        ticket.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
    const matchesType = typeFilter === 'all' || ticket.type === typeFilter;
    return matchesSearch && matchesStatus && matchesPriority && matchesType;
  });

  // 计算分页
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  // 获取状态样式
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge color="warning" shape="rounded">待处理</Badge>;
      case 'in_progress':
        return <Badge color="info" shape="rounded">处理中</Badge>;
      case 'completed':
        return <Badge color="success" shape="rounded">已完成</Badge>;
      case 'rejected':
        return <Badge color="danger" shape="rounded">已拒绝</Badge>;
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
    fetchTickets();
  }, [currentPage, itemsPerPage]);

  // 模拟数据（在API调用失败时使用）
  useEffect(() => {
    if (loading && tickets.length === 0) {
      // 模拟API延迟
      const timer = setTimeout(() => {
        const mockTickets: Ticket[] = [
          {
            id: '1',
            title: '系统登录页面优化',
            description: '优化登录页面的用户体验，添加记住密码功能',
            status: 'in_progress',
            priority: 'medium',
            type: '需求',
            createdBy: {
              id: '101',
              name: '张三',
              avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
            },
            assignedTo: {
              id: '201',
              name: '李四',
              avatar: 'https://randomuser.me/api/portraits/men/67.jpg'
            },
            createdAt: '2023-06-01T10:30:00Z',
            updatedAt: '2023-06-02T14:45:00Z',
            dueDate: '2023-06-10T23:59:59Z'
          },
          {
            id: '2',
            title: '数据库连接失败问题',
            description: '用户反馈在高峰期无法连接数据库',
            status: 'urgent',
            priority: 'urgent',
            type: 'Bug',
            createdBy: {
              id: '102',
              name: '王五',
              avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
            },
            assignedTo: {
              id: '202',
              name: '赵六',
              avatar: 'https://randomuser.me/api/portraits/men/12.jpg'
            },
            createdAt: '2023-06-02T09:15:00Z',
            updatedAt: '2023-06-02T11:30:00Z',
            dueDate: '2023-06-03T23:59:59Z'
          },
          {
            id: '3',
            title: '添加数据导出功能',
            description: '为报表页面添加Excel导出功能',
            status: 'pending',
            priority: 'high',
            type: '需求',
            createdBy: {
              id: '103',
              name: '孙七',
              avatar: 'https://randomuser.me/api/portraits/women/28.jpg'
            },
            createdAt: '2023-06-02T16:20:00Z',
            updatedAt: '2023-06-02T16:20:00Z',
            dueDate: '2023-06-15T23:59:59Z'
          },
          {
            id: '4',
            title: '移动端页面适配问题',
            description: '在iOS设备上部分页面显示不正常',
            status: 'in_progress',
            priority: 'medium',
            type: 'Bug',
            createdBy: {
              id: '104',
              name: '周八',
              avatar: 'https://randomuser.me/api/portraits/men/55.jpg'
            },
            assignedTo: {
              id: '203',
              name: '吴九',
              avatar: 'https://randomuser.me/api/portraits/women/76.jpg'
            },
            createdAt: '2023-06-01T14:00:00Z',
            updatedAt: '2023-06-02T10:15:00Z',
            dueDate: '2023-06-08T23:59:59Z'
          },
          {
            id: '5',
            title: '用户权限管理模块',
            description: '开发用户角色和权限管理功能',
            status: 'completed',
            priority: 'high',
            type: '功能',
            createdBy: {
              id: '105',
              name: '郑十',
              avatar: 'https://randomuser.me/api/portraits/men/89.jpg'
            },
            assignedTo: {
              id: '204',
              name: '钱十一',
              avatar: 'https://randomuser.me/api/portraits/women/12.jpg'
            },
            createdAt: '2023-05-20T09:00:00Z',
            updatedAt: '2023-06-01T16:30:00Z',
            dueDate: '2023-06-01T23:59:59Z'
          }
        ];
        setTickets(mockTickets);
        setTotalCount(mockTickets.length);
        setLoading(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [loading, tickets.length]);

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
          <Typography variant="h3">工单管理</Typography>
          <Button 
            variant="primary" 
            icon={<PlusIcon />} 
            onClick={() => setIsCreateOpen(true)}
          >
            创建工单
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
              gridTemplateColumns: '2fr 1fr 1fr 1fr',
            }
          }}>
            <TextField
              placeholder="搜索工单标题或描述"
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
              <SelectItem value="pending" text="待处理" />
              <SelectItem value="in_progress" text="处理中" />
              <SelectItem value="completed" text="已完成" />
              <SelectItem value="rejected" text="已拒绝" />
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
            <Select
              placeholder="类型筛选"
              value={typeFilter}
              onOptionSelect={(e) => setTypeFilter(e.selectedOptions[0]?.value || 'all')}
            >
              <SelectItem value="all" text="全部类型" />
              <SelectItem value="Bug" text="Bug" />
              <SelectItem value="需求" text="需求" />
              <SelectItem value="功能" text="功能" />
            </Select>
          </div>
        </Card>

        {/* 工单列表 */}
        <Card style={{
          marginBottom: '2rem',
          overflow: 'hidden'
        }}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>工单标题</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>优先级</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>创建人</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead>截止时间</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTickets.length > 0 ? (
                filteredTickets.map((ticket) => (
                  <TableRow 
                    key={ticket.id} 
                    style={{
                      cursor: 'pointer',
                      transition: 'background-color 0.2s',
                      '&:hover': {
                        backgroundColor: '#f0f7ff'
                      }
                    }}
                    onClick={() => handleViewTicket(ticket)}
                  >
                    <TableCell style={{ fontWeight: 500 }}>{ticket.title}</TableCell>
                    <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                    <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                    <TableCell>{ticket.type}</TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar name={ticket.createdBy.name} src={ticket.createdBy.avatar} size="small" />
                        <span style={{ marginLeft: '0.5rem' }}>{ticket.createdBy.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {ticket.assignedTo ? (
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar name={ticket.assignedTo.name} src={ticket.assignedTo.avatar} size="small" />
                          <span style={{ marginLeft: '0.5rem' }}>{ticket.assignedTo.name}</span>
                        </div>
                      ) : (
                        <Badge color="neutral">未分配</Badge>
                      )}
                    </TableCell>
                    <TableCell>{new Date(ticket.createdAt).toLocaleDateString('zh-CN')}</TableCell>
                    <TableCell>{ticket.dueDate ? new Date(ticket.dueDate).toLocaleDateString('zh-CN') : '-'}</TableCell>
                    <TableCell>
                      <Dropdown>
                        <DropdownTrigger asChild>
                          <Button variant="ghost" icon={<MoreHorizontalIcon />} onClick={(e) => e.stopPropagation()} />
                        </DropdownTrigger>
                        <DropdownMenu>
                          <DropdownItem onClick={(e) => {
                            e.stopPropagation();
                            handleViewTicket(ticket);
                          }}>
                            查看详情
                          </DropdownItem>
                          <DropdownItem onClick={(e) => {
                            e.stopPropagation();
                            // 编辑工单逻辑
                          }}>
                            编辑
                          </DropdownItem>
                          <DropdownItem onClick={(e) => {
                            e.stopPropagation();
                            // 删除工单逻辑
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
                  <TableCell colSpan={9} style={{ textAlign: 'center', padding: '2rem' }}>
                    <Typography variant="body1" color="secondary">
                      没有找到符合条件的工单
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

        {/* 工单详情对话框 */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent style={{ maxWidth: '900px' }}>
            <DialogHeader>
              <DialogTitle>工单详情</DialogTitle>
            </DialogHeader>
            {selectedTicket && (
              <div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <Typography variant="h5">{selectedTicket.title}</Typography>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                    {getStatusBadge(selectedTicket.status)}
                    {getPriorityBadge(selectedTicket.priority)}
                    <Badge shape="rounded">{selectedTicket.type}</Badge>
                  </div>
                </div>
                
                <div style={{ marginBottom: '1.5rem' }}>
                  <Typography variant="body1" style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
                    描述：
                  </Typography>
                  <Typography variant="body1">
                    {selectedTicket.description}
                  </Typography>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div>
                    <Typography variant="body2" color="secondary">创建人</Typography>
                    <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
                      <Avatar name={selectedTicket.createdBy.name} src={selectedTicket.createdBy.avatar} size="small" />
                      <span style={{ marginLeft: '0.5rem' }}>{selectedTicket.createdBy.name}</span>
                    </div>
                  </div>
                  {selectedTicket.assignedTo && (
                    <div>
                      <Typography variant="body2" color="secondary">负责人</Typography>
                      <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
                        <Avatar name={selectedTicket.assignedTo.name} src={selectedTicket.assignedTo.avatar} size="small" />
                        <span style={{ marginLeft: '0.5rem' }}>{selectedTicket.assignedTo.name}</span>
                      </div>
                    </div>
                  )}
                  <div>
                    <Typography variant="body2" color="secondary">创建时间</Typography>
                    <Typography variant="body1">{new Date(selectedTicket.createdAt).toLocaleString('zh-CN')}</Typography>
                  </div>
                  {selectedTicket.dueDate && (
                    <div>
                      <Typography variant="body2" color="secondary">截止时间</Typography>
                      <Typography variant="body1">{new Date(selectedTicket.dueDate).toLocaleString('zh-CN')}</Typography>
                    </div>
                  )}
                  <div>
                    <Typography variant="body2" color="secondary">更新时间</Typography>
                    <Typography variant="body1">{new Date(selectedTicket.updatedAt).toLocaleString('zh-CN')}</Typography>
                  </div>
                </div>
                
                <div style={{ marginTop: '2rem' }}>
                  <Typography variant="h6" style={{ marginBottom: '1rem' }}>评论</Typography>
                  <div style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: '1rem' }}>
                    {/* 评论列表 */}
                  </div>
                  <Textarea placeholder="添加评论..." />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsDetailOpen(false)}>
                关闭
              </Button>
              <Button variant="primary">
                更新状态
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 创建工单对话框 */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent style={{ maxWidth: '600px' }}>
            <DialogHeader>
              <DialogTitle>创建新工单</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'grid', gap: '1rem', marginBottom: '1rem' }}>
              <TextField
                label="工单标题"
                required
                value={newTicket.title}
                onChange={(e) => setNewTicket({ ...newTicket, title: e.target.value })}
              />
              <Textarea
                label="工单描述"
                required
                rows={4}
                value={newTicket.description}
                onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
              />
              <Select
                label="工单类型"
                placeholder="选择类型"
                value={newTicket.type}
                onOptionSelect={(e) => setNewTicket({ ...newTicket, type: e.selectedOptions[0]?.value || '' })}
              >
                <SelectItem value="Bug" text="Bug" />
                <SelectItem value="需求" text="需求" />
                <SelectItem value="功能" text="功能" />
              </Select>
              <Select
                label="优先级"
                placeholder="选择优先级"
                value={newTicket.priority}
                onOptionSelect={(e) => setNewTicket({ ...newTicket, priority: e.selectedOptions[0]?.value as 'low' | 'medium' | 'high' | 'urgent' || 'medium' })}
              >
                <SelectItem value="low" text="低" />
                <SelectItem value="medium" text="中" />
                <SelectItem value="high" text="高" />
                <SelectItem value="urgent" text="紧急" />
              </Select>
              <TextField
                label="截止日期"
                type="date"
                value={newTicket.dueDate}
                onChange={(e) => setNewTicket({ ...newTicket, dueDate: e.target.value })}
              />
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>
                取消
              </Button>
              <Button variant="primary" onClick={handleCreateTicket}>
                创建
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default TicketsPage;