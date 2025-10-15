import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Layout, Menu, Avatar, Badge, Typography } from 'antd';
import {
  HomeOutlined,
  FileTextOutlined,
  CopyOutlined,
  ProjectOutlined,
  BellOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  LineChartOutlined,
  MessageOutlined,
  UnorderedListOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

// 主应用组件
const App: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState(['1']);

  // 模拟未读消息数量
  const unreadCount = 5;
  const todoCount = 3;

  // 菜单项配置
  const menuItems = [
    {
      key: '1',
      icon: <HomeOutlined />,
      label: '首页',
      path: '/',
      component: <Dashboard />
    },
    {
      key: '2',
      icon: <FileTextOutlined />,
      label: '工单管理',
      path: '/tickets',
      component: <TicketManagement />
    },
    {
      key: '3',
      icon: <CopyOutlined />,
      label: '合同管理',
      path: '/contracts',
      component: <ContractManagement />
    },
    {
      key: '4',
      icon: <ProjectOutlined />,
      label: '项目管理',
      path: '/projects',
      component: <ProjectManagement />
    },
    {
      key: '5',
      icon: <LineChartOutlined />,
      label: '数据分析',
      path: '/analytics',
      component: <Analytics />
    },
    {
      key: '6',
      icon: <MessageOutlined />,
      label: '消息中心',
      path: '/messages',
      component: <MessageCenter />,
      badge: unreadCount
    },
    {
      key: '7',
      icon: <UnorderedListOutlined />,
      label: '待办事项',
      path: '/todos',
      component: <Todos />,
      badge: todoCount
    },
    {
      key: '8',
      icon: <UserOutlined />,
      label: '个人中心',
      path: '/profile',
      component: <Profile />
    },
    {
      key: '9',
      icon: <SettingOutlined />,
      label: '系统设置',
      path: '/settings',
      component: <Settings />
    }
  ];

  // 处理菜单点击事件
  const handleMenuClick = (e: any) => {
    setSelectedKeys([e.key]);
  };

  // 处理侧边栏折叠/展开
  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
  };

  return (
    <Router>
      <Layout className="h-screen">
        {/* 侧边栏 */}
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={toggleCollapsed}
          width={250}
          theme="light"
        >
          <div className="flex items-center justify-center h-16 bg-blue-600 text-white">
            {!collapsed && <Title level={4} className="text-white m-0">码联平台</Title>}
            {collapsed && <ProjectOutlined className="text-white" style={{ fontSize: '20px' }} />}
          </div>
          <Menu
            mode="inline"
            selectedKeys={selectedKeys}
            style={{ height: 'calc(100vh - 64px)', borderRight: 0 }}
            onClick={handleMenuClick}
            items={menuItems.map(item => ({
              key: item.key,
              icon: item.icon,
              label: <Link to={item.path}>
                {item.label}
                {item.badge && (
                  <Badge count={item.badge} style={{ marginLeft: '8px' }} />
                )}
              </Link>
            }))}
          />
        </Sider>

        {/* 主内容区域 */}
        <Layout>
          {/* 头部导航 */}
          <Header className="flex items-center justify-between px-6 bg-white border-b shadow-sm">
            <div className="flex items-center">
              {collapsed && <HomeOutlined className="mr-2" />}
              <Title level={5} className="m-0">
                {menuItems.find(item => item.key === selectedKeys[0])?.label || '首页'}
              </Title>
            </div>
            
            <div className="flex items-center space-x-4">
              <Badge count={unreadCount}>
                <BellOutlined style={{ fontSize: '20px', cursor: 'pointer' }} />
              </Badge>
              
              <div className="flex items-center">
                <Avatar icon={<UserOutlined />} style={{ marginRight: '8px' }} />
                <div className="hidden md:block">
                  <div className="font-medium">张三</div>
                  <div className="text-xs text-gray-500">系统管理员</div>
                </div>
              </div>
              
              <LogoutOutlined style={{ fontSize: '20px', cursor: 'pointer' }} />
            </div>
          </Header>

          {/* 内容区域 */}
          <Content className="p-6 overflow-auto">
            <Routes>
              {menuItems.map(item => (
                <Route
                  key={item.key}
                  path={item.path}
                  element={item.component}
                />
              ))}
            </Routes>
          </Content>
        </Layout>
      </Layout>
    </Router>
  );
};

// 各个功能模块的占位组件

// 首页仪表盘
const Dashboard: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <Title level={3} className="mb-4">欢迎使用码联平台</Title>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <DashboardCard title="待处理工单" count="12" icon={<FileTextOutlined />} color="blue" />
        <DashboardCard title="进行中项目" count="8" icon={<ProjectOutlined />} color="green" />
        <DashboardCard title="待审批合同" count="3" icon={<CopyOutlined />} color="orange" />
        <DashboardCard title="系统运行状态" status="正常" icon={<CheckCircleOutlined />} color="success" />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <Title level={4} className="mb-4">项目进度概览</Title>
          <div className="h-64 bg-white p-4 rounded">
            {/* 这里将集成图表组件 */}
            <div className="flex items-center justify-center h-full">
              <Text>项目进度图表将在这里显示</Text>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg">
          <Title level={4} className="mb-4">最近活动</Title>
          <div className="h-64 bg-white p-4 rounded overflow-y-auto">
            <ActivityList />
          </div>
        </div>
      </div>
    </div>
  );
};

// 工单管理
const TicketManagement: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <Title level={3} className="mb-4">工单管理</Title>
      <div className="flex justify-between items-center mb-4">
        <Text>显示所有工单</Text>
        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          创建工单
        </button>
      </div>
      {/* 工单列表将在这里显示 */}
      <div className="bg-gray-50 p-4 rounded-lg h-96 flex items-center justify-center">
        <Text>工单列表将在这里显示</Text>
      </div>
    </div>
  );
};

// 合同管理
const ContractManagement: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <Title level={3} className="mb-4">合同管理</Title>
      <div className="flex justify-between items-center mb-4">
        <Text>显示所有合同</Text>
        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          创建合同
        </button>
      </div>
      {/* 合同列表将在这里显示 */}
      <div className="bg-gray-50 p-4 rounded-lg h-96 flex items-center justify-center">
        <Text>合同列表将在这里显示</Text>
      </div>
    </div>
  );
};

// 项目管理
const ProjectManagement: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <Title level={3} className="mb-4">项目管理</Title>
      <div className="flex justify-between items-center mb-4">
        <Text>显示所有项目</Text>
        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          创建项目
        </button>
      </div>
      {/* 项目列表将在这里显示 */}
      <div className="bg-gray-50 p-4 rounded-lg h-96 flex items-center justify-center">
        <Text>项目列表将在这里显示</Text>
      </div>
    </div>
  );
};

// 数据分析
const Analytics: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <Title level={3} className="mb-4">数据分析</Title>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <Title level={4} className="mb-4">工单统计</Title>
          <div className="h-64 bg-white p-4 rounded flex items-center justify-center">
            <Text>工单统计图表将在这里显示</Text>
          </div>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <Title level={4} className="mb-4">项目统计</Title>
          <div className="h-64 bg-white p-4 rounded flex items-center justify-center">
            <Text>项目统计图表将在这里显示</Text>
          </div>
        </div>
      </div>
    </div>
  );
};

// 消息中心
const MessageCenter: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <Title level={3} className="mb-4">消息中心</Title>
      {/* 消息列表将在这里显示 */}
      <div className="bg-gray-50 p-4 rounded-lg h-96 flex items-center justify-center">
        <Text>消息列表将在这里显示</Text>
      </div>
    </div>
  );
};

// 待办事项
const Todos: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <Title level={3} className="mb-4">待办事项</Title>
      {/* 待办事项列表将在这里显示 */}
      <div className="bg-gray-50 p-4 rounded-lg h-96 flex items-center justify-center">
        <Text>待办事项列表将在这里显示</Text>
      </div>
    </div>
  );
};

// 个人中心
const Profile: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <Title level={3} className="mb-4">个人中心</Title>
      {/* 用户个人信息将在这里显示 */}
      <div className="bg-gray-50 p-4 rounded-lg h-96 flex items-center justify-center">
        <Text>个人信息将在这里显示</Text>
      </div>
    </div>
  );
};

// 系统设置
const Settings: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <Title level={3} className="mb-4">系统设置</Title>
      {/* 系统设置表单将在这里显示 */}
      <div className="bg-gray-50 p-4 rounded-lg h-96 flex items-center justify-center">
        <Text>系统设置表单将在这里显示</Text>
      </div>
    </div>
  );
};

// 仪表盘卡片组件
const DashboardCard: React.FC<{
  title: string;
  count?: string;
  status?: string;
  icon: React.ReactNode;
  color: string;
}> = ({ title, count, status, icon, color }) => {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    orange: 'bg-orange-500',
    success: 'bg-green-600',
    danger: 'bg-red-500'
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <Text className="text-gray-500 text-sm">{title}</Text>
          <div className="mt-1 font-bold text-2xl">
            {count || status}
          </div>
        </div>
        <div className={`${colorMap[color] || 'bg-gray-500'} text-white p-3 rounded-lg`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

// 活动列表组件
const ActivityList: React.FC = () => {
  // 模拟活动数据
  const activities = [
    { id: 1, user: '张三', action: '创建了工单', target: '首页性能优化', time: '10分钟前' },
    { id: 2, user: '李四', action: '审批了合同', target: '年度技术服务合同', time: '30分钟前' },
    { id: 3, user: '王五', action: '更新了项目进度', target: '企业官网重构', time: '2小时前' },
    { id: 4, user: '赵六', action: '创建了新项目', target: '移动端应用开发', time: '3小时前' },
    { id: 5, user: '系统', action: '自动审核通过了工单', target: 'bug修复-登录页面', time: '昨天' }
  ];

  return (
    <div>
      {activities.map(activity => (
        <div key={activity.id} className="flex items-start mb-3 pb-3 border-b border-gray-100">
          <Avatar size="small" className="mr-3 mt-1">
            {activity.user === '系统' ? <SettingOutlined /> : <UserOutlined />}
          </Avatar>
          <div>
            <Text className="font-medium">{activity.user}</Text>
            <Text> {activity.action} </Text>
            <Text className="text-blue-600">{activity.target}</Text>
            <Text className="text-gray-400 text-xs ml-2">{activity.time}</Text>
          </div>
        </div>
      ))}
    </div>
  );
};

export default App;