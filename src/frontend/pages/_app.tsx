import { useState, useEffect } from 'react';
import { Provider, useDispatch } from 'react-redux';
import { store } from '@/store';
import '@/styles/globals.css';
import LoginPage from './login';
import { authAPI } from '../src/services/apiService';
import { loginSuccess } from '../src/store/userSlice';

interface AppProps {
  Component: React.ElementType;
  pageProps: any;
}

// 模拟登录状态管理
let isLoggedIn = false;

// 检查登录状态的函数
const checkLoginStatus = () => {
  const token = localStorage.getItem('authToken');
  isLoggedIn = !!token;
  return isLoggedIn;
};

export default function App({ Component, pageProps }: AppProps) {
  const dispatch = useDispatch();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 检查登录状态并获取用户信息
    const initializeApp = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (token) {
          // 尝试获取当前用户信息
          try {
            const userResponse = await authAPI.getCurrentUser();
            // 先转换为unknown，再转换为所需类型
            const userData = userResponse as unknown as {
              id: string;
              name: string;
              email: string;
              role: string;
              phone?: string;
              avatar?: string;
              department?: string;
            };
            dispatch(loginSuccess({
              userInfo: userData,
              token: token
            }));
            isLoggedIn = true;
            setIsAuthenticated(true);
          } catch (error) {
            console.error('获取用户信息失败:', error);
            // 如果获取用户信息失败，清除token
            localStorage.removeItem('authToken');
            isLoggedIn = false;
            setIsAuthenticated(false);
          }
        }
      } catch (error) {
        console.error('应用初始化错误:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  // 提供全局登录/登出功能
  const login = (token: string, userInfo?: any) => {
    localStorage.setItem('authToken', token);
    if (userInfo) {
      localStorage.setItem('userInfo', JSON.stringify(userInfo));
      dispatch(loginSuccess({ userInfo, token }));
    }
    isLoggedIn = true;
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userInfo');
    isLoggedIn = false;
    setIsAuthenticated(false);
  };

  // 加载中显示
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#323130'
      }}>
        加载中...
      </div>
    );
  }

  // 未登录时显示登录页面
  if (!isAuthenticated) {
    return (
      <Provider store={store}>
        <LoginPage />
      </Provider>
    );
  }

  // 已登录时显示主应用
  return (
    <Provider store={store}>
      <Component {...pageProps} onLogout={logout} />
    </Provider>
  );
}