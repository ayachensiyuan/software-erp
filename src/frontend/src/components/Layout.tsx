import { useState, ReactNode } from 'react';
import { useRouter } from 'next/router';
import { 
  Flex, 
  Tooltip, 
  Badge, 
  Avatar, 
  Button, 
  Separator,
  Typography
} from '@fluentui/react-components';
import { 
  BellIcon, 
  SettingsIcon, 
  LogOutIcon, 
  MenuIcon, 
  XIcon,
  UserIcon,
  HomeIcon,
  InboxIcon,
  FileTextIcon,
  CalendarIcon,
  MessageSquareIcon,
  BarChart4Icon,
  CheckSquareIcon,
  HelpCircleIcon
} from '@fluentui/react-icons';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

interface LayoutProps {
  children: ReactNode;
  onLogout: () => void;
}

interface MenuItem {
  icon: ReactNode;
  label: string;
  href: string;
}

export const Layout = ({ children, onLogout }: LayoutProps) => {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = useSelector((state: RootState) => state.user.userInfo);

  // 侧边栏菜单项
  const menuItems: MenuItem[] = [
    { icon: <HomeIcon />, label: '首页', href: '/dashboard' },
    { icon: <InboxIcon />, label: '工单管理', href: '/tickets' },
    { icon: <FileTextIcon />, label: '合同管理', href: '/contracts' },
    { icon: <CalendarIcon />, label: '项目管理', href: '/projects' },
    { icon: <MessageSquareIcon />, label: '消息中心', href: '/messages' },
    { icon: <CheckSquareIcon />, label: '待办事项', href: '/todos' },
    { icon: <BarChart4Icon />, label: '数据分析', href: '/analytics' },
    { icon: <SettingsIcon />, label: '系统设置', href: '/settings' },
    { icon: <HelpCircleIcon />, label: '帮助中心', href: '/help' },
  ];

  // 关闭侧边栏
  const handleSidebarClose = () => {
    setSidebarOpen(false);
  };

  // 导航到指定页面
  const navigateTo = (href: string) => {
    router.push(href);
    setSidebarOpen(false);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* 移动端侧边栏 */}
      {sidebarOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: 1000,
          width: '250px',
          height: '100%',
          backgroundColor: '#fff',
          boxShadow: '0 0 10px rgba(0,0,0,0.1)',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <Typography variant="h4" style={{ color: '#0078d4' }}>码联平台</Typography>
            <Button variant="ghost" onClick={handleSidebarClose}><XIcon /></Button>
          </div>
          
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', padding: '0.5rem' }}>
              <Avatar name={user?.name || '用户'} style={{ marginRight: '0.75rem' }} />
              <div>
                <Typography variant="body1" fontWeight="600">{user?.name || '用户'}</Typography>
                <Typography variant="body2" color="secondary">{user?.role === 'admin' ? '系统管理员' : '普通用户'}</Typography>
              </div>
            </div>
          </div>
          
          <Separator style={{ marginBottom: '1rem' }} />
          
          <div style={{ flex: 1 }}>
            {menuItems.map((item) => (
              <Button
                key={item.href}
                variant="ghost"
                style={{
                  justifyContent: 'flex-start',
                  padding: '0.75rem 1rem',
                  marginBottom: '0.25rem',
                  width: '100%',
                  backgroundColor: router.pathname === item.href ? '#f0f7ff' : 'transparent',
                  borderLeft: router.pathname === item.href ? '3px solid #0078d4' : '3px solid transparent'
                }}
                onClick={() => navigateTo(item.href)}
                icon={item.icon}
              >
                {item.label}
              </Button>
            ))}
          </div>
          
          <Separator style={{ margin: '1rem 0' }} />
          
          <Button
            variant="ghost"
            style={{ justifyContent: 'flex-start', padding: '0.75rem 1rem', width: '100%' }}
            onClick={onLogout}
            icon={<LogOutIcon />}
          >
            退出登录
          </Button>
        </div>
      )}

      {/* 桌面端侧边栏 */}
      <div style={{
        display: 'none',
        '@media (min-width: 768px)': {
          display: 'block'
        },
        width: '250px',
        backgroundColor: '#fff',
        boxShadow: '0 0 10px rgba(0,0,0,0.1)',
        padding: '1rem',
        overflowY: 'auto'
      }}>
        <Typography variant="h4" style={{ color: '#0078d4', marginBottom: '2rem' }}>码联平台</Typography>
        
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '0.5rem' }}>
            <Avatar name={user?.name || '用户'} style={{ marginRight: '0.75rem' }} />
            <div>
              <Typography variant="body1" fontWeight="600">{user?.name || '用户'}</Typography>
              <Typography variant="body2" color="secondary">{user?.role === 'admin' ? '系统管理员' : '普通用户'}</Typography>
            </div>
          </div>
        </div>
        
        <Separator style={{ marginBottom: '1rem' }} />
        
        <div>
          {menuItems.map((item) => (
            <Button
              key={item.href}
              variant="ghost"
              style={{
                justifyContent: 'flex-start',
                padding: '0.75rem 1rem',
                marginBottom: '0.25rem',
                width: '100%',
                backgroundColor: router.pathname === item.href ? '#f0f7ff' : 'transparent',
                borderLeft: router.pathname === item.href ? '3px solid #0078d4' : '3px solid transparent'
              }}
              onClick={() => router.push(item.href)}
              icon={item.icon}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      {/* 主内容区 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* 顶部导航 */}
        <header style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          padding: '1rem 2rem', 
          backgroundColor: '#fff', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Button 
              variant="ghost" 
              style={{ display: 'block', '@media (min-width: 768px)': { display: 'none' } }}
              onClick={() => setSidebarOpen(true)}
            >
              <MenuIcon />
            </Button>
            <Typography variant="h5" style={{ marginLeft: '1rem' }}>
              {menuItems.find(item => item.href === router.pathname)?.label || '首页'}
            </Typography>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Tooltip content="通知">
              <Button variant="ghost">
                <Badge overlap>
                  <Badge count={5}>
                    <BellIcon />
                  </Badge>
                </Badge>
              </Button>
            </Tooltip>
            
            <Tooltip content="设置">
              <Button variant="ghost">
                <SettingsIcon />
              </Button>
            </Tooltip>
            
            <Tooltip content="退出登录">
              <Button variant="ghost" onClick={onLogout}>
                <LogOutIcon />
              </Button>
            </Tooltip>
          </div>
        </header>

        {/* 页面内容 */}
        <main style={{ 
          flex: 1, 
          padding: '2rem',
          overflowY: 'auto',
          backgroundColor: '#f5f5f5'
        }}>
          {children}
        </main>
      </div>
    </div>
  );
};