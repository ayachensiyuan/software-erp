import type { NextApiRequest, NextApiResponse } from 'next';
import { hash } from 'bcryptjs';

// 模拟用户数据库
interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: string;
}

let mockUsers: User[] = [
  {
    id: '1',
    name: '系统管理员',
    email: 'admin@example.com',
    phone: '13800138000',
    password: 'admin123', // 实际应用中应该是加密存储的
    role: 'admin',
  },
  {
    id: '2',
    name: '普通用户',
    email: 'user@example.com',
    phone: '13800138001',
    password: 'user123',
    role: 'user',
  },
];

interface RegisterRequestBody {
  name: string;
  email: string;
  phone: string;
  password: string;
}

interface RegisterResponse {
  success: boolean;
  message?: string;
  userId?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<RegisterResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: '只允许POST请求' });
  }

  try {
    const { name, email, phone, password } = req.body as RegisterRequestBody;

    // 验证输入
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: '所有字段都是必需的' });
    }

    // 检查邮箱是否已存在
    const existingUser = mockUsers.find((user) => user.email === email);
    if (existingUser) {
      return res.status(409).json({ success: false, message: '该邮箱已被注册' });
    }

    // 检查手机号是否已存在
    const existingPhone = mockUsers.find((user) => user.phone === phone);
    if (existingPhone) {
      return res.status(409).json({ success: false, message: '该手机号已被注册' });
    }

    // 在实际应用中，这里应该使用bcrypt等库加密密码
    // 由于是模拟环境，我们简化处理
    const hashedPassword = password; // 实际应用中应该是：await hash(password, 10);

    // 创建新用户
    const newUser: User = {
      id: Date.now().toString(),
      name,
      email,
      phone,
      password: hashedPassword,
      role: 'user', // 默认注册为普通用户
    };

    // 将新用户添加到模拟数据库
    mockUsers.push(newUser);

    // 返回成功响应
    res.status(201).json({
      success: true,
      message: '注册成功',
      userId: newUser.id,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: '服务器错误，请稍后再试' });
  }
}