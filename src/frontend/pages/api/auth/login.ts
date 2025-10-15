import type { NextApiRequest, NextApiResponse } from 'next';
import { sign } from 'jsonwebtoken';

// 模拟用户数据库
const mockUsers = [
  {
    id: '1',
    email: 'admin@example.com',
    password: 'admin123', // 实际应用中应该是加密存储的
    name: '系统管理员',
    role: 'admin',
  },
  {
    id: '2',
    email: 'user@example.com',
    password: 'user123',
    name: '普通用户',
    role: 'user',
  },
];

// JWT密钥 - 实际应用中应该存储在环境变量中
const JWT_SECRET = 'your-secret-key';

interface LoginRequestBody {
  email: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  token?: string;
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  message?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<LoginResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: '只允许POST请求' });
  }

  try {
    const { email, password } = req.body as LoginRequestBody;

    // 验证输入
    if (!email || !password) {
      return res.status(400).json({ success: false, message: '邮箱和密码是必需的' });
    }

    // 查找用户
    const user = mockUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      return res.status(401).json({ success: false, message: '邮箱或密码错误' });
    }

    // 生成JWT token
    const token = sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      JWT_SECRET,
      {
        expiresIn: '24h', // token有效期24小时
      }
    );

    // 返回成功响应
    res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: '服务器错误，请稍后再试' });
  }
}