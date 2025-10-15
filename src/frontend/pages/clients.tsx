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
  Tooltip
} from '@fluentui/react-components';
import {
  SearchIcon,
  PlusIcon,
  FilterIcon,
  DownloadIcon,
  UploadIcon,
  ChevronDownIcon,
  EditIcon,
  TrashIcon,
  PhoneIcon,
  MailIcon,
  MapPinIcon,
  CalendarIcon,
  ClockIcon,
  MoreHorizontalIcon,
  AlertCircleIcon,
  TrendingUpIcon,
  CheckCircleIcon,
  UserPlusIcon,
  UserMinusIcon,
  FileTextIcon
} from '@fluentui/react-icons';
import { clientAPI } from '../src/services/apiService';

// 定义客户接口
interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  status: 'active' | 'inactive' | 'archived';
  company: string;
  contactPerson: string;
  industry: string;
  createdAt: string;
  updatedAt: string;
  totalContracts: number;
  totalProjects: number;
  logo?: string;
}

// 定义创建客户接口
interface CreateClientDto {
  name: string;
  email: string;
  phone: string;
  address: string;
  status: 'active' | 'inactive';
  company: string;
  contactPerson: string;
  industry: string;
}

// 定义更新客户接口
interface UpdateClientDto {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  status?: 'active' | 'inactive' | 'archived';
  company?: string;
  contactPerson?: string;
  industry?: string;
}

const ClientsPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [selectedClients, setSelectedClients] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [industryFilter, setIndustryFilter] = useState<string>('all');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTab, setSelectedTab] = useState('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isClientDetailOpen, setIsClientDetailOpen] = useState(false);
  const [currentClient, setCurrentClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState<CreateClientDto | UpdateClientDto>({
    name: '',
    email: '',
    phone: '',
    address: '',
    status: 'active',
    company: '',
    contactPerson: '',
    industry: ''
  });
  const [industries, setIndustries] = useState<string[]>([]);

  // 处理登出
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  // 获取客户列表
  const fetchClients = async () => {
    setLoading(true);
    try {
      const response = await clientAPI.getClients();
      setClients(response.data || []);
      setFilteredClients(response.data || []);
      
      // 提取所有行业用于筛选
      const uniqueIndustries = [...new Set(response.data.map((client: Client) => client.industry))];
      setIndustries(uniqueIndustries);
    } catch (error) {
      console.error('获取客户列表失败', error);
    } finally {
      setLoading(false);
    }
  };

  // 获取客户详情
  const fetchClientDetail = async (clientId: string) => {
    try {
      const response = await clientAPI.getClientById(clientId);
      setCurrentClient(response.data);
    } catch (error) {
      console.error('获取客户详情失败', error);
    }
  };

  // 创建客户
  const handleCreateClient = async () => {
    try {
      await clientAPI.createClient(formData as CreateClientDto);
      setIsCreateDialogOpen(false);
      // 重置表单
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        status: 'active',
        company: '',
        contactPerson: '',
        industry: ''
      });
      // 重新获取客户列表
      fetchClients();
    } catch (error) {
      console.error('创建客户失败', error);
    }
  };

  // 更新客户
  const handleUpdateClient = async () => {
    if (!currentClient) return;
    try {
      await clientAPI.updateClient(currentClient.id, formData as UpdateClientDto);
      setIsEditDialogOpen(false);
      // 重新获取客户列表
      fetchClients();
    } catch (error) {
      console.error('更新客户失败', error);
    }
  };

  // 删除客户
  const handleDeleteClient = async () => {
    if (!currentClient) return;
    try {
      await clientAPI.deleteClient(currentClient.id);
      setIsDeleteDialogOpen(false);
      // 重新获取客户列表
      fetchClients();
    } catch (error) {
      console.error('删除客户失败', error);
    }
  };

  // 处理表单变化
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 处理状态变化
  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' | 'archived' }));
  };

  // 处理搜索和筛选
  const handleSearchAndFilter = () => {
    let result = [...clients];
    
    // 搜索筛选
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(client => 
        client.name.toLowerCase().includes(query) ||
        client.company.toLowerCase().includes(query) ||
        client.contactPerson.toLowerCase().includes(query) ||
        client.email.toLowerCase().includes(query)
      );
    }
    
    // 状态筛选
    if (statusFilter !== 'all') {
      result = result.filter(client => client.status === statusFilter);
    }
    
    // 行业筛选
    if (industryFilter !== 'all') {
      result = result.filter(client => client.industry === industryFilter);
    }
    
    // 标签页筛选
    if (selectedTab !== 'all') {
      result = result.filter(client => client.status === selectedTab);
    }
    
    setFilteredClients(result);
    setCurrentPage(1); // 重置到第一页
  };

  // 处理选择客户
  const handleSelectClient = (clientId: string) => {
    setSelectedClients(prev => 
      prev.includes(clientId) 
        ? prev.filter(id => id !== clientId) 
        : [...prev, clientId]
    );
  };

  // 处理全选
  const handleSelectAll = () => {
    if (selectedClients.length === filteredClients.length) {
      setSelectedClients([]);
    } else {
      setSelectedClients(filteredClients.map(client => client.id));
    }
  };

  // 打开创建对话框
  const openCreateDialog = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      status: 'active',
      company: '',
      contactPerson: '',
      industry: ''
    });
    setIsCreateDialogOpen(true);
  };

  // 打开编辑对话框
  const openEditDialog = (client: Client) => {
    setCurrentClient(client);
    setFormData({
      name: client.name,
      email: client.email,
      phone: client.phone,
      address: client.address,
      status: client.status,
      company: client.company,
      contactPerson: client.contactPerson,
      industry: client.industry
    });
    setIsEditDialogOpen(true);
  };

  // 打开删除对话框
  const openDeleteDialog = (client: Client) => {
    setCurrentClient(client);
    setIsDeleteDialogOpen(true);
  };

  // 打开客户详情
  const openClientDetail = (client: Client) => {
    setCurrentClient(client);
    setIsClientDetailOpen(true);
  };

  // 分页逻辑
  const totalPages = Math.ceil(filteredClients.length / pageSize);
  const paginatedClients = filteredClients.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // 初始加载
  useEffect(() => {
    fetchClients();
  }, []);

  // 搜索和筛选变化时重新应用筛选
  useEffect(() => {
    handleSearchAndFilter();
  }, [searchQuery, statusFilter, industryFilter, selectedTab, clients]);

  // 模拟数据（在API调用失败时使用）
  useEffect(() => {
    if (loading && clients.length === 0) {
      // 模拟API延迟
      const timer = setTimeout(() => {
        const mockClients: Client[] = [
          {
            id: '1',
            name: '张三',
            email: 'zhangsan@example.com',
            phone: '13800138000',
            address: '北京市朝阳区建国路88号',
            status: 'active',
            company: '北京科技有限公司',
            contactPerson: '张三',
            industry: '科技',
            createdAt: '2023-01-15T08:30:00Z',
            updatedAt: '2023-05-20T14:45:00Z',
            totalContracts: 5,
            totalProjects: 3
          },
          {
            id: '2',
            name: '李四',
            email: 'lisi@example.com',
            phone: '13900139000',
            address: '上海市浦东新区陆家嘴金融中心',
            status: 'active',
            company: '上海金融服务有限公司',
            contactPerson: '李四',
            industry: '金融',
            createdAt: '2023-02-10T10:15:00Z',
            updatedAt: '2023-06-15T16:20:00Z',
            totalContracts: 3,
            totalProjects: 2
          },
          {
            id: '3',
            name: '王五',
            email: 'wangwu@example.com',
            phone: '13700137000',
            address: '广州市天河区天河路385号',
            status: 'inactive',
            company: '广州贸易有限公司',
            contactPerson: '王五',
            industry: '贸易',
            createdAt: '2023-03-05T14:20:00Z',
            updatedAt: '2023-04-10T09:10:00Z',
            totalContracts: 2,
            totalProjects: 1
          },
          {
            id: '4',
            name: '赵六',
            email: 'zhaoliu@example.com',
            phone: '13600136000',
            address: '深圳市南山区科技园',
            status: 'active',
            company: '深圳创新科技有限公司',
            contactPerson: '赵六',
            industry: '科技',
            createdAt: '2023-04-20T16:40:00Z',
            updatedAt: '2023-07-05T11:30:00Z',
            totalContracts: 7,
            totalProjects: 5
          },
          {
            id: '5',
            name: '钱七',
            email: 'qianqi@example.com',
            phone: '13500135000',
            address: '杭州市西湖区文三路',
            status: 'archived',
            company: '杭州电子商务有限公司',
            contactPerson: '钱七',
            industry: '电子商务',
            createdAt: '2023-01-05T09:15:00Z',
            updatedAt: '2023-03-15T15:45:00Z',
            totalContracts: 4,
            totalProjects: 2
          }
        ];
        
        setClients(mockClients);
        setFilteredClients(mockClients);
        
        // 提取所有行业用于筛选
        const uniqueIndustries = [...new Set(mockClients.map(client => client.industry))];
        setIndustries(uniqueIndustries);
        
        setLoading(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [loading, clients.length]);

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  // 获取状态样式
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'active':
        return { backgroundColor: '#d1fae5', color: '#065f46', label: '活跃' };
      case 'inactive':
        return { backgroundColor: '#fef3c7', color: '#92400e', label: '非活跃' };
      case 'archived':
        return { backgroundColor: '#f3f4f6', color: '#6b7280', label: '已归档' };
      default:
        return { backgroundColor: '#f3f4f6', color: '#6b7280', label: status };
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
          <Spinner size="large" />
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
          <Typography variant="h3">客户管理</Typography>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button variant="ghost" icon={<DownloadIcon />}>导出</Button>
            <Button variant="ghost" icon={<UploadIcon />}>导入</Button>
            <Button onClick={openCreateDialog} icon={<PlusIcon />}>新增客户</Button>
          </div>
        </div>

        {/* 标签页 */}
        <Tabs defaultValue="all" value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList>
            <TabsTrigger value="all">全部 ({clients.length})</TabsTrigger>
            <TabsTrigger value="active">活跃 ({clients.filter(c => c.status === 'active').length})</TabsTrigger>
            <TabsTrigger value="inactive">非活跃 ({clients.filter(c => c.status === 'inactive').length})</TabsTrigger>
            <TabsTrigger value="archived">已归档 ({clients.filter(c => c.status === 'archived').length})</TabsTrigger>
          </TabsList>

          <TabsContent value={selectedTab} style={{ marginTop: '1.5rem' }}>
            {/* 搜索和筛选 */}
            <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: '1rem',
                '@media (min-width: 768px)': {
                  gridTemplateColumns: '2fr 1fr 1fr'
                }
              }}>
                <div style={{ position: 'relative' }}>
                  <SearchIcon style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
                  <Input
                    placeholder="搜索客户名称、公司或联系人"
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
                  <SelectItem value="active" text="活跃" />
                  <SelectItem value="inactive" text="非活跃" />
                  <SelectItem value="archived" text="已归档" />
                </Select>
                <Select
                  value={industryFilter}
                  onOptionSelect={(e) => setIndustryFilter(e.selectedOptions[0]?.value || 'all')}
                >
                  <SelectItem value="all" text="全部行业" />
                  {industries.map(industry => (
                    <SelectItem key={industry} value={industry} text={industry} />
                  ))}
                </Select>
              </div>
            </Card>

            {/* 客户列表表格 */}
            <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead style={{ width: '40px' }}>
                      <Checkbox
                        checked={selectedClients.length === filteredClients.length && filteredClients.length > 0}
                        indeterminate={selectedClients.length > 0 && selectedClients.length < filteredClients.length}
                        onChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead>客户信息</TableHead>
                    <TableHead>公司</TableHead>
                    <TableHead>联系方式</TableHead>
                    <TableHead>行业</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>合同数</TableHead>
                    <TableHead>项目数</TableHead>
                    <TableHead>创建日期</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedClients.length > 0 ? (
                    paginatedClients.map(client => {
                      const statusStyle = getStatusStyle(client.status);
                      return (
                        <TableRow key={client.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedClients.includes(client.id)}
                              onChange={() => handleSelectClient(client.id)}
                            />
                          </TableCell>
                          <TableCell>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <Avatar name={client.name} />
                              <div>
                                <Typography variant="body1" fontWeight="bold">{client.name}</Typography>
                                <Typography variant="body2" color="secondary">联系人: {client.contactPerson}</Typography>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{client.company}</TableCell>
                          <TableCell>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.25rem' }}>
                                <MailIcon size={14} color="#6b7280" />
                                <Typography variant="body2">{client.email}</Typography>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <PhoneIcon size={14} color="#6b7280" />
                                <Typography variant="body2">{client.phone}</Typography>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{client.industry}</TableCell>
                          <TableCell>
                            <Badge style={{ backgroundColor: statusStyle.backgroundColor, color: statusStyle.color }}>
                              {statusStyle.label}
                            </Badge>
                          </TableCell>
                          <TableCell>{client.totalContracts}</TableCell>
                          <TableCell>{client.totalProjects}</TableCell>
                          <TableCell>{formatDate(client.createdAt)}</TableCell>
                          <TableCell>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <Tooltip content="查看详情">
                                <Button variant="ghost" size="small" onClick={() => openClientDetail(client)}>
                                  <FileTextIcon size={16} />
                                </Button>
                              </Tooltip>
                              <Tooltip content="编辑">
                                <Button variant="ghost" size="small" onClick={() => openEditDialog(client)}>
                                  <EditIcon size={16} />
                                </Button>
                              </Tooltip>
                              <Tooltip content="删除">
                                <Button variant="ghost" size="small" onClick={() => openDeleteDialog(client)}>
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
                      <TableCell colSpan={10} style={{ textAlign: 'center', padding: '2rem' }}>
                        <Typography>No clients found</Typography>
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
                显示 {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredClients.length)} 条，共 {filteredClients.length} 条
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

        {/* 创建客户对话框 */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent style={{ maxWidth: '600px' }}>
            <DialogHeader>
              <DialogTitle>新增客户</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', marginTop: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                <div>
                  <Label htmlFor="name">客户名称</Label>
                  <TextField
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="请输入客户名称"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="company">公司名称</Label>
                  <TextField
                    id="company"
                    name="company"
                    value={formData.company}
                    onChange={handleFormChange}
                    placeholder="请输入公司名称"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactPerson">联系人</Label>
                  <TextField
                    id="contactPerson"
                    name="contactPerson"
                    value={formData.contactPerson}
                    onChange={handleFormChange}
                    placeholder="请输入联系人姓名"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="industry">行业</Label>
                  <TextField
                    id="industry"
                    name="industry"
                    value={formData.industry}
                    onChange={handleFormChange}
                    placeholder="请输入行业"
                  />
                </div>
                <div>
                  <Label htmlFor="email">电子邮箱</Label>
                  <TextField
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="请输入电子邮箱"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">联系电话</Label>
                  <TextField
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="请输入联系电话"
                    required
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <Label htmlFor="address">联系地址</Label>
                  <TextField
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleFormChange}
                    placeholder="请输入联系地址"
                    multiline
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="status">状态</Label>
                  <Select
                    id="status"
                    name="status"
                    value={formData.status}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, status: e.selectedOptions[0]?.value as 'active' | 'inactive' }))}
                  >
                    <SelectItem value="active" text="活跃" />
                    <SelectItem value="inactive" text="非活跃" />
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsCreateDialogOpen(false)}>取消</Button>
              <Button onClick={handleCreateClient}>创建</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 编辑客户对话框 */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent style={{ maxWidth: '600px' }}>
            <DialogHeader>
              <DialogTitle>编辑客户</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', marginTop: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                <div>
                  <Label htmlFor="edit-name">客户名称</Label>
                  <TextField
                    id="edit-name"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="请输入客户名称"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-company">公司名称</Label>
                  <TextField
                    id="edit-company"
                    name="company"
                    value={formData.company}
                    onChange={handleFormChange}
                    placeholder="请输入公司名称"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-contactPerson">联系人</Label>
                  <TextField
                    id="edit-contactPerson"
                    name="contactPerson"
                    value={formData.contactPerson}
                    onChange={handleFormChange}
                    placeholder="请输入联系人姓名"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-industry">行业</Label>
                  <TextField
                    id="edit-industry"
                    name="industry"
                    value={formData.industry}
                    onChange={handleFormChange}
                    placeholder="请输入行业"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-email">电子邮箱</Label>
                  <TextField
                    id="edit-email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="请输入电子邮箱"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-phone">联系电话</Label>
                  <TextField
                    id="edit-phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="请输入联系电话"
                    required
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <Label htmlFor="edit-address">联系地址</Label>
                  <TextField
                    id="edit-address"
                    name="address"
                    value={formData.address}
                    onChange={handleFormChange}
                    placeholder="请输入联系地址"
                    multiline
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-status">状态</Label>
                  <Select
                    id="edit-status"
                    name="status"
                    value={formData.status}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, status: e.selectedOptions[0]?.value as 'active' | 'inactive' | 'archived' }))}
                  >
                    <SelectItem value="active" text="活跃" />
                    <SelectItem value="inactive" text="非活跃" />
                    <SelectItem value="archived" text="已归档" />
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)}>取消</Button>
              <Button onClick={handleUpdateClient}>保存</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 删除客户对话框 */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>确认删除</DialogTitle>
            </DialogHeader>
            <div style={{ marginTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <AlertCircleIcon size={24} color="#ef4444" />
                <Typography variant="body1">
                  您确定要删除客户 <strong>{currentClient?.name}</strong> 吗？此操作无法撤销。
                </Typography>
              </div>
              <Typography variant="body2" color="secondary">
                删除此客户将不会影响相关的合同和项目，但客户相关信息将从客户列表中移除。
              </Typography>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)}>取消</Button>
              <Button variant="destructive" onClick={handleDeleteClient}>删除</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 客户详情对话框 */}
        {currentClient && (
          <Dialog open={isClientDetailOpen} onOpenChange={setIsClientDetailOpen}>
            <DialogContent style={{ maxWidth: '800px' }}>
              <DialogHeader>
                <DialogTitle>客户详情</DialogTitle>
              </DialogHeader>
              <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                  <Avatar name={currentClient.name} size={80} />
                  <div>
                    <Typography variant="h4">{currentClient.name}</Typography>
                    <Typography variant="body1" color="secondary">{currentClient.company}</Typography>
                    <div style={{ marginTop: '0.5rem' }}>
                      <Badge style={{ 
                        backgroundColor: getStatusStyle(currentClient.status).backgroundColor, 
                        color: getStatusStyle(currentClient.status).color,
                        marginRight: '0.5rem'
                      }}>
                        {getStatusStyle(currentClient.status).label}
                      </Badge>
                      <Badge variant="outline">{currentClient.industry}</Badge>
                    </div>
                  </div>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                  <div>
                    <Typography variant="h6" style={{ marginBottom: '1rem' }}>联系信息</Typography>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><UserPlusIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">联系人</Typography>
                          <Typography>{currentClient.contactPerson}</Typography>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><MailIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">电子邮箱</Typography>
                          <Typography>{currentClient.email}</Typography>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><PhoneIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">联系电话</Typography>
                          <Typography>{currentClient.phone}</Typography>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><MapPinIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">联系地址</Typography>
                          <Typography>{currentClient.address}</Typography>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <Typography variant="h6" style={{ marginBottom: '1rem' }}>业务信息</Typography>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><FileTextIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">合同数量</Typography>
                          <Typography>{currentClient.totalContracts}</Typography>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><TrendingUpIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">项目数量</Typography>
                          <Typography>{currentClient.totalProjects}</Typography>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><CalendarIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">创建日期</Typography>
                          <Typography>{formatDate(currentClient.createdAt)}</Typography>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><ClockIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">更新日期</Typography>
                          <Typography>{formatDate(currentClient.updatedAt)}</Typography>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setIsClientDetailOpen(false)}>关闭</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </Layout>
  );
};

export default ClientsPage;