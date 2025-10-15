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
  DatePicker
} from '@fluentui/react-components';
import {
  SearchIcon,
  PlusIcon,
  FilterIcon,
  MoreHorizontalIcon,
  FileTextIcon,
  DollarSignIcon,
  CalendarIcon,
  UsersIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  ClockIcon,
  DownloadIcon
} from '@fluentui/react-icons';
import { contractAPI } from '../src/services/apiService';

// 合同类型定义
interface Contract {
  id: string;
  contractNumber: string;
  title: string;
  description: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'active' | 'expired' | 'terminated';
  type: string;
  value: number;
  currency: string;
  startDate: string;
  endDate: string;
  client: {
    id: string;
    name: string;
    contactPerson?: string;
    contactEmail?: string;
  };
  createdBy: {
    id: string;
    name: string;
    avatar?: string;
  };
  approvedBy?: {
    id: string;
    name: string;
    avatar?: string;
    approvedAt?: string;
  };
  files?: Array<{
    id: string;
    name: string;
    url: string;
    type: string;
    size: number;
  }>;
  createdAt: string;
  updatedAt: string;
}

const ContractsPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newContract, setNewContract] = useState({
    title: '',
    description: '',
    status: 'draft' as Contract['status'],
    type: '',
    value: 0,
    currency: 'CNY',
    startDate: '',
    endDate: '',
    clientId: ''
  });

  // 处理登出
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  // 获取合同列表
  const fetchContracts = async () => {
    setLoading(true);
    try {
      const params = {
        status: statusFilter !== 'all' ? statusFilter : undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined,
        page: currentPage,
        limit: itemsPerPage,
        search: searchQuery
      };
      const response = await contractAPI.getContracts(params);
      setContracts(response.data || []);
      setTotalCount(response.total || 0);
    } catch (error) {
      console.error('获取合同列表失败', error);
    }
  };

  // 创建合同
  const handleCreateContract = async () => {
    try {
      await contractAPI.createContract(newContract);
      setIsCreateOpen(false);
      setNewContract({
        title: '',
        description: '',
        status: 'draft',
        type: '',
        value: 0,
        currency: 'CNY',
        startDate: '',
        endDate: '',
        clientId: ''
      });
      fetchContracts();
    } catch (error) {
      console.error('创建合同失败', error);
    }
  };

  // 查看合同详情
  const handleViewContract = (contract: Contract) => {
    setSelectedContract(contract);
    setIsDetailOpen(true);
  };

  // 处理分页变化
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // 过滤合同
  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = contract.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          contract.contractNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          contract.client.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || contract.status === statusFilter;
    const matchesType = typeFilter === 'all' || contract.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  // 计算分页
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  // 获取状态样式
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge color="neutral" shape="rounded">草稿</Badge>;
      case 'pending':
        return <Badge color="warning" shape="rounded">待审批</Badge>;
      case 'approved':
        return <Badge color="success" shape="rounded">已批准</Badge>;
      case 'rejected':
        return <Badge color="danger" shape="rounded">已拒绝</Badge>;
      case 'active':
        return <Badge color="info" shape="rounded">生效中</Badge>;
      case 'expired':
        return <Badge color="secondary" shape="rounded">已过期</Badge>;
      case 'terminated':
        return <Badge color="danger" shape="rounded">已终止</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  // 初始加载和筛选条件变化时重新获取数据
  useEffect(() => {
    fetchContracts();
  }, [currentPage, itemsPerPage]);

  // 模拟数据（在API调用失败时使用）
  useEffect(() => {
    if (loading && contracts.length === 0) {
      // 模拟API延迟
      const timer = setTimeout(() => {
        const mockContracts: Contract[] = [
          {
            id: '1',
            contractNumber: 'CONTRACT-2023-001',
            title: '企业官网开发服务',
            description: '提供企业官网的设计、开发和上线服务',
            status: 'active',
            type: '服务合同',
            value: 150000,
            currency: 'CNY',
            startDate: '2023-05-15T09:00:00Z',
            endDate: '2023-11-15T18:00:00Z',
            client: {
              id: '401',
              name: '科技有限公司',
              contactPerson: '张三',
              contactEmail: 'zhang@example.com'
            },
            createdBy: {
              id: '501',
              name: '李四',
              avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
            },
            approvedBy: {
              id: '502',
              name: '王五',
              avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
              approvedAt: '2023-05-20T14:30:00Z'
            },
            files: [
              {
                id: 'f1',
                name: '合同正本.pdf',
                url: '#',
                type: 'application/pdf',
                size: 2048000
              },
              {
                id: 'f2',
                name: '技术协议.pdf',
                url: '#',
                type: 'application/pdf',
                size: 1536000
              }
            ],
            createdAt: '2023-05-10T10:30:00Z',
            updatedAt: '2023-05-20T14:30:00Z'
          },
          {
            id: '2',
            contractNumber: 'CONTRACT-2023-002',
            title: '软件许可协议',
            description: '提供XX软件的使用许可',
            status: 'pending',
            type: '许可协议',
            value: 80000,
            currency: 'CNY',
            startDate: '2023-06-01T00:00:00Z',
            endDate: '2024-05-31T23:59:59Z',
            client: {
              id: '402',
              name: '金融服务公司',
              contactPerson: '赵六',
              contactEmail: 'zhao@example.com'
            },
            createdBy: {
              id: '503',
              name: '孙七',
              avatar: 'https://randomuser.me/api/portraits/men/67.jpg'
            },
            files: [
              {
                id: 'f3',
                name: '许可协议草稿.pdf',
                url: '#',
                type: 'application/pdf',
                size: 1024000
              }
            ],
            createdAt: '2023-05-25T16:20:00Z',
            updatedAt: '2023-05-25T16:20:00Z'
          },
          {
            id: '3',
            contractNumber: 'CONTRACT-2023-003',
            title: '数据服务协议',
            description: '提供数据分析和处理服务',
            status: 'approved',
            type: '服务合同',
            value: 200000,
            currency: 'CNY',
            startDate: '2023-07-01T00:00:00Z',
            endDate: '2024-06-30T23:59:59Z',
            client: {
              id: '403',
              name: '电子商务平台',
              contactPerson: '周八',
              contactEmail: 'zhou@example.com'
            },
            createdBy: {
              id: '504',
              name: '吴九',
              avatar: 'https://randomuser.me/api/portraits/women/28.jpg'
            },
            approvedBy: {
              id: '502',
              name: '王五',
              avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
              approvedAt: '2023-06-02T11:30:00Z'
            },
            files: [
              {
                id: 'f4',
                name: '数据服务协议.pdf',
                url: '#',
                type: 'application/pdf',
                size: 3072000
              }
            ],
            createdAt: '2023-05-30T09:15:00Z',
            updatedAt: '2023-06-02T11:30:00Z'
          },
          {
            id: '4',
            contractNumber: 'CONTRACT-2023-004',
            title: '硬件采购合同',
            description: '采购服务器和网络设备',
            status: 'rejected',
            type: '采购合同',
            value: 350000,
            currency: 'CNY',
            startDate: '2023-06-15T00:00:00Z',
            endDate: '2023-07-15T23:59:59Z',
            client: {
              id: '404',
              name: '教育机构',
              contactPerson: '郑十',
              contactEmail: 'zheng@example.com'
            },
            createdBy: {
              id: '505',
              name: '钱十一',
              avatar: 'https://randomuser.me/api/portraits/men/55.jpg'
            },
            approvedBy: {
              id: '506',
              name: '李十二',
              avatar: 'https://randomuser.me/api/portraits/men/89.jpg',
              approvedAt: '2023-06-03T14:00:00Z'
            },
            files: [
              {
                id: 'f5',
                name: '采购合同.pdf',
                url: '#',
                type: 'application/pdf',
                size: 1802240
              }
            ],
            createdAt: '2023-06-01T14:00:00Z',
            updatedAt: '2023-06-03T14:00:00Z'
          },
          {
            id: '5',
            contractNumber: 'CONTRACT-2023-005',
            title: '咨询服务协议',
            description: '提供技术咨询和方案设计服务',
            status: 'draft',
            type: '服务合同',
            value: 60000,
            currency: 'CNY',
            startDate: '2023-06-20T00:00:00Z',
            endDate: '2023-09-20T23:59:59Z',
            client: {
              id: '405',
              name: '医疗科技公司',
              contactPerson: '王十三',
              contactEmail: 'wang@example.com'
            },
            createdBy: {
              id: '507',
              name: '张十四',
              avatar: 'https://randomuser.me/api/portraits/women/76.jpg'
            },
            files: [],
            createdAt: '2023-06-02T10:15:00Z',
            updatedAt: '2023-06-02T10:15:00Z'
          }
        ];
        setContracts(mockContracts);
        setTotalCount(mockContracts.length);
        setLoading(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [loading, contracts.length]);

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
          <Typography variant="h3">合同管理</Typography>
          <Button 
            variant="primary" 
            icon={<PlusIcon />} 
            onClick={() => setIsCreateOpen(true)}
          >
            创建合同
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
              placeholder="搜索合同编号、标题或客户名称"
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
              <SelectItem value="draft" text="草稿" />
              <SelectItem value="pending" text="待审批" />
              <SelectItem value="approved" text="已批准" />
              <SelectItem value="rejected" text="已拒绝" />
              <SelectItem value="active" text="生效中" />
              <SelectItem value="expired" text="已过期" />
              <SelectItem value="terminated" text="已终止" />
            </Select>
            <Select
              placeholder="类型筛选"
              value={typeFilter}
              onOptionSelect={(e) => setTypeFilter(e.selectedOptions[0]?.value || 'all')}
            >
              <SelectItem value="all" text="全部类型" />
              <SelectItem value="服务合同" text="服务合同" />
              <SelectItem value="许可协议" text="许可协议" />
              <SelectItem value="采购合同" text="采购合同" />
              <SelectItem value="其他" text="其他" />
            </Select>
          </div>
        </Card>

        {/* 合同列表 */}
        <Card style={{
          marginBottom: '2rem',
          overflow: 'hidden'
        }}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>合同编号</TableHead>
                <TableHead>合同标题</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>客户</TableHead>
                <TableHead>金额</TableHead>
                <TableHead>开始日期</TableHead>
                <TableHead>结束日期</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContracts.length > 0 ? (
                filteredContracts.map((contract) => (
                  <TableRow 
                    key={contract.id} 
                    style={{
                      cursor: 'pointer',
                      transition: 'background-color 0.2s',
                      '&:hover': {
                        backgroundColor: '#f0f7ff'
                      }
                    }}
                    onClick={() => handleViewContract(contract)}
                  >
                    <TableCell>{contract.contractNumber}</TableCell>
                    <TableCell style={{ fontWeight: 500 }}>{contract.title}</TableCell>
                    <TableCell>{getStatusBadge(contract.status)}</TableCell>
                    <TableCell>{contract.type}</TableCell>
                    <TableCell>{contract.client.name}</TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <DollarSignIcon size={16} style={{ marginRight: '0.25rem' }} />
                        <span>{contract.value.toLocaleString()}</span>
                      </div>
                    </TableCell>
                    <TableCell>{new Date(contract.startDate).toLocaleDateString('zh-CN')}</TableCell>
                    <TableCell>{new Date(contract.endDate).toLocaleDateString('zh-CN')}</TableCell>
                    <TableCell>
                      <Dropdown>
                        <DropdownTrigger asChild>
                          <Button variant="ghost" icon={<MoreHorizontalIcon />} onClick={(e) => e.stopPropagation()} />
                        </DropdownTrigger>
                        <DropdownMenu>
                          <DropdownItem onClick={(e) => {
                            e.stopPropagation();
                            handleViewContract(contract);
                          }}>
                            查看详情
                          </DropdownItem>
                          <DropdownItem onClick={(e) => {
                            e.stopPropagation();
                            // 编辑合同逻辑
                          }}>
                            编辑
                          </DropdownItem>
                          {contract.files && contract.files.length > 0 && (
                            <DropdownItem onClick={(e) => {
                              e.stopPropagation();
                              // 下载合同文件逻辑
                            }}>
                              下载文件
                            </DropdownItem>
                          )}
                          <DropdownItem onClick={(e) => {
                            e.stopPropagation();
                            // 删除合同逻辑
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
                      没有找到符合条件的合同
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

        {/* 合同详情对话框 */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent style={{ maxWidth: '900px' }}>
            <DialogHeader>
              <DialogTitle>合同详情</DialogTitle>
            </DialogHeader>
            {selectedContract && (
              <div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <Typography variant="h5">{selectedContract.title}</Typography>
                  <Typography variant="body2" color="secondary" style={{ marginTop: '0.25rem' }}>
                    合同编号：{selectedContract.contractNumber}
                  </Typography>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                    {getStatusBadge(selectedContract.status)}
                    <Badge shape="rounded">{selectedContract.type}</Badge>
                  </div>
                </div>
                
                <div style={{ marginBottom: '1.5rem' }}>
                  <Typography variant="body1" style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
                    合同描述：
                  </Typography>
                  <Typography variant="body1">
                    {selectedContract.description}
                  </Typography>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div>
                    <Typography variant="body2" color="secondary">客户信息</Typography>
                    <div style={{ marginTop: '0.25rem' }}>
                      <Typography variant="body1" style={{ fontWeight: 500 }}>{selectedContract.client.name}</Typography>
                      {selectedContract.client.contactPerson && (
                        <Typography variant="body2">联系人：{selectedContract.client.contactPerson}</Typography>
                      )}
                      {selectedContract.client.contactEmail && (
                        <Typography variant="body2">联系邮箱：{selectedContract.client.contactEmail}</Typography>
                      )}
                    </div>
                  </div>
                  <div>
                    <Typography variant="body2" color="secondary">合同金额</Typography>
                    <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
                      <DollarSignIcon size={18} style={{ marginRight: '0.25rem' }} />
                      <Typography variant="h6">{selectedContract.value.toLocaleString()} {selectedContract.currency}</Typography>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' }, gap: '1rem' }}>
                    <div>
                      <Typography variant="body2" color="secondary">开始日期</Typography>
                      <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
                        <CalendarIcon size={16} style={{ marginRight: '0.25rem' }} />
                        <Typography variant="body1">{new Date(selectedContract.startDate).toLocaleDateString('zh-CN')}</Typography>
                      </div>
                    </div>
                    <div>
                      <Typography variant="body2" color="secondary">结束日期</Typography>
                      <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
                        <CalendarIcon size={16} style={{ marginRight: '0.25rem' }} />
                        <Typography variant="body1">{new Date(selectedContract.endDate).toLocaleDateString('zh-CN')}</Typography>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' }, gap: '1rem' }}>
                    <div>
                      <Typography variant="body2" color="secondary">创建人</Typography>
                      <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
                        <Avatar name={selectedContract.createdBy.name} src={selectedContract.createdBy.avatar} size="small" />
                        <span style={{ marginLeft: '0.5rem' }}>{selectedContract.createdBy.name}</span>
                      </div>
                      <Typography variant="body2" color="secondary" style={{ marginTop: '0.25rem' }}>
                        创建时间：{new Date(selectedContract.createdAt).toLocaleString('zh-CN')}
                      </Typography>
                    </div>
                    {selectedContract.approvedBy && (
                      <div>
                        <Typography variant="body2" color="secondary">审批人</Typography>
                        <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
                          <Avatar name={selectedContract.approvedBy.name} src={selectedContract.approvedBy.avatar} size="small" />
                          <span style={{ marginLeft: '0.5rem' }}>{selectedContract.approvedBy.name}</span>
                        </div>
                        {selectedContract.approvedBy.approvedAt && (
                          <Typography variant="body2" color="secondary" style={{ marginTop: '0.25rem' }}>
                            审批时间：{new Date(selectedContract.approvedBy.approvedAt).toLocaleString('zh-CN')}
                          </Typography>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* 合同文件列表 */}
                {selectedContract.files && selectedContract.files.length > 0 && (
                  <div style={{ marginTop: '2rem' }}>
                    <Typography variant="h6" style={{ marginBottom: '1rem' }}>合同文件</Typography>
                    <div style={{ display: 'grid', gap: '0.5rem' }}>
                      {selectedContract.files.map((file) => (
                        <Card key={file.id} style={{ padding: '0.75rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                              <FileTextIcon size={16} style={{ marginRight: '0.5rem' }} />
                              <Typography variant="body1">{file.name}</Typography>
                            </div>
                            <Button 
                              variant="ghost" 
                              size="small" 
                              icon={<DownloadIcon size={16} />}
                              onClick={(e) => {
                                e.stopPropagation();
                                // 下载文件逻辑
                              }}
                            >
                              下载
                            </Button>
                          </div>
                          <Typography variant="body2" color="secondary" style={{ marginTop: '0.25rem', marginLeft: '24px' }}>
                            {file.type} • {(file.size / 1024 / 1024).toFixed(2)} MB
                          </Typography>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsDetailOpen(false)}>
                关闭
              </Button>
              {selectedContract && selectedContract.status === 'pending' && (
                <>
                  <Button variant="ghost" style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}>
                    拒绝
                  </Button>
                  <Button variant="primary">
                    批准
                  </Button>
                </>
              )}
              {selectedContract && selectedContract.status === 'draft' && (
                <Button variant="primary">
                  提交审批
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 创建合同对话框 */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent style={{ maxWidth: '600px' }}>
            <DialogHeader>
              <DialogTitle>创建新合同</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'grid', gap: '1rem', marginBottom: '1rem' }}>
              <TextField
                label="合同标题"
                required
                value={newContract.title}
                onChange={(e) => setNewContract({ ...newContract, title: e.target.value })}
              />
              <Textarea
                label="合同描述"
                required
                rows={4}
                value={newContract.description}
                onChange={(e) => setNewContract({ ...newContract, description: e.target.value })}
              />
              <Select
                label="合同类型"
                placeholder="选择类型"
                value={newContract.type}
                onOptionSelect={(e) => setNewContract({ ...newContract, type: e.selectedOptions[0]?.value || '' })}
              >
                <SelectItem value="服务合同" text="服务合同" />
                <SelectItem value="许可协议" text="许可协议" />
                <SelectItem value="采购合同" text="采购合同" />
                <SelectItem value="其他" text="其他" />
              </Select>
              <TextField
                label="合同金额"
                type="number"
                required
                value={newContract.value || ''}
                onChange={(e) => setNewContract({ ...newContract, value: parseFloat(e.target.value) || 0 })}
                prefix={<DollarSignIcon size={16} />}
              />
              <Select
                label="币种"
                placeholder="选择币种"
                value={newContract.currency}
                onOptionSelect={(e) => setNewContract({ ...newContract, currency: e.selectedOptions[0]?.value || 'CNY' })}
              >
                <SelectItem value="CNY" text="人民币 (CNY)" />
                <SelectItem value="USD" text="美元 (USD)" />
                <SelectItem value="EUR" text="欧元 (EUR)" />
              </Select>
              <Select
                label="客户"
                placeholder="选择客户"
                required
                value={newContract.clientId}
                onOptionSelect={(e) => setNewContract({ ...newContract, clientId: e.selectedOptions[0]?.value || '' })}
              >
                <SelectItem value="401" text="科技有限公司" />
                <SelectItem value="402" text="金融服务公司" />
                <SelectItem value="403" text="电子商务平台" />
                <SelectItem value="404" text="教育机构" />
                <SelectItem value="405" text="医疗科技公司" />
              </Select>
              <TextField
                label="开始日期"
                type="date"
                required
                value={newContract.startDate}
                onChange={(e) => setNewContract({ ...newContract, startDate: e.target.value })}
              />
              <TextField
                label="结束日期"
                type="date"
                required
                value={newContract.endDate}
                onChange={(e) => setNewContract({ ...newContract, endDate: e.target.value })}
              />
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>
                取消
              </Button>
              <Button variant="primary" onClick={handleCreateContract}>
                创建
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default ContractsPage;