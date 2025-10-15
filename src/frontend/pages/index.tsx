import { useEffect } from 'react';
import { useRouter } from 'next/router';

// 根路径重定向到dashboard页面
export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // 在实际应用中，这里可以添加检查登录状态的逻辑
    // 如果未登录，重定向到登录页
    // 如果已登录，重定向到dashboard页
    router.push('/dashboard');
  }, [router]);

  return null;
}