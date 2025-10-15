import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '../src/components/Layout';
import {
  Card,
  Text,
  Button,
  Spinner
} from '@fluentui/react-components';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import {
  CalendarIcon,
  RefreshCwIcon,
  DownloadIcon,
  TrendingUpIcon,
  BarChart2Icon,
  PieChartIcon,
  LineChart as LineChartIcon,
  FileTextIcon,
  UsersIcon,
  DollarSignIcon,
  CheckCircleIcon,
  AlertCircleIcon
} from '@fluentui/react-icons';
import { analyticsAPI } from '../src/services/apiService';

// 定义图表数据类型
interface TicketAnalyticsData {
  status: string;
  count: number;
  value: number;
  color: string;
}

interface ProjectAnalyticsData {
  month: string;
  completed: number;
  active: number;
  planned: number;
}

interface ContractAnalyticsData {
  type: string;
  amount: number;
  color: string;
}

interface TrendData {
  date: string;
  tickets: number;
  projects: number;
  contracts: number;
}

const AnalyticsPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month'); // week, month, quarter, year
  const [selectedTab, setSelectedTab] = useState('overview'); // overview, tickets, projects, contracts
  const [ticketAnalytics, setTicketAnalytics] = useState<TicketAnalyticsData[]>([]);
  const [projectAnalytics, setProjectAnalytics] = useState<ProjectAnalyticsData[]>([]);
  const [contractAnalytics, setContractAnalytics] = useState<ContractAnalyticsData[]>([]);
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [stats, setStats] = useState({
    totalTickets: 0,
    openTickets: 0,
    closedTickets: 0,
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalContracts: 0,
    activeContracts: 0,
    contractValue: 0
  });

  // 处理登出
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  // 获取分析数据
  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      // 获取工单分析数据
      const ticketResponse = await analyticsAPI.getTicketAnalytics({ timeRange });
      setTicketAnalytics(ticketResponse.data || []);
      
      // 获取项目分析数据
      const projectResponse = await analyticsAPI.getProjectAnalytics({ timeRange });
      setProjectAnalytics(projectResponse.data || []);
      
      // 获取合同分析数据
      const contractResponse = await analyticsAPI.getContractAnalytics({ timeRange });
      setContractAnalytics(contractResponse.data || []);
      
      // 获取趋势数据
      const trendResponse = await analyticsAPI.getTrendData({ timeRange });
      setTrendData(trendResponse.data || []);
      
      // 更新统计数据
      setStats({
        totalTickets: ticketResponse.totalTickets || 0,
        openTickets: ticketResponse.openTickets || 0,
        closedTickets: ticketResponse.closedTickets || 0,
        totalProjects: projectResponse.totalProjects || 0,
        activeProjects: projectResponse.activeProjects || 0,
        completedProjects: projectResponse.completedProjects || 0,
        totalContracts: contractResponse.totalContracts || 0,
        activeContracts: contractResponse.activeContracts || 0,
        contractValue: contractResponse.contractValue || 0
      });
    } catch (error) {
      console.error('获取分析数据失败', error);
    } finally {
      setLoading(false);
    }
  };

  // 刷新数据
  const handleRefresh = () => {
    fetchAnalyticsData();
  };

  // 导出数据
  const handleExport = () => {
    // 导出数据逻辑
    alert('导出数据功能待实现');
  };

  // 初始加载和时间范围变化时重新获取数据
  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  // 模拟数据（在API调用失败时使用）
  useEffect(() => {
    if (loading && ticketAnalytics.length === 0 && projectAnalytics.length === 0 && contractAnalytics.length === 0 && trendData.length === 0) {
      // 模拟API延迟
      const timer = setTimeout(() => {
        // 模拟工单分析数据
        const mockTicketAnalytics: TicketAnalyticsData[] = [
          { status: '待处理', count: 15, value: 15, color: '#fbbf24' },
          { status: '处理中', count: 25, value: 25, color: '#3b82f6' },
          { status: '已完成', count: 45, value: 45, color: '#10b981' },
          { status: '已拒绝', count: 10, value: 10, color: '#ef4444' }
        ];
        
        // 模拟项目分析数据
        const mockProjectAnalytics: ProjectAnalyticsData[] = [
          { month: '1月', completed: 3, active: 5, planned: 2 },
          { month: '2月', completed: 2, active: 7, planned: 3 },
          { month: '3月', completed: 4, active: 6, planned: 1 },
          { month: '4月', completed: 5, active: 4, planned: 3 },
          { month: '5月', completed: 3, active: 8, planned: 2 },
          { month: '6月', completed: 4, active: 6, planned: 4 }
        ];
        
        // 模拟合同分析数据
        const mockContractAnalytics: ContractAnalyticsData[] = [
          { type: '服务合同', amount: 450000, color: '#3b82f6' },
          { type: '许可协议', amount: 150000, color: '#10b981' },
          { type: '采购合同', amount: 250000, color: '#f59e0b' },
          { type: '其他', amount: 100000, color: '#6366f1' }
        ];
        
        // 模拟趋势数据
        const mockTrendData: TrendData[] = [
          { date: '5/1', tickets: 8, projects: 2, contracts: 1 },
          { date: '5/8', tickets: 12, projects: 1, contracts: 2 },
          { date: '5/15', tickets: 15, projects: 3, contracts: 1 },
          { date: '5/22', tickets: 9, projects: 2, contracts: 3 },
          { date: '5/29', tickets: 14, projects: 1, contracts: 2 },
          { date: '6/5', tickets: 16, projects: 2, contracts: 1 }
        ];
        
        setTicketAnalytics(mockTicketAnalytics);
        setProjectAnalytics(mockProjectAnalytics);
        setContractAnalytics(mockContractAnalytics);
        setTrendData(mockTrendData);
        
        // 更新模拟统计数据
        setStats({
          totalTickets: 95,
          openTickets: 40,
          closedTickets: 55,
          totalProjects: 25,
          activeProjects: 12,
          completedProjects: 13,
          totalContracts: 15,
          activeContracts: 10,
          contractValue: 950000
        });
        
        setLoading(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [loading, ticketAnalytics.length, projectAnalytics.length, contractAnalytics.length, trendData.length]);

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

  // 计算统计卡片数据
  const statCards = [
    {
      title: '总工单数',
      value: stats.totalTickets,
      icon: <FileTextIcon size={24} />,
      color: '#3b82f6'
    },
    {
      title: '进行中项目',
      value: stats.activeProjects,
      icon: <TrendingUpIcon size={24} />,
      color: '#10b981'
    },
    {
      title: '生效中合同',
      value: stats.activeContracts,
      icon: <CheckCircleIcon size={24} />,
      color: '#f59e0b'
    },
    {
      title: '合同总金额',
      value: `¥${(stats.contractValue / 10000).toFixed(1)}万`,
      icon: <DollarSignIcon size={24} />,
      color: '#6366f1'
    }
  ];

  return (
    <Layout onLogout={handleLogout}>
      <div>
        {/* 页面标题和操作区域 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <Text variant="h3">数据分析</Text>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as 'week' | 'month' | 'quarter' | 'year')}
              style={{ 
                width: '150px',
                padding: '8px',
                borderRadius: '4px',
                border: '1px solid #d1d5db',
                backgroundColor: 'white'
              }}
            >
              <option value="week">最近一周</option>
              <option value="month">最近一月</option>
              <option value="quarter">最近三月</option>
              <option value="year">最近一年</option>
            </select>
            <Button variant="ghost" icon={<RefreshCwIcon />} onClick={handleRefresh}>
              刷新
            </Button>
            <Button variant="ghost" icon={<DownloadIcon />} onClick={handleExport}>
              导出
            </Button>
          </div>
        </div>

        {/* 统计卡片 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '1rem',
          marginBottom: '2rem',
          '@media (min-width: 768px)': {
            gridTemplateColumns: 'repeat(2, 1fr)',
          },
          '@media (min-width: 1200px)': {
            gridTemplateColumns: 'repeat(4, 1fr)',
          }
        }}>
          {statCards.map((card, index) => (
            <Card key={index} style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Text variant="body2" color="secondary">
                    {card.title}
                  </Text>
                  <Text variant="h4" style={{ marginTop: '0.25rem' }}>
                    {card.value}
                  </Text>
                </div>
                <div style={{ 
                  width: '48px', 
                  height: '48px', 
                  borderRadius: '8px', 
                  backgroundColor: `${card.color}15`, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: card.color
                }}>
                  {card.icon}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* 图表标签页 */}
        <div>
          {/* 自定义标签页导航 */}
          <div style={{
            display: 'flex',
            borderBottom: '1px solid #e5e7eb',
            marginBottom: '2rem'
          }}>
            {[
              { value: 'overview', label: '概览' },
              { value: 'tickets', label: '工单分析' },
              { value: 'projects', label: '项目分析' },
              { value: 'contracts', label: '合同分析' }
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setSelectedTab(tab.value)}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  color: selectedTab === tab.value ? '#3b82f6' : '#6b7280',
                  borderBottom: selectedTab === tab.value ? '2px solid #3b82f6' : '2px solid transparent',
                  fontWeight: selectedTab === tab.value ? '600' : 'normal',
                  fontSize: '1rem',
                  transition: 'all 0.2s ease',
                  outline: 'none'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 概览标签页 */}
          {selectedTab === 'overview' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '2rem',
              marginBottom: '2rem'
            }}>
              {/* 趋势图表 */}
              <Card style={{ padding: '1.5rem' }}>
                <Text variant="h5" style={{ marginBottom: '1.5rem' }}>业务趋势</Text>
                <div style={{ height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="date" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                        itemStyle={{ padding: '0.25rem 0' }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="tickets" stroke="#3b82f6" name="工单" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="projects" stroke="#10b981" name="项目" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="contracts" stroke="#f59e0b" name="合同" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* 工单状态分布和项目进度分布 */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: '2rem',
                '@media (min-width: 1024px)': {
                  gridTemplateColumns: '1fr 1fr',
                }
              }}>
                {/* 工单状态分布 */}
                <Card style={{ padding: '1.5rem' }}>
                  <Text variant="h5" style={{ marginBottom: '1.5rem' }}>工单状态分布</Text>
                  <div style={{ height: '300px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={ticketAnalytics}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          fill="#8884d8"
                          paddingAngle={2}
                          dataKey="count"
                          nameKey="status"
                          label={({ status, percent }) => `${status} ${(percent * 100).toFixed(0)}%`}
                          labelLine={false}
                        >
                          {ticketAnalytics.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                          formatter={(value, name, props) => [`${value} 个`, props.payload.status]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                {/* 合同金额分布 */}
                <Card style={{ padding: '1.5rem' }}>
                  <Text variant="h5" style={{ marginBottom: '1.5rem' }}>合同金额分布</Text>
                  <div style={{ height: '300px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={contractAnalytics}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          fill="#8884d8"
                          paddingAngle={2}
                          dataKey="amount"
                          nameKey="type"
                          label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                          labelLine={false}
                        >
                          {contractAnalytics.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                          formatter={(value) => [`¥${(value / 10000).toFixed(1)}万`, '金额']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>
            </div>
          {/* 工单分析标签页 */}
          {selectedTab === 'tickets' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '2rem',
              marginBottom: '2rem'
            }}>
              {/* 工单状态分布柱状图 */}
              <Card style={{ padding: '1.5rem' }}>
                <Text variant="h5" style={{ marginBottom: '1.5rem' }}>工单状态分布</Text>
                <div style={{ height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ticketAnalytics} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="status" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                        formatter={(value) => [`${value} 个`, '数量']}
                      />
                      <Legend />
                      <Bar dataKey="count" name="工单数量" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* 工单趋势图 */}
              <Card style={{ padding: '1.5rem' }}>
                <Text variant="h5" style={{ marginBottom: '1.5rem' }}>工单创建趋势</Text>
                <div style={{ height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="date" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                        formatter={(value) => [`${value} 个`, '工单数量']}
                      />
                      <Legend />
                      <Area type="monotone" dataKey="tickets" stroke="#3b82f6" fill="#3b82f620" name="工单数量" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          {/* 项目分析标签页 */}
          {selectedTab === 'projects' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '2rem',
              marginBottom: '2rem'
            }}>
              {/* 项目状态趋势图 */}
              <Card style={{ padding: '1.5rem' }}>
                <Text variant="h5" style={{ marginBottom: '1.5rem' }}>项目状态趋势</Text>
                <div style={{ height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={projectAnalytics} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="month" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                        formatter={(value) => [`${value} 个`, '项目数量']}
                      />
                      <Legend />
                      <Bar dataKey="completed" name="已完成" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="active" name="进行中" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="planned" name="规划中" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* 项目创建趋势 */}
              <Card style={{ padding: '1.5rem' }}>
                <Text variant="h5" style={{ marginBottom: '1.5rem' }}>项目创建趋势</Text>
                <div style={{ height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="date" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                        formatter={(value) => [`${value} 个`, '项目数量']}
                      />
                      <Legend />
                      <Area type="monotone" dataKey="projects" stroke="#10b981" fill="#10b98120" name="项目数量" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          {/* 合同分析标签页 */}
          {selectedTab === 'contracts' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '2rem',
              marginBottom: '2rem'
            }}>
              {/* 合同类型金额分布 */}
              <Card style={{ padding: '1.5rem' }}>
                <Text variant="h5" style={{ marginBottom: '1.5rem' }}>合同类型金额分布</Text>
                <div style={{ height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={contractAnalytics} margin={{ top: 5, right: 30, left: 20, bottom: 5 }} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis type="number" stroke="#6b7280" />
                      <YAxis type="category" dataKey="type" stroke="#6b7280" width={100} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                        formatter={(value) => [`¥${(value / 10000).toFixed(1)}万`, '金额']}
                      />
                      <Legend />
                      <Bar dataKey="amount" name="合同金额" radius={[0, 4, 4, 0]}>
                        {contractAnalytics.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* 合同创建趋势 */}
              <Card style={{ padding: '1.5rem' }}>
                <Text variant="h5" style={{ marginBottom: '1.5rem' }}>合同创建趋势</Text>
                <div style={{ height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="date" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                        formatter={(value) => [`${value} 份`, '合同数量']}
                      />
                      <Legend />
                      <Area type="monotone" dataKey="contracts" stroke="#f59e0b" fill="#f59e0b20" name="合同数量" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AnalyticsPage;