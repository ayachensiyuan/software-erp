import { useState } from 'react';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import {
  Button,
  TextField,
  Checkbox,
  Label,
  Separator,
  Link,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Typography,
  Container,
  Flex,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Spinner,
} from '@fluentui/react-components';
import { MailIcon, LockIcon, UserIcon, PhoneIcon, EyeIcon, EyeOffIcon } from '@fluentui/react-icons';
import { registerStart, registerSuccess, registerFailure } from '../src/store/userSlice';
import { authAPI } from '../src/services/apiService';
import cryptoService from '../src/services/cryptoService';

const RegisterPage = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // 注册处理函数
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMessage('');
    dispatch(registerStart());

    try {
      // 表单验证
      if (!name || !email || !phone || !password || !confirmPassword) {
        throw new Error('请填写所有必填字段');
      }

      if (!email.includes('@')) {
        throw new Error('请输入有效的电子邮件地址');
      }

      if (!/^1[3-9]\d{9}$/.test(phone)) {
        throw new Error('请输入有效的手机号码');
      }

      if (password.length < 6) {
        throw new Error('密码长度至少为6个字符');
      }

      if (password !== confirmPassword) {
        throw new Error('两次输入的密码不一致');
      }

      if (!agreeTerms) {
        throw new Error('请阅读并同意用户协议和隐私政策');
      }

      // 使用SM3算法加密密码
      const encryptedPassword = cryptoService.encryptPassword(password);
      
      // 调用实际API，发送加密后的密码
      const response = await authAPI.register(name, email, phone, encryptedPassword);
      
      // 显示成功消息
      setSuccessMessage('注册成功，请登录');
      
      // 延迟后跳转到登录页面
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (err) {
      const errorMessage = err instanceof Error ? 
        err.message : 
        (err.response?.data?.message || '注册失败，请稍后重试');
      dispatch(registerFailure(errorMessage));
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" style={{ minHeight: '100vh', padding: '2rem 0' }}>
      <Flex
        alignContent="center"
        alignItems="center"
        direction="column"
        gap={4}
        justify="center"
        wrap="wrap"
      >
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Typography variant="h3" style={{ color: '#0078d4', marginBottom: '0.5rem' }}>
            码联平台系统
          </Typography>
          <Typography variant="body1">
            账号注册
          </Typography>
        </div>

        <Card style={{ width: '100%', maxWidth: '400px' }}>
          <CardHeader>
            <Typography variant="h4">创建新账号</Typography>
          </CardHeader>
          <CardBody>
            {error && (
              <Alert severity="error" style={{ marginBottom: '1rem' }}>
                <AlertIcon />
                <AlertTitle>注册失败</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            {successMessage && (
              <Alert severity="success" style={{ marginBottom: '1rem' }}>
                <AlertIcon />
                <AlertTitle>操作成功</AlertTitle>
                <AlertDescription>{successMessage}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleRegister}>
              <div style={{ marginBottom: '1.5rem' }}>
                <Label htmlFor="name">姓名</Label>
                <TextField
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="请输入您的姓名"
                  required
                  prefix={<UserIcon />}
                  style={{ marginTop: '0.5rem' }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <Label htmlFor="email">邮箱</Label>
                <TextField
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="请输入您的邮箱"
                  required
                  type="email"
                  prefix={<MailIcon />}
                  style={{ marginTop: '0.5rem' }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <Label htmlFor="phone">手机号</Label>
                <TextField
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="请输入您的手机号"
                  required
                  type="tel"
                  prefix={<PhoneIcon />}
                  style={{ marginTop: '0.5rem' }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <Label htmlFor="password">密码</Label>
                <TextField
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请设置密码"
                  required
                  type={showPassword ? 'text' : 'password'}
                  prefix={<LockIcon />}
                  suffix={
                    <Button
                      variant="ghost"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </Button>
                  }
                  style={{ marginTop: '0.5rem' }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <Label htmlFor="confirm-password">确认密码</Label>
                <TextField
                  id="confirm-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="请再次输入密码"
                  required
                  type={showConfirmPassword ? 'text' : 'password'}
                  prefix={<LockIcon />}
                  suffix={
                    <Button
                      variant="ghost"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </Button>
                  }
                  style={{ marginTop: '0.5rem' }}
                />
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <Checkbox
                  id="agree-terms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                />
                <Label htmlFor="agree-terms" style={{ marginLeft: '0.5rem' }}>
                  我已阅读并同意{' '}
                  <Link style={{ cursor: 'pointer' }}>用户协议</Link> 和 {' '}
                  <Link style={{ cursor: 'pointer' }}>隐私政策</Link>
                </Label>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                style={{ width: '100%' }}
              >
                {isLoading ? (
                  <>
                    <Spinner size="small" /> 注册中...
                  </>
                ) : (
                  '注册'
                )}
              </Button>
            </form>
          </CardBody>
          <CardFooter>
            <Separator style={{ width: '100%', marginBottom: '1rem' }} />
            <Typography variant="body2" style={{ textAlign: 'center', width: '100%' }}>
              已有账号？{' '}
              <Link onClick={() => router.push('/login')} style={{ cursor: 'pointer' }}>
                立即登录
              </Link>
            </Typography>
          </CardFooter>
        </Card>
      </Flex>
    </Container>
  );
};

export default RegisterPage;