import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '../src/components/Layout';
import {
  Card,
  Typography,
  Button,
  TextField,
  Switch,
  Select,
  SelectItem,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Checkbox,
  Label,
  RadioGroup,
  Radio,
  Separator,
  Tooltip,
  Badge,
  Spinner
} from '@fluentui/react-components';
import {
  SettingsIcon,
  UserIcon,
  BellIcon,
  LockIcon,
  ShieldIcon,
  LanguagesIcon,
  PaletteIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  RefreshIcon,
  DownloadIcon,
  UploadIcon,
  InfoIcon,
  PlusIcon,
  TrashIcon,
  EditIcon,
  EyeIcon,
  EyeOffIcon,
  ChevronDownIcon
} from '@fluentui/react-icons';
import { settingsAPI } from '../src/services/apiService';

// 定义邮件通知设置接口
interface EmailNotificationSettings {
  enabled: boolean;
  newTicket: boolean;
  ticketAssigned: boolean;
  ticketUpdated: boolean;
  projectUpdated: boolean;
  contractApproval: boolean;
  dailySummary: boolean;
}

// 定义系统通知设置接口
interface SystemNotificationSettings {
  enabled: boolean;
  newTicket: boolean;
  ticketAssigned: boolean;
  ticketUpdated: boolean;
  projectUpdated: boolean;
  contractApproval: boolean;
  deadlineApproaching: boolean;
  deadlineApproachingDays: number;
}

// 定义安全设置接口
interface SecuritySettings {
  twoFactorAuth: boolean;
  passwordExpiryDays: number;
  sessionTimeoutMinutes: number;
  loginAttemptsLimit: number;
}

// 定义语言设置接口
interface LanguageSettings {
  defaultLanguage: 'zh-CN' | 'en-US';
  dateFormat: string;
  timeFormat: '12h' | '24h';
}

// 定义主题设置接口
interface ThemeSettings {
  defaultTheme: 'light' | 'dark' | 'system';
  accentColor: string;
}

// 定义打印设置接口
interface PrintSettings {
  defaultPaperSize: string;
  headerEnabled: boolean;
  footerEnabled: boolean;
  logoEnabled: boolean;
  watermarkEnabled: boolean;
}

// 定义备份设置接口
interface BackupSettings {
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'monthly';
  time: string;
  retentionDays: number;
}

// 定义角色接口
interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}

const SettingsPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('general');
  const [emailNotifications, setEmailNotifications] = useState<EmailNotificationSettings>({
    enabled: true,
    newTicket: true,
    ticketAssigned: true,
    ticketUpdated: true,
    projectUpdated: true,
    contractApproval: true,
    dailySummary: false
  });
  const [systemNotifications, setSystemNotifications] = useState<SystemNotificationSettings>({
    enabled: true,
    newTicket: true,
    ticketAssigned: true,
    ticketUpdated: true,
    projectUpdated: true,
    contractApproval: true,
    deadlineApproaching: true,
    deadlineApproachingDays: 3
  });
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorAuth: false,
    passwordExpiryDays: 90,
    sessionTimeoutMinutes: 30,
    loginAttemptsLimit: 5
  });
  const [languageSettings, setLanguageSettings] = useState<LanguageSettings>({
    defaultLanguage: 'zh-CN',
    dateFormat: 'YYYY-MM-DD',
    timeFormat: '24h'
  });
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>({
    defaultTheme: 'light',
    accentColor: '#3b82f6'
  });
  const [printSettings, setPrintSettings] = useState<PrintSettings>({
    defaultPaperSize: 'A4',
    headerEnabled: true,
    footerEnabled: true,
    logoEnabled: true,
    watermarkEnabled: false
  });
  const [backupSettings, setBackupSettings] = useState<BackupSettings>({
    enabled: false,
    frequency: 'weekly',
    time: '02:00',
    retentionDays: 30
  });
  const [roles, setRoles] = useState<Role[]>([]);
  const [showRoleDialog, setShowRoleDialog] = useState(false);
  const [currentRole, setCurrentRole] = useState<Role | null>(null);
  const [roleForm, setRoleForm] = useState<Partial<Role>>({
    name: '',
    description: '',
    permissions: []
  });
  const [permissions, setPermissions] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // 处理登出
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  // 获取设置
  const fetchSettings = async () => {
    setLoading(true);
    try {
      // 模拟API调用
      // const response = await settingsAPI.getAllSettings();
      // 由于API不可用，使用默认设置
      
      // 模拟角色数据
      const mockRoles: Role[] = [
        {
          id: '1',
          name: '系统管理员',
          description: '拥有系统所有权限的超级管理员',
          permissions: ['view_dashboard', 'manage_tickets', 'manage_projects', 'manage_contracts', 'manage_clients', 'manage_users', 'manage_settings', 'manage_roles']
        },
        {
          id: '2',
          name: '项目经理',
          description: '管理项目和团队成员',
          permissions: ['view_dashboard', 'manage_tickets', 'manage_projects', 'view_contracts', 'view_clients', 'manage_team']
        },
        {
          id: '3',
          name: '客服专员',
          description: '处理客户工单和咨询',
          permissions: ['view_dashboard', 'manage_tickets', 'view_clients']
        },
        {
          id: '4',
          name: '财务专员',
          description: '管理合同和财务相关功能',
          permissions: ['view_dashboard', 'manage_contracts', 'view_clients', 'generate_reports']
        }
      ];
      
      // 模拟权限数据
      const mockPermissions = [
        'view_dashboard',
        'manage_tickets',
        'manage_projects',
        'manage_contracts',
        'manage_clients',
        'manage_users',
        'manage_settings',
        'manage_roles',
        'manage_team',
        'generate_reports',
        'view_analytics',
        'manage_notifications'
      ];
      
      setRoles(mockRoles);
      setPermissions(mockPermissions);
    } catch (error) {
      console.error('获取设置失败', error);
    } finally {
      setLoading(false);
    }
  };

  // 保存设置
  const saveSettings = async () => {
    setIsSaving(true);
    try {
      // 模拟API调用
      // await settingsAPI.updateSettings(settings);
      
      // 显示成功提示
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error) {
      console.error('保存设置失败', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 保存邮件通知设置
  const saveEmailNotifications = async () => {
    setIsSaving(true);
    try {
      // 模拟API调用
      // await settingsAPI.updateEmailNotifications(emailNotifications);
      
      // 显示成功提示
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error) {
      console.error('保存邮件通知设置失败', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 保存系统通知设置
  const saveSystemNotifications = async () => {
    setIsSaving(true);
    try {
      // 模拟API调用
      // await settingsAPI.updateSystemNotifications(systemNotifications);
      
      // 显示成功提示
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error) {
      console.error('保存系统通知设置失败', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 保存安全设置
  const saveSecuritySettings = async () => {
    setIsSaving(true);
    try {
      // 模拟API调用
      // await settingsAPI.updateSecuritySettings(securitySettings);
      
      // 显示成功提示
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error) {
      console.error('保存安全设置失败', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 保存语言设置
  const saveLanguageSettings = async () => {
    setIsSaving(true);
    try {
      // 模拟API调用
      // await settingsAPI.updateLanguageSettings(languageSettings);
      
      // 显示成功提示
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error) {
      console.error('保存语言设置失败', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 保存主题设置
  const saveThemeSettings = async () => {
    setIsSaving(true);
    try {
      // 模拟API调用
      // await settingsAPI.updateThemeSettings(themeSettings);
      
      // 显示成功提示
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error) {
      console.error('保存主题设置失败', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 保存打印设置
  const savePrintSettings = async () => {
    setIsSaving(true);
    try {
      // 模拟API调用
      // await settingsAPI.updatePrintSettings(printSettings);
      
      // 显示成功提示
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error) {
      console.error('保存打印设置失败', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 保存备份设置
  const saveBackupSettings = async () => {
    setIsSaving(true);
    try {
      // 模拟API调用
      // await settingsAPI.updateBackupSettings(backupSettings);
      
      // 显示成功提示
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error) {
      console.error('保存备份设置失败', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 创建角色
  const createRole = async () => {
    setIsSaving(true);
    try {
      // 模拟API调用
      // await settingsAPI.createRole(roleForm);
      
      // 添加新角色到列表
      const newRole: Role = {
        id: Date.now().toString(),
        name: roleForm.name || '',
        description: roleForm.description || '',
        permissions: roleForm.permissions || []
      };
      setRoles([...roles, newRole]);
      
      // 重置表单并关闭对话框
      resetRoleForm();
      setShowRoleDialog(false);
      
      // 显示成功提示
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error) {
      console.error('创建角色失败', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 更新角色
  const updateRole = async () => {
    if (!currentRole) return;
    
    setIsSaving(true);
    try {
      // 模拟API调用
      // await settingsAPI.updateRole(currentRole.id, roleForm);
      
      // 更新角色列表
      setRoles(roles.map(role => 
        role.id === currentRole.id 
          ? { ...role, ...roleForm }
          : role
      ));
      
      // 重置表单并关闭对话框
      resetRoleForm();
      setShowRoleDialog(false);
      setCurrentRole(null);
      
      // 显示成功提示
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error) {
      console.error('更新角色失败', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 删除角色
  const deleteRole = async () => {
    if (!currentRole) return;
    
    setIsSaving(true);
    try {
      // 模拟API调用
      // await settingsAPI.deleteRole(currentRole.id);
      
      // 从列表中移除角色
      setRoles(roles.filter(role => role.id !== currentRole.id));
      
      // 关闭确认对话框
      setShowDeleteConfirm(false);
      setCurrentRole(null);
      
      // 显示成功提示
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error) {
      console.error('删除角色失败', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 打开创建角色对话框
  const openCreateRoleDialog = () => {
    resetRoleForm();
    setCurrentRole(null);
    setShowRoleDialog(true);
  };

  // 打开编辑角色对话框
  const openEditRoleDialog = (role: Role) => {
    setCurrentRole(role);
    setRoleForm({
      name: role.name,
      description: role.description,
      permissions: [...role.permissions]
    });
    setShowRoleDialog(true);
  };

  // 打开删除角色确认对话框
  const openDeleteRoleDialog = (role: Role) => {
    setCurrentRole(role);
    setShowDeleteConfirm(true);
  };

  // 重置角色表单
  const resetRoleForm = () => {
    setRoleForm({
      name: '',
      description: '',
      permissions: []
    });
  };

  // 处理角色表单变化
  const handleRoleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setRoleForm(prev => ({ ...prev, [name]: value }));
  };

  // 处理角色权限变化
  const handlePermissionChange = (permission: string) => {
    setRoleForm(prev => {
      const currentPermissions = prev.permissions || [];
      if (currentPermissions.includes(permission)) {
        return { ...prev, permissions: currentPermissions.filter(p => p !== permission) };
      } else {
        return { ...prev, permissions: [...currentPermissions, permission] };
      }
    });
  };

  // 格式化权限名称显示
  const formatPermissionName = (permission: string) => {
    const permissionMap: Record<string, string> = {
      'view_dashboard': '查看仪表盘',
      'manage_tickets': '管理工单',
      'manage_projects': '管理项目',
      'manage_contracts': '管理合同',
      'manage_clients': '管理客户',
      'manage_users': '管理用户',
      'manage_settings': '管理设置',
      'manage_roles': '管理角色',
      'manage_team': '管理团队',
      'generate_reports': '生成报表',
      'view_analytics': '查看分析',
      'manage_notifications': '管理通知'
    };
    return permissionMap[permission] || permission;
  };

  // 初始加载
  useEffect(() => {
    fetchSettings();
  }, []);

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
          <Typography variant="h3">系统设置</Typography>
        </div>

        {/* 标签页 */}
        <Tabs defaultValue="general" value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList>
            <TabsTrigger value="general" icon={<SettingsIcon size={16} />}>通用设置</TabsTrigger>
            <TabsTrigger value="notifications" icon={<BellIcon size={16} />}>通知设置</TabsTrigger>
            <TabsTrigger value="security" icon={<LockIcon size={16} />}>安全设置</TabsTrigger>
            <TabsTrigger value="language" icon={<LanguagesIcon size={16} />}>语言设置</TabsTrigger>
            <TabsTrigger value="theme" icon={<PaletteIcon size={16} />}>主题设置</TabsTrigger>
            <TabsTrigger value="print" icon={<DownloadIcon size={16} />}>打印设置</TabsTrigger>
            <TabsTrigger value="backup" icon={<RefreshIcon size={16} />}>备份设置</TabsTrigger>
            <TabsTrigger value="roles" icon={<ShieldIcon size={16} />}>角色管理</TabsTrigger>
          </TabsList>

          {/* 通用设置 */}
          <TabsContent value="general" style={{ marginTop: '1.5rem' }}>
            <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <Typography variant="h5" style={{ marginBottom: '1.5rem' }}>系统基本设置</Typography>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                <div>
                  <Label htmlFor="system-name">系统名称</Label>
                  <TextField
                    id="system-name"
                    defaultValue="企业工单管理系统"
                    placeholder="请输入系统名称"
                    style={{ marginTop: '0.5rem' }}
                  />
                </div>
                <div>
                  <Label htmlFor="company-name">公司名称</Label>
                  <TextField
                    id="company-name"
                    defaultValue="示例科技有限公司"
                    placeholder="请输入公司名称"
                    style={{ marginTop: '0.5rem' }}
                  />
                </div>
                <div>
                  <Label htmlFor="company-logo">公司Logo</Label>
                  <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '80px', height: '80px', border: '1px dashed #e5e7eb', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <UploadIcon size={24} color="#9ca3af" />
                    </div>
                    <Button variant="outline" icon={<UploadIcon size={16} />}>上传Logo</Button>
                  </div>
                  <Typography variant="body2" color="secondary" style={{ marginTop: '0.5rem' }}>
                    支持JPG、PNG格式，建议尺寸200x200像素，文件大小不超过2MB
                  </Typography>
                </div>
                <div>
                  <Label htmlFor="system-description">系统描述</Label>
                  <TextField
                    id="system-description"
                    defaultValue="高效的企业工单和项目管理系统"
                    placeholder="请输入系统描述"
                    style={{ marginTop: '0.5rem' }}
                  />
                </div>
                <div>
                  <Label htmlFor="timezone">时区设置</Label>
                  <Select defaultValue="Asia/Shanghai">
                    <SelectItem value="Asia/Shanghai" text="(UTC+08:00) 北京" />
                    <SelectItem value="Asia/Hong_Kong" text="(UTC+08:00) 香港" />
                    <SelectItem value="Asia/Tokyo" text="(UTC+09:00) 东京" />
                    <SelectItem value="Asia/Seoul" text="(UTC+09:00) 首尔" />
                    <SelectItem value="Asia/Singapore" text="(UTC+08:00) 新加坡" />
                    <SelectItem value="Europe/London" text="(UTC+00:00) 伦敦" />
                    <SelectItem value="America/New_York" text="(UTC-05:00) 纽约" />
                    <SelectItem value="America/Los_Angeles" text="(UTC-08:00) 洛杉矶" />
                  </Select>
                </div>
                <div>
                  <Label htmlFor="currency">货币设置</Label>
                  <Select defaultValue="CNY">
                    <SelectItem value="CNY" text="人民币 (¥)" />
                    <SelectItem value="USD" text="美元 ($)" />
                    <SelectItem value="EUR" text="欧元 (€)" />
                    <SelectItem value="GBP" text="英镑 (£)" />
                    <SelectItem value="JPY" text="日元 (¥)" />
                    <SelectItem value="HKD" text="港币 (HK$)" />
                    <SelectItem value="SGD" text="新加坡元 (S$)" />
                  </Select>
                </div>
              </div>
            </Card>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button onClick={saveSettings} disabled={isSaving}>
                {isSaving ? '保存中...' : '保存设置'}
              </Button>
            </div>
          </TabsContent>

          {/* 通知设置 */}
          <TabsContent value="notifications" style={{ marginTop: '1.5rem' }}>
            <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <Typography variant="h5" style={{ marginBottom: '1.5rem' }}>邮件通知设置</Typography>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <Switch
                  checked={emailNotifications.enabled}
                  onCheckedChange={(checked) => setEmailNotifications(prev => ({ ...prev, enabled: checked as boolean }))}
                  label="启用邮件通知"
                  size="large"
                />
                {!emailNotifications.enabled && (
                  <Badge style={{ backgroundColor: '#fee2e2', color: '#ef4444' }}>已禁用</Badge>
                )}
              </div>
              
              <div style={{ marginLeft: '3.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Checkbox
                    checked={emailNotifications.newTicket}
                    onChange={(e) => setEmailNotifications(prev => ({ ...prev, newTicket: e.target.checked }))}
                    disabled={!emailNotifications.enabled}
                  />
                  <Label>新工单创建时发送通知</Label>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Checkbox
                    checked={emailNotifications.ticketAssigned}
                    onChange={(e) => setEmailNotifications(prev => ({ ...prev, ticketAssigned: e.target.checked }))}
                    disabled={!emailNotifications.enabled}
                  />
                  <Label>工单分配时发送通知</Label>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Checkbox
                    checked={emailNotifications.ticketUpdated}
                    onChange={(e) => setEmailNotifications(prev => ({ ...prev, ticketUpdated: e.target.checked }))}
                    disabled={!emailNotifications.enabled}
                  />
                  <Label>工单更新时发送通知</Label>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Checkbox
                    checked={emailNotifications.projectUpdated}
                    onChange={(e) => setEmailNotifications(prev => ({ ...prev, projectUpdated: e.target.checked }))}
                    disabled={!emailNotifications.enabled}
                  />
                  <Label>项目更新时发送通知</Label>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Checkbox
                    checked={emailNotifications.contractApproval}
                    onChange={(e) => setEmailNotifications(prev => ({ ...prev, contractApproval: e.target.checked }))}
                    disabled={!emailNotifications.enabled}
                  />
                  <Label>合同需要审批时发送通知</Label>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Checkbox
                    checked={emailNotifications.dailySummary}
                    onChange={(e) => setEmailNotifications(prev => ({ ...prev, dailySummary: e.target.checked }))}
                    disabled={!emailNotifications.enabled}
                  />
                  <Label>发送每日工作摘要</Label>
                </div>
              </div>
            </Card>
            
            <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <Typography variant="h5" style={{ marginBottom: '1.5rem' }}>系统通知设置</Typography>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <Switch
                  checked={systemNotifications.enabled}
                  onCheckedChange={(checked) => setSystemNotifications(prev => ({ ...prev, enabled: checked as boolean }))}
                  label="启用系统通知"
                  size="large"
                />
                {!systemNotifications.enabled && (
                  <Badge style={{ backgroundColor: '#fee2e2', color: '#ef4444' }}>已禁用</Badge>
                )}
              </div>
              
              <div style={{ marginLeft: '3.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Checkbox
                    checked={systemNotifications.newTicket}
                    onChange={(e) => setSystemNotifications(prev => ({ ...prev, newTicket: e.target.checked }))}
                    disabled={!systemNotifications.enabled}
                  />
                  <Label>新工单创建时发送通知</Label>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Checkbox
                    checked={systemNotifications.ticketAssigned}
                    onChange={(e) => setSystemNotifications(prev => ({ ...prev, ticketAssigned: e.target.checked }))}
                    disabled={!systemNotifications.enabled}
                  />
                  <Label>工单分配时发送通知</Label>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Checkbox
                    checked={systemNotifications.ticketUpdated}
                    onChange={(e) => setSystemNotifications(prev => ({ ...prev, ticketUpdated: e.target.checked }))}
                    disabled={!systemNotifications.enabled}
                  />
                  <Label>工单更新时发送通知</Label>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Checkbox
                    checked={systemNotifications.projectUpdated}
                    onChange={(e) => setSystemNotifications(prev => ({ ...prev, projectUpdated: e.target.checked }))}
                    disabled={!systemNotifications.enabled}
                  />
                  <Label>项目更新时发送通知</Label>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Checkbox
                    checked={systemNotifications.contractApproval}
                    onChange={(e) => setSystemNotifications(prev => ({ ...prev, contractApproval: e.target.checked }))}
                    disabled={!systemNotifications.enabled}
                  />
                  <Label>合同需要审批时发送通知</Label>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Checkbox
                    checked={systemNotifications.deadlineApproaching}
                    onChange={(e) => setSystemNotifications(prev => ({ ...prev, deadlineApproaching: e.target.checked }))}
                    disabled={!systemNotifications.enabled}
                  />
                  <Label>截止日期临近时发送通知</Label>
                </div>
                {systemNotifications.deadlineApproaching && (
                  <div style={{ marginLeft: '1.5rem', marginTop: '1rem' }}>
                    <Label htmlFor="deadline-days">提前通知天数</Label>
                    <TextField
                      id="deadline-days"
                      type="number"
                      value={systemNotifications.deadlineApproachingDays}
                      onChange={(e) => setSystemNotifications(prev => ({ ...prev, deadlineApproachingDays: parseInt(e.target.value) || 0 }))}
                      min="1"
                      max="30"
                      disabled={!systemNotifications.enabled}
                      style={{ width: '100px', marginTop: '0.5rem' }}
                    />
                  </div>
                )}
              </div>
            </Card>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <Button onClick={saveEmailNotifications} disabled={isSaving}>保存邮件设置</Button>
              <Button onClick={saveSystemNotifications} disabled={isSaving}>保存系统通知设置</Button>
            </div>
          </TabsContent>

          {/* 安全设置 */}
          <TabsContent value="security" style={{ marginTop: '1.5rem' }}>
            <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <Typography variant="h5" style={{ marginBottom: '1.5rem' }}>账户安全设置</Typography>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <Switch
                  checked={securitySettings.twoFactorAuth}
                  onCheckedChange={(checked) => setSecuritySettings(prev => ({ ...prev, twoFactorAuth: checked as boolean }))}
                  label="启用双因素认证"
                  size="large"
                />
                {securitySettings.twoFactorAuth && (
                  <Tooltip content="双因素认证可以显著提高账户安全性">
                    <InfoIcon size={16} color="#3b82f6" />
                  </Tooltip>
                )}
              </div>
              
              <div style={{ marginLeft: '3.5rem' }}>
                {securitySettings.twoFactorAuth && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <Typography variant="body1">双因素认证已启用</Typography>
                    <Typography variant="body2" color="secondary" style={{ marginTop: '0.25rem' }}>
                      下次登录时将需要输入验证码
                    </Typography>
                  </div>
                )}
              </div>
            </Card>
            
            <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <Typography variant="h5" style={{ marginBottom: '1.5rem' }}>密码策略</Typography>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                <div>
                  <Label htmlFor="password-expiry">密码过期天数</Label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                    <TextField
                      id="password-expiry"
                      type="number"
                      value={securitySettings.passwordExpiryDays}
                      onChange={(e) => setSecuritySettings(prev => ({ ...prev, passwordExpiryDays: parseInt(e.target.value) || 0 }))}
                      min="0"
                      max="365"
                      style={{ width: '100px' }}
                    />
                    <Typography variant="body2">
                      {securitySettings.passwordExpiryDays === 0 ? '密码永不过期' : `密码将在 ${securitySettings.passwordExpiryDays} 天后过期`}
                    </Typography>
                  </div>
                </div>
                <div>
                  <Label htmlFor="login-attempts">登录失败次数限制</Label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                    <TextField
                      id="login-attempts"
                      type="number"
                      value={securitySettings.loginAttemptsLimit}
                      onChange={(e) => setSecuritySettings(prev => ({ ...prev, loginAttemptsLimit: parseInt(e.target.value) || 0 }))}
                      min="0"
                      max="20"
                      style={{ width: '100px' }}
                    />
                    <Typography variant="body2">
                      {securitySettings.loginAttemptsLimit === 0 ? '无限制' : `连续失败 ${securitySettings.loginAttemptsLimit} 次后账户将被锁定`}
                    </Typography>
                  </div>
                </div>
              </div>
            </Card>
            
            <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <Typography variant="h5" style={{ marginBottom: '1.5rem' }}>会话设置</Typography>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                <div>
                  <Label htmlFor="session-timeout">会话超时时间（分钟）</Label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                    <TextField
                      id="session-timeout"
                      type="number"
                      value={securitySettings.sessionTimeoutMinutes}
                      onChange={(e) => setSecuritySettings(prev => ({ ...prev, sessionTimeoutMinutes: parseInt(e.target.value) || 0 }))}
                      min="5"
                      max="120"
                      style={{ width: '100px' }}
                    />
                    <Typography variant="body2">
                      无活动 {securitySettings.sessionTimeoutMinutes} 分钟后将自动登出
                    </Typography>
                  </div>
                </div>
              </div>
            </Card>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button onClick={saveSecuritySettings} disabled={isSaving}>
                {isSaving ? '保存中...' : '保存安全设置'}
              </Button>
            </div>
          </TabsContent>

          {/* 语言设置 */}
          <TabsContent value="language" style={{ marginTop: '1.5rem' }}>
            <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <Typography variant="h5" style={{ marginBottom: '1.5rem' }}>语言设置</Typography>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                <div>
                  <Label htmlFor="default-language">默认语言</Label>
                  <Select
                    id="default-language"
                    value={languageSettings.defaultLanguage}
                    onOptionSelect={(e) => setLanguageSettings(prev => ({ ...prev, defaultLanguage: e.selectedOptions[0]?.value as 'zh-CN' | 'en-US' }))}
                    style={{ marginTop: '0.5rem' }}
                  >
                    <SelectItem value="zh-CN" text="简体中文" />
                    <SelectItem value="en-US" text="English (US)" />
                  </Select>
                </div>
                <div>
                  <Label htmlFor="time-format">时间格式</Label>
                  <RadioGroup
                    defaultValue={languageSettings.timeFormat}
                    value={languageSettings.timeFormat}
                    onValueChange={(value) => setLanguageSettings(prev => ({ ...prev, timeFormat: value as '12h' | '24h' }))}
                    style={{ marginTop: '0.5rem' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Radio value="12h" id="12h" />
                      <Label htmlFor="12h">12小时制 (AM/PM)</Label>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Radio value="24h" id="24h" />
                      <Label htmlFor="24h">24小时制</Label>
                    </div>
                  </RadioGroup>
                </div>
                <div style={{ '@media (min-width: 768px)': { gridColumn: '1 / -1' } }}>
                  <Label htmlFor="date-format">日期格式</Label>
                  <RadioGroup
                    defaultValue={languageSettings.dateFormat}
                    value={languageSettings.dateFormat}
                    onValueChange={(value) => setLanguageSettings(prev => ({ ...prev, dateFormat: value }))}
                    style={{ marginTop: '0.5rem' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Radio value="YYYY-MM-DD" id="date-format-1" />
                      <Label htmlFor="date-format-1">2023-07-15 (年-月-日)</Label>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Radio value="MM-DD-YYYY" id="date-format-2" />
                      <Label htmlFor="date-format-2">07-15-2023 (月-日-年)</Label>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Radio value="DD-MM-YYYY" id="date-format-3" />
                      <Label htmlFor="date-format-3">15-07-2023 (日-月-年)</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
            </Card>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button onClick={saveLanguageSettings} disabled={isSaving}>
                {isSaving ? '保存中...' : '保存语言设置'}
              </Button>
            </div>
          </TabsContent>

          {/* 主题设置 */}
          <TabsContent value="theme" style={{ marginTop: '1.5rem' }}>
            <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <Typography variant="h5" style={{ marginBottom: '1.5rem' }}>界面主题设置</Typography>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                <div>
                  <Label htmlFor="default-theme">默认主题</Label>
                  <RadioGroup
                    defaultValue={themeSettings.defaultTheme}
                    value={themeSettings.defaultTheme}
                    onValueChange={(value) => setThemeSettings(prev => ({ ...prev, defaultTheme: value as 'light' | 'dark' | 'system' }))}
                    style={{ marginTop: '0.5rem' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Radio value="light" id="theme-light" />
                      <Label htmlFor="theme-light">亮色主题</Label>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Radio value="dark" id="theme-dark" />
                      <Label htmlFor="theme-dark">暗色主题</Label>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Radio value="system" id="theme-system" />
                      <Label htmlFor="theme-system">跟随系统</Label>
                    </div>
                  </RadioGroup>
                </div>
                <div>
                  <Label htmlFor="accent-color">主题色</Label>
                  <div style={{ marginTop: '0.5rem', display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.5rem' }}>
                    {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'].map(color => (
                      <div
                        key={color}
                        style={{
                          width: '40px',
                          height: '40px',
                          backgroundColor: color,
                          borderRadius: '8px',
                          cursor: 'pointer',
                          border: themeSettings.accentColor === color ? '3px solid #000' : '1px solid #e5e7eb'
                        }}
                        onClick={() => setThemeSettings(prev => ({ ...prev, accentColor: color }))}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </Card>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button onClick={saveThemeSettings} disabled={isSaving}>
                {isSaving ? '保存中...' : '保存主题设置'}
              </Button>
            </div>
          </TabsContent>

          {/* 打印设置 */}
          <TabsContent value="print" style={{ marginTop: '1.5rem' }}>
            <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <Typography variant="h5" style={{ marginBottom: '1.5rem' }}>打印设置</Typography>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                <div>
                  <Label htmlFor="paper-size">默认纸张大小</Label>
                  <Select
                    id="paper-size"
                    value={printSettings.defaultPaperSize}
                    onOptionSelect={(e) => setPrintSettings(prev => ({ ...prev, defaultPaperSize: e.selectedOptions[0]?.value || 'A4' }))}
                    style={{ marginTop: '0.5rem' }}
                  >
                    <SelectItem value="A4" text="A4" />
                    <SelectItem value="A3" text="A3" />
                    <SelectItem value="Letter" text="Letter (8.5 x 11 in)" />
                    <SelectItem value="Legal" text="Legal (8.5 x 14 in)" />
                  </Select>
                </div>
                <div style={{ '@media (min-width: 768px)': { gridColumn: '1 / -1' } }}>
                  <Typography variant="h6" style={{ marginBottom: '1rem' }}>打印内容设置</Typography>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr 1fr 1fr' } }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <Checkbox
                        checked={printSettings.headerEnabled}
                        onChange={(e) => setPrintSettings(prev => ({ ...prev, headerEnabled: e.target.checked }))}
                      />
                      <Label>打印页眉</Label>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <Checkbox
                        checked={printSettings.footerEnabled}
                        onChange={(e) => setPrintSettings(prev => ({ ...prev, footerEnabled: e.target.checked }))}
                      />
                      <Label>打印页脚</Label>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <Checkbox
                        checked={printSettings.logoEnabled}
                        onChange={(e) => setPrintSettings(prev => ({ ...prev, logoEnabled: e.target.checked }))}
                      />
                      <Label>打印Logo</Label>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <Checkbox
                        checked={printSettings.watermarkEnabled}
                        onChange={(e) => setPrintSettings(prev => ({ ...prev, watermarkEnabled: e.target.checked }))}
                      />
                      <Label>打印水印</Label>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button onClick={savePrintSettings} disabled={isSaving}>
                {isSaving ? '保存中...' : '保存打印设置'}
              </Button>
            </div>
          </TabsContent>

          {/* 备份设置 */}
          <TabsContent value="backup" style={{ marginTop: '1.5rem' }}>
            <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <Typography variant="h5" style={{ marginBottom: '1.5rem' }}>自动备份设置</Typography>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <Switch
                  checked={backupSettings.enabled}
                  onCheckedChange={(checked) => setBackupSettings(prev => ({ ...prev, enabled: checked as boolean }))}
                  label="启用自动备份"
                  size="large"
                />
                {backupSettings.enabled && (
                  <Badge style={{ backgroundColor: '#d1fae5', color: '#065f46' }}>已启用</Badge>
                )}
              </div>
              
              <div style={{ marginLeft: '3.5rem' }}>
                {backupSettings.enabled && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                    <div>
                      <Label htmlFor="backup-frequency">备份频率</Label>
                      <Select
                        id="backup-frequency"
                        value={backupSettings.frequency}
                        onOptionSelect={(e) => setBackupSettings(prev => ({ ...prev, frequency: e.selectedOptions[0]?.value as 'daily' | 'weekly' | 'monthly' }))}
                        style={{ marginTop: '0.5rem' }}
                      >
                        <SelectItem value="daily" text="每日" />
                        <SelectItem value="weekly" text="每周" />
                        <SelectItem value="monthly" text="每月" />
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="backup-time">备份时间</Label>
                      <input
                        type="time"
                        id="backup-time"
                        value={backupSettings.time}
                        onChange={(e) => setBackupSettings(prev => ({ ...prev, time: e.target.value }))}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '6px',
                          fontSize: '14px',
                          marginTop: '0.5rem'
                        }}
                      />
                    </div>
                    <div>
                      <Label htmlFor="retention-days">备份保留天数</Label>
                      <TextField
                        id="retention-days"
                        type="number"
                        value={backupSettings.retentionDays}
                        onChange={(e) => setBackupSettings(prev => ({ ...prev, retentionDays: parseInt(e.target.value) || 0 }))}
                        min="1"
                        max="365"
                        style={{ marginTop: '0.5rem' }}
                      />
                    </div>
                  </div>
                )}
                
                <div style={{ marginTop: '1.5rem' }}>
                  <Typography variant="h6" style={{ marginBottom: '1rem' }}>手动备份</Typography>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <Button variant="outline" icon={<DownloadIcon size={16} />}>立即备份</Button>
                    <Button variant="outline" icon={<UploadIcon size={16} />}>恢复备份</Button>
                  </div>
                  <Typography variant="body2" color="secondary" style={{ marginTop: '0.5rem' }}>
                    建议定期进行手动备份并将备份文件存储在安全的位置
                  </Typography>
                </div>
              </div>
            </Card>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button onClick={saveBackupSettings} disabled={isSaving}>
                {isSaving ? '保存中...' : '保存备份设置'}
              </Button>
            </div>
          </TabsContent>

          {/* 角色管理 */}
          <TabsContent value="roles" style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <Typography variant="h5">角色管理</Typography>
              <Button onClick={openCreateRoleDialog} icon={<PlusIcon size={16} />}>新建角色</Button>
            </div>
            
            <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
              {roles.map(role => (
                <Card key={role.id} style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                      <Typography variant="h6">{role.name}</Typography>
                      <Typography variant="body2" color="secondary" style={{ marginTop: '0.25rem' }}>
                        {role.description}
                      </Typography>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Button variant="ghost" size="small" onClick={() => openEditRoleDialog(role)}>
                        <EditIcon size={16} />
                      </Button>
                      <Button variant="ghost" size="small" onClick={() => openDeleteRoleDialog(role)}>
                        <TrashIcon size={16} />
                      </Button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {role.permissions.map(permission => (
                      <Badge key={permission} variant="outline" size="small">
                        {formatPermissionName(permission)}
                      </Badge>
                    ))}
                  </div>
                </Card>
              ))}
              
              {roles.length === 0 && (
                <Card style={{ padding: '3rem', textAlign: 'center' }}>
                  <AlertTriangleIcon size={48} color="#f59e0b" style={{ marginBottom: '1rem' }} />
                  <Typography variant="h6" style={{ marginBottom: '0.5rem' }}>暂无角色</Typography>
                  <Typography variant="body2" color="secondary" style={{ marginBottom: '1.5rem' }}>
                    点击新建角色按钮创建第一个角色
                  </Typography>
                  <Button onClick={openCreateRoleDialog} icon={<PlusIcon size={16} />}>新建角色</Button>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* 角色对话框 */}
        <Dialog open={showRoleDialog} onOpenChange={setShowRoleDialog}>
          <DialogContent style={{ maxWidth: '700px' }}>
            <DialogHeader>
              <DialogTitle>{currentRole ? '编辑角色' : '新建角色'}</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1rem' }}>
              <TextField
                name="name"
                value={roleForm.name}
                onChange={handleRoleFormChange}
                label="角色名称"
                placeholder="请输入角色名称"
                required
              />
              <TextField
                name="description"
                value={roleForm.description}
                onChange={handleRoleFormChange}
                label="角色描述"
                placeholder="请输入角色描述"
                multiline
                rows={3}
              />
              <div>
                <Label>角色权限</Label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginTop: '1rem', '@media (min-width: 768px)': { gridTemplateColumns: '1fr 1fr' } }}>
                  {permissions.map(permission => (
                    <div key={permission} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <Checkbox
                        checked={roleForm.permissions?.includes(permission) || false}
                        onChange={() => handlePermissionChange(permission)}
                      />
                      <Label>{formatPermissionName(permission)}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => {
                resetRoleForm();
                setShowRoleDialog(false);
                setCurrentRole(null);
              }}>取消</Button>
              <Button onClick={currentRole ? updateRole : createRole} disabled={isSaving || !roleForm.name}>
                {isSaving ? '保存中...' : (currentRole ? '更新角色' : '创建角色')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 删除确认对话框 */}
        <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>确认删除</DialogTitle>
            </DialogHeader>
            <div style={{ marginTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <AlertTriangleIcon size={24} color="#f59e0b" />
                <Typography variant="body1">
                  您确定要删除角色 <strong>{currentRole?.name}</strong> 吗？
                </Typography>
              </div>
              <Typography variant="body2" color="secondary">
                此操作将影响所有拥有该角色的用户，请谨慎操作。
              </Typography>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => {
                setShowDeleteConfirm(false);
                setCurrentRole(null);
              }}>取消</Button>
              <Button variant="destructive" onClick={deleteRole} disabled={isSaving}>删除</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 成功提示 */}
        {showSuccessToast && (
          <div style={{
            position: 'fixed',
            top: '1rem',
            right: '1rem',
            backgroundColor: '#d1fae5',
            color: '#065f46',
            padding: '1rem',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            zIndex: 1000,
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}>
            <CheckCircleIcon size={20} />
            <Typography>设置已成功保存</Typography>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default SettingsPage;