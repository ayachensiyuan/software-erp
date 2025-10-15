import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '../src/components/Layout';
import {
  Card,
  Typography,
  Button,
  TextField,
  Avatar,
  ActivityIndicator,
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
  Switch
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
  CheckCircleIcon,
  UserPlusIcon,
  UserMinusIcon,
  ShieldIcon,
  UsersIcon,
  LockIcon,
  UnlockIcon
} from '@fluentui/react-icons';
import { userAPI } from '../src/services/apiService';

// 定义用户接口
interface User {
  id: string;
  username: string;
  email: string;
  phone?: string;
  role: 'admin' | 'manager' | 'user' | 'guest';
  status: 'active' | 'inactive' | 'locked';
  department?: string;
  position?: string;
  createdAt: string;
  updatedAt: string;
  lastLogin?: string;
  fullName: string;
  avatar?: string;
}

// 定义创建用户接口
interface CreateUserDto {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role: 'admin' | 'manager' | 'user' | 'guest';
  department?: string;
  position?: string;
}

// 定义更新用户接口
interface UpdateUserDto {
  username?: string;
  email?: string;
  fullName?: string;
  phone?: string;
  role?: 'admin' | 'manager' | 'user' | 'guest';
  status?: 'active' | 'inactive' | 'locked';
  department?: string;
  position?: string;
}

const UsersPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTab, setSelectedTab] = useState('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isUserDetailOpen, setIsUserDetailOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<CreateUserDto | UpdateUserDto>({
    username: '',
    email: '',
    password: '',
    fullName: '',
    role: 'user'
  });
  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [departments, setDepartments] = useState<string[]>([]);

  // 处理登出
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  // 获取用户列表
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await userAPI.getUsers();
      setUsers(response.data || []);
      setFilteredUsers(response.data || []);
      
      // 提取所有部门用于筛选
      const uniqueDepartments = [...new Set(response.data.filter((user: User) => user.department).map((user: User) => user.department!))];
      setDepartments(uniqueDepartments);
    } catch (error) {
      console.error('获取用户列表失败', error);
    } finally {
      setLoading(false);
    }
  };

  // 获取用户详情
  const fetchUserDetail = async (userId: string) => {
    try {
      const response = await userAPI.getUserById(userId);
      setCurrentUser(response.data);
    } catch (error) {
      console.error('获取用户详情失败', error);
    }
  };

  // 创建用户
  const handleCreateUser = async () => {
    try {
      await userAPI.createUser(formData as CreateUserDto);
      setIsCreateDialogOpen(false);
      // 重置表单
      setFormData({
        username: '',
        email: '',
        password: '',
        fullName: '',
        role: 'user'
      });
      // 重新获取用户列表
      fetchUsers();
    } catch (error) {
      console.error('创建用户失败', error);
    }
  };

  // 更新用户
  const handleUpdateUser = async () => {
    if (!currentUser) return;
    try {
      await userAPI.updateUser(currentUser.id, formData as UpdateUserDto);
      setIsEditDialogOpen(false);
      // 重新获取用户列表
      fetchUsers();
    } catch (error) {
      console.error('更新用户失败', error);
    }
  };

  // 删除用户
  const handleDeleteUser = async () => {
    if (!currentUser) return;
    try {
      await userAPI.deleteUser(currentUser.id);
      setIsDeleteDialogOpen(false);
      // 重新获取用户列表
      fetchUsers();
    } catch (error) {
      console.error('删除用户失败', error);
    }
  };

  // 修改密码
  const handleChangePassword = async () => {
    if (!currentUser) return;
    try {
      await userAPI.changePassword(currentUser.id, passwordData);
      setIsChangePasswordOpen(false);
      // 重置密码表单
      setPasswordData({
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('修改密码失败', error);
    }
  };

  // 切换用户状态
  const handleToggleStatus = async (userId: string, currentStatus: string) => {
    try {
      await userAPI.updateUser(userId, {
        status: currentStatus === 'active' ? 'inactive' : 'active'
      } as UpdateUserDto);
      // 重新获取用户列表
      fetchUsers();
    } catch (error) {
      console.error('切换用户状态失败', error);
    }
  };

  // 处理表单变化
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 处理密码表单变化
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  // 处理搜索和筛选
  const handleSearchAndFilter = () => {
    let result = [...users];
    
    // 搜索筛选
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(user => 
        user.username.toLowerCase().includes(query) ||
        user.fullName.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        (user.department && user.department.toLowerCase().includes(query))
      );
    }
    
    // 角色筛选
    if (roleFilter !== 'all') {
      result = result.filter(user => user.role === roleFilter);
    }
    
    // 状态筛选
    if (statusFilter !== 'all') {
      result = result.filter(user => user.status === statusFilter);
    }
    
    // 部门筛选
    if (departmentFilter !== 'all') {
      result = result.filter(user => user.department === departmentFilter);
    }
    
    // 标签页筛选
    if (selectedTab !== 'all') {
      result = result.filter(user => user.role === selectedTab);
    }
    
    setFilteredUsers(result);
    setCurrentPage(1); // 重置到第一页
  };

  // 处理选择用户
  const handleSelectUser = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId) 
        : [...prev, userId]
    );
  };

  // 处理全选
  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id));
    }
  };

  // 打开创建对话框
  const openCreateDialog = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      fullName: '',
      role: 'user'
    });
    setIsCreateDialogOpen(true);
  };

  // 打开编辑对话框
  const openEditDialog = (user: User) => {
    setCurrentUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      status: user.status,
      department: user.department,
      position: user.position
    });
    setIsEditDialogOpen(true);
  };

  // 打开删除对话框
  const openDeleteDialog = (user: User) => {
    setCurrentUser(user);
    setIsDeleteDialogOpen(true);
  };

  // 打开用户详情
  const openUserDetail = (user: User) => {
    setCurrentUser(user);
    setIsUserDetailOpen(true);
  };

  // 打开修改密码对话框
  const openChangePasswordDialog = (user: User) => {
    setCurrentUser(user);
    setPasswordData({
      newPassword: '',
      confirmPassword: ''
    });
    setIsChangePasswordOpen(true);
  };

  // 分页逻辑
  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // 初始加载
  useEffect(() => {
    fetchUsers();
  }, []);

  // 搜索和筛选变化时重新应用筛选
  useEffect(() => {
    handleSearchAndFilter();
  }, [searchQuery, roleFilter, statusFilter, departmentFilter, selectedTab, users]);

  // 模拟数据（在API调用失败时使用）
  useEffect(() => {
    if (loading && users.length === 0) {
      // 模拟API延迟
      const timer = setTimeout(() => {
        const mockUsers: User[] = [
          {
            id: '1',
            username: 'admin',
            email: 'admin@example.com',
            phone: '13800138000',
            role: 'admin',
            status: 'active',
            department: '管理部',
            position: '管理员',
            createdAt: '2023-01-15T08:30:00Z',
            updatedAt: '2023-05-20T14:45:00Z',
            lastLogin: '2023-07-10T09:15:00Z',
            fullName: '系统管理员'
          },
          {
            id: '2',
            username: 'manager1',
            email: 'manager1@example.com',
            phone: '13900139000',
            role: 'manager',
            status: 'active',
            department: '运营部',
            position: '运营经理',
            createdAt: '2023-02-10T10:15:00Z',
            updatedAt: '2023-06-15T16:20:00Z',
            lastLogin: '2023-07-09T16:30:00Z',
            fullName: '李经理'
          },
          {
            id: '3',
            username: 'user1',
            email: 'user1@example.com',
            phone: '13700137000',
            role: 'user',
            status: 'active',
            department: '技术部',
            position: '开发工程师',
            createdAt: '2023-03-05T14:20:00Z',
            updatedAt: '2023-04-10T09:10:00Z',
            lastLogin: '2023-07-08T11:45:00Z',
            fullName: '张工'
          },
          {
            id: '4',
            username: 'user2',
            email: 'user2@example.com',
            phone: '13600136000',
            role: 'user',
            status: 'inactive',
            department: '技术部',
            position: '测试工程师',
            createdAt: '2023-04-20T16:40:00Z',
            updatedAt: '2023-07-05T11:30:00Z',
            lastLogin: '2023-06-20T14:20:00Z',
            fullName: '王工'
          },
          {
            id: '5',
            username: 'guest1',
            email: 'guest1@example.com',
            role: 'guest',
            status: 'active',
            department: '市场部',
            position: '实习生',
            createdAt: '2023-01-05T09:15:00Z',
            updatedAt: '2023-03-15T15:45:00Z',
            lastLogin: '2023-07-07T10:00:00Z',
            fullName: '赵实习生'
          }
        ];
        
        setUsers(mockUsers);
        setFilteredUsers(mockUsers);
        
        // 提取所有部门用于筛选
        const uniqueDepartments = [...new Set(mockUsers.filter(user => user.department).map(user => user.department!))];
        setDepartments(uniqueDepartments);
        
        setLoading(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [loading, users.length]);

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // 获取角色样式
  const getRoleStyle = (role: string) => {
    switch (role) {
      case 'admin':
        return { backgroundColor: '#fef2f2', color: '#b91c1c', label: '管理员' };
      case 'manager':
        return { backgroundColor: '#dbeafe', color: '#1e40af', label: '经理' };
      case 'user':
        return { backgroundColor: '#ecfdf5', color: '#065f46', label: '普通用户' };
      case 'guest':
        return { backgroundColor: '#f3f4f6', color: '#6b7280', label: '访客' };
      default:
        return { backgroundColor: '#f3f4f6', color: '#6b7280', label: role };
    }
  };

  // 获取状态样式
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'active':
        return { backgroundColor: '#d1fae5', color: '#065f46', label: '活跃' };
      case 'inactive':
        return { backgroundColor: '#fef3c7', color: '#92400e', label: '非活跃' };
      case 'locked':
        return { backgroundColor: '#fee2e2', color: '#dc2626', label: '锁定' };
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
          <Typography variant="h3">用户管理</Typography>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button variant="ghost" icon={<DownloadIcon />}>导出</Button>
            <Button variant="ghost" icon={<UploadIcon />}>导入</Button>
            <Button onClick={openCreateDialog} icon={<PlusIcon />}>新增用户</Button>
          </div>
        </div>

        {/* 标签页 */}
        <Tabs defaultValue="all" value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList>
            <TabsTrigger value="all">全部 ({users.length})</TabsTrigger>
            <TabsTrigger value="admin">管理员 ({users.filter(u => u.role === 'admin').length})</TabsTrigger>
            <TabsTrigger value="manager">经理 ({users.filter(u => u.role === 'manager').length})</TabsTrigger>
            <TabsTrigger value="user">普通用户 ({users.filter(u => u.role === 'user').length})</TabsTrigger>
            <TabsTrigger value="guest">访客 ({users.filter(u => u.role === 'guest').length})</TabsTrigger>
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
                    placeholder="搜索用户名、姓名或邮箱"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ paddingLeft: '2.5rem', width: '100%' }}
                  />
                </div>
                <Select
                  value={roleFilter}
                  onOptionSelect={(e) => setRoleFilter(e.selectedOptions[0]?.value || 'all')}
                >
                  <SelectItem value="all" text="全部角色" />
                  <SelectItem value="admin" text="管理员" />
                  <SelectItem value="manager" text="经理" />
                  <SelectItem value="user" text="普通用户" />
                  <SelectItem value="guest" text="访客" />
                </Select>
                <Select
                  value={statusFilter}
                  onOptionSelect={(e) => setStatusFilter(e.selectedOptions[0]?.value || 'all')}
                >
                  <SelectItem value="all" text="全部状态" />
                  <SelectItem value="active" text="活跃" />
                  <SelectItem value="inactive" text="非活跃" />
                  <SelectItem value="locked" text="锁定" />
                </Select>
                <Select
                  value={departmentFilter}
                  onOptionSelect={(e) => setDepartmentFilter(e.selectedOptions[0]?.value || 'all')}
                >
                  <SelectItem value="all" text="全部部门" />
                  {departments.map(department => (
                    <SelectItem key={department} value={department} text={department} />
                  ))}
                </Select>
              </div>
            </Card>

            {/* 用户列表表格 */}
            <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead style={{ width: '40px' }}>
                      <Checkbox
                        checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                        indeterminate={selectedUsers.length > 0 && selectedUsers.length < filteredUsers.length}
                        onChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead>用户信息</TableHead>
                    <TableHead>部门</TableHead>
                    <TableHead>职位</TableHead>
                    <TableHead>角色</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>上次登录</TableHead>
                    <TableHead>创建日期</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedUsers.length > 0 ? (
                    paginatedUsers.map(user => {
                      const roleStyle = getRoleStyle(user.role);
                      const statusStyle = getStatusStyle(user.status);
                      return (
                        <TableRow key={user.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedUsers.includes(user.id)}
                              onChange={() => handleSelectUser(user.id)}
                            />
                          </TableCell>
                          <TableCell>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <Avatar name={user.fullName} src={user.avatar} />
                              <div>
                                <Typography variant="body1" fontWeight="bold">{user.fullName}</Typography>
                                <Typography variant="body2" color="secondary">{user.username}</Typography>
                                <Typography variant="body2" color="secondary">{user.email}</Typography>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{user.department || '-'}</TableCell>
                          <TableCell>{user.position || '-'}</TableCell>
                          <TableCell>
                            <Badge style={{ backgroundColor: roleStyle.backgroundColor, color: roleStyle.color }}>
                              {roleStyle.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <Badge style={{ backgroundColor: statusStyle.backgroundColor, color: statusStyle.color }}>
                                {statusStyle.label}
                              </Badge>
                              {user.role !== 'admin' && (
                                <Switch
                                  checked={user.status === 'active'}
                                  onChange={() => handleToggleStatus(user.id, user.status)}
                                  aria-label="切换用户状态"
                                />
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{user.lastLogin ? formatDate(user.lastLogin) : '-'}</TableCell>
                          <TableCell>{formatDate(user.createdAt)}</TableCell>
                          <TableCell>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <Tooltip content="查看详情">
                                <Button variant="ghost" size="small" onClick={() => openUserDetail(user)}>
                                  <UserPlusIcon size={16} />
                                </Button>
                              </Tooltip>
                              <Tooltip content="编辑">
                                <Button variant="ghost" size="small" onClick={() => openEditDialog(user)}>
                                  <EditIcon size={16} />
                                </Button>
                              </Tooltip>
                              <Tooltip content="修改密码">
                                <Button variant="ghost" size="small" onClick={() => openChangePasswordDialog(user)}>
                                  <LockIcon size={16} />
                                </Button>
                              </Tooltip>
                              {user.role !== 'admin' && (
                                <Tooltip content="删除">
                                  <Button variant="ghost" size="small" onClick={() => openDeleteDialog(user)}>
                                    <TrashIcon size={16} />
                                  </Button>
                                </Tooltip>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={10} style={{ textAlign: 'center', padding: '2rem' }}>
                        <Typography>No users found</Typography>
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
                显示 {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredUsers.length)} 条，共 {filteredUsers.length} 条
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

        {/* 创建用户对话框 */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent style={{ maxWidth: '600px' }}>
            <DialogHeader>
              <DialogTitle>新增用户</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', marginTop: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                <div>
                  <Label htmlFor="username">用户名</Label>
                  <TextField
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleFormChange}
                    placeholder="请输入用户名"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="fullName">姓名</Label>
                  <TextField
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleFormChange}
                    placeholder="请输入姓名"
                    required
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
                  <Label htmlFor="password">密码</Label>
                  <TextField
                    id="password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleFormChange}
                    placeholder="请输入密码"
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
                  />
                </div>
                <div>
                  <Label htmlFor="role">角色</Label>
                  <Select
                    id="role"
                    name="role"
                    value={formData.role}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, role: e.selectedOptions[0]?.value as 'admin' | 'manager' | 'user' | 'guest' }))}
                  >
                    <SelectItem value="admin" text="管理员" />
                    <SelectItem value="manager" text="经理" />
                    <SelectItem value="user" text="普通用户" />
                    <SelectItem value="guest" text="访客" />
                  </Select>
                </div>
                <div>
                  <Label htmlFor="department">部门</Label>
                  <TextField
                    id="department"
                    name="department"
                    value={formData.department}
                    onChange={handleFormChange}
                    placeholder="请输入部门"
                  />
                </div>
                <div>
                  <Label htmlFor="position">职位</Label>
                  <TextField
                    id="position"
                    name="position"
                    value={formData.position}
                    onChange={handleFormChange}
                    placeholder="请输入职位"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsCreateDialogOpen(false)}>取消</Button>
              <Button onClick={handleCreateUser}>创建</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 编辑用户对话框 */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent style={{ maxWidth: '600px' }}>
            <DialogHeader>
              <DialogTitle>编辑用户</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', marginTop: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                <div>
                  <Label htmlFor="edit-username">用户名</Label>
                  <TextField
                    id="edit-username"
                    name="username"
                    value={formData.username}
                    onChange={handleFormChange}
                    placeholder="请输入用户名"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-fullName">姓名</Label>
                  <TextField
                    id="edit-fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleFormChange}
                    placeholder="请输入姓名"
                    required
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
                  <Label htmlFor="edit-role">角色</Label>
                  <Select
                    id="edit-role"
                    name="role"
                    value={formData.role}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, role: e.selectedOptions[0]?.value as 'admin' | 'manager' | 'user' | 'guest' }))}
                  >
                    <SelectItem value="admin" text="管理员" />
                    <SelectItem value="manager" text="经理" />
                    <SelectItem value="user" text="普通用户" />
                    <SelectItem value="guest" text="访客" />
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-phone">联系电话</Label>
                  <TextField
                    id="edit-phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="请输入联系电话"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-status">状态</Label>
                  <Select
                    id="edit-status"
                    name="status"
                    value={formData.status}
                    onOptionSelect={(e) => setFormData(prev => ({ ...prev, status: e.selectedOptions[0]?.value as 'active' | 'inactive' | 'locked' }))}
                  >
                    <SelectItem value="active" text="活跃" />
                    <SelectItem value="inactive" text="非活跃" />
                    <SelectItem value="locked" text="锁定" />
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-department">部门</Label>
                  <TextField
                    id="edit-department"
                    name="department"
                    value={formData.department}
                    onChange={handleFormChange}
                    placeholder="请输入部门"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-position">职位</Label>
                  <TextField
                    id="edit-position"
                    name="position"
                    value={formData.position}
                    onChange={handleFormChange}
                    placeholder="请输入职位"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)}>取消</Button>
              <Button onClick={handleUpdateUser}>保存</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 删除用户对话框 */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>确认删除</DialogTitle>
            </DialogHeader>
            <div style={{ marginTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <AlertCircleIcon size={24} color="#ef4444" />
                <Typography variant="body1">
                  您确定要删除用户 <strong>{currentUser?.fullName}</strong> 吗？此操作无法撤销。
                </Typography>
              </div>
              <Typography variant="body2" color="secondary">
                删除用户将同时删除与该用户相关的所有数据，请谨慎操作。
              </Typography>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)}>取消</Button>
              <Button variant="destructive" onClick={handleDeleteUser}>删除</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 用户详情对话框 */}
        {currentUser && (
          <Dialog open={isUserDetailOpen} onOpenChange={setIsUserDetailOpen}>
            <DialogContent style={{ maxWidth: '800px' }}>
              <DialogHeader>
                <DialogTitle>用户详情</DialogTitle>
              </DialogHeader>
              <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                  <Avatar name={currentUser.fullName} src={currentUser.avatar} size={80} />
                  <div>
                    <Typography variant="h4">{currentUser.fullName}</Typography>
                    <Typography variant="body1" color="secondary">{currentUser.username}</Typography>
                    <div style={{ marginTop: '0.5rem' }}>
                      <Badge style={{ 
                        backgroundColor: getRoleStyle(currentUser.role).backgroundColor, 
                        color: getRoleStyle(currentUser.role).color,
                        marginRight: '0.5rem'
                      }}>
                        {getRoleStyle(currentUser.role).label}
                      </Badge>
                      <Badge style={{ 
                        backgroundColor: getStatusStyle(currentUser.status).backgroundColor, 
                        color: getStatusStyle(currentUser.status).color
                      }}>
                        {getStatusStyle(currentUser.status).label}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                  <div>
                    <Typography variant="h6" style={{ marginBottom: '1rem' }}>联系信息</Typography>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><MailIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">电子邮箱</Typography>
                          <Typography>{currentUser.email}</Typography>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><PhoneIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">联系电话</Typography>
                          <Typography>{currentUser.phone || '-'}</Typography>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <Typography variant="h6" style={{ marginBottom: '1rem' }}>工作信息</Typography>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><UsersIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">部门</Typography>
                          <Typography>{currentUser.department || '-'}</Typography>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><ShieldIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">职位</Typography>
                          <Typography>{currentUser.position || '-'}</Typography>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Typography variant="h6" style={{ marginBottom: '1rem' }}>系统信息</Typography>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr 1fr' } }}>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><CalendarIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">创建日期</Typography>
                          <Typography>{formatDate(currentUser.createdAt)}</Typography>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><ClockIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">更新日期</Typography>
                          <Typography>{formatDate(currentUser.updatedAt)}</Typography>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '0.25rem' }}><UnlockIcon size={16} color="#6b7280" /></div>
                        <div>
                          <Typography variant="body2" color="secondary">上次登录</Typography>
                          <Typography>{currentUser.lastLogin ? formatDate(currentUser.lastLogin) : '-'}</Typography>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setIsUserDetailOpen(false)}>关闭</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* 修改密码对话框 */}
        <Dialog open={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>修改密码</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', marginTop: '1rem' }}>
              <div>
                <Label htmlFor="newPassword">新密码</Label>
                <TextField
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="请输入新密码"
                  required
                />
              </div>
              <div>
                <Label htmlFor="confirmPassword">确认新密码</Label>
                <TextField
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="请再次输入新密码"
                  required
                />
              </div>
              {passwordData.newPassword && passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && (
                <Typography variant="body2" color="error">
                  两次输入的密码不一致
                </Typography>
              )}
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsChangePasswordOpen(false)}>取消</Button>
              <Button 
                onClick={handleChangePassword}
                disabled={!passwordData.newPassword || !passwordData.confirmPassword || passwordData.newPassword !== passwordData.confirmPassword}
              >
                确认修改
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default UsersPage;