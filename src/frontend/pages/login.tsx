import { useState } from 'react';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import {
  Button,
  TextField,
  Checkbox,
  Typography,
  Card,
  CardBody,
  CardFooter,
  Link
} from '@fluentui/react-components';
import { LockIcon, MailIcon, EyeIcon, EyeOffIcon } from '@fluentui/react-icons';
import { loginStart, loginSuccess, loginFailure } from '../src/store/userSlice';
import { authAPI } from '../src/services/apiService';
import cryptoService from '../src/services/cryptoService';

const LoginPage = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // 登录处理函数
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    dispatch(loginStart());

    try {
      // 表单验证
      if (!email || !password) {
        throw new Error('请填写所有必填字段');
      }

      if (!email.includes('@')) {
        throw new Error('请输入有效的电子邮件地址');
      }

      if (password.length < 6) {
        throw new Error('密码长度至少为6个字符');
      }

      // 使用SM3算法加密密码
      const encryptedPassword = cryptoService.encryptPassword(password);
      
      // 调用实际API，发送加密后的密码
      const response = await authAPI.login(email, encryptedPassword);
      
      // 保存用户数据和token到Redux
      dispatch(loginSuccess({ 
        userInfo: response.user, 
        token: response.token 
      }));
      
      // 如果选择了"记住我"，保存token到localStorage
      if (rememberMe) {
        localStorage.setItem('authToken', response.token);
        localStorage.setItem('userInfo', JSON.stringify(response.user));
      }
      
      // 重定向到仪表盘
      router.push('/dashboard');
    } catch (err) {
      const errorMessage = err instanceof Error ? 
        err.message : 
        (err.response?.data?.message || '登录失败，请检查您的电子邮件和密码');
      dispatch(loginFailure(errorMessage));
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理忘记密码
  const handleForgotPassword = () => {
    alert('重置密码功能正在开发中');
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#f8f9fa',
      padding: '1rem'
    }}>
      <Card style={{
        width: '100%',
        maxWidth: '420px',
        padding: '2rem',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Typography variant="h3" style={{ marginBottom: '0.5rem' }}>ERP系统登录</Typography>
          <Typography variant="body2" color="secondary">
            请输入您的账号信息登录系统
          </Typography>
        </div>

        {error && (
          <div style={{
            padding: '1rem',
            backgroundColor: '#feeaea',
            border: '1px solid #d13438',
            borderRadius: '4px',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center'
          }}>
            <Typography variant="body1" color="danger">{error}</Typography>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '1.5rem' }}>
            <Typography variant="body1" style={{ marginBottom: '0.5rem', fontWeight: 500 }}>
              电子邮件
            </Typography>
            <TextField
              placeholder="请输入您的电子邮件"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              style={{ width: '100%' }}
              prefix={<MailIcon />}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <Typography variant="body1" style={{ marginBottom: '0.5rem', fontWeight: 500 }}>
              密码
            </Typography>
            <TextField
              placeholder="请输入您的密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type={showPassword ? 'text' : 'password'}
              style={{ width: '100%' }}
              prefix={<LockIcon />}
              suffix={
                <Button
                  variant="ghost"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  size="small"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </Button>
              }
            />
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '1.5rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Checkbox
                id="remember-me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <Typography variant="body2" style={{ marginLeft: '0.5rem' }}>
                记住我
              </Typography>
            </div>
            <Link href="#" onClick={handleForgotPassword} style={{ variant: 'body2' }}>
              忘记密码？
            </Link>
          </div>

          <Button
            type="submit"
            variant="primary"
            style={{ width: '100%', padding: '0.75rem' }}
            disabled={isLoading}
          >
            {isLoading ? (
              '登录中...'
            ) : (
              '登录'
            )}
          </Button>

          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <Typography variant="body2">
              还没有账号？ <Link href="/register" onClick={() => router.push('/register')}>立即注册</Link>
            </Typography>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default LoginPage;