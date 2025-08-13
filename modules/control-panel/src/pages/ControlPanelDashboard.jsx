import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { 
  Shield, 
  Users, 
  Building2, 
  FileContract, 
  Cpu,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Server,
  Database,
  Globe,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Settings,
  Eye,
  Plus,
  RefreshCw
} from 'lucide-react';

const ControlPanelDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [systemHealth, setSystemHealth] = useState('healthy');

  useEffect(() => {
    // Register module with platform SDK if available
    if (window.ERPPlatformSDK) {
      window.ERPPlatformSDK.registerModule('control-panel', {
        name: 'ERP Control Panel',
        version: '2.0.0',
        capabilities: ['admin.read', 'admin.write', 'system.manage', 'tenants.manage']
      });
    }

    // Simulate data loading
    setTimeout(() => {
      setDashboardData(getMockControlPanelData());
      setIsLoading(false);
    }, 1200);
  }, []);

  const getMockControlPanelData = () => ({
    systemOverview: {
      totalTenants: 47,
      activeTenants: 43,
      totalUsers: 1247,
      activeUsers: 892,
      systemUptime: 99.97,
      avgResponseTime: 145,
      totalModules: 12,
      activeModules: 11,
      monthlyRevenue: 284750,
      storageUsage: 67.5
    },
    tenantMetrics: [
      { month: 'Jan', tenants: 32, users: 890, revenue: 225000, storage: 45 },
      { month: 'Feb', tenants: 35, users: 945, revenue: 240000, storage: 48 },
      { month: 'Mar', tenants: 38, users: 1020, revenue: 255000, storage: 52 },
      { month: 'Apr', tenants: 41, users: 1105, revenue: 268000, storage: 58 },
      { month: 'May', tenants: 44, users: 1180, revenue: 275000, storage: 62 },
      { month: 'Jun', tenants: 47, users: 1247, revenue: 284750, storage: 67.5 }
    ],
    moduleStatus: [
      { name: 'Authentication', status: 'healthy', uptime: 99.98, lastCheck: '2 min ago', version: '2.1.0' },
      { name: 'User Management', status: 'healthy', uptime: 99.95, lastCheck: '1 min ago', version: '1.8.2' },
      { name: 'Tenant Management', status: 'healthy', uptime: 99.99, lastCheck: '30 sec ago', version: '1.5.1' },
      { name: 'Billing System', status: 'warning', uptime: 98.87, lastCheck: '5 min ago', version: '1.2.3' },
      { name: 'Notification Service', status: 'healthy', uptime: 99.92, lastCheck: '1 min ago', version: '1.4.0' },
      { name: 'Analytics Engine', status: 'healthy', uptime: 99.89, lastCheck: '3 min ago', version: '2.0.1' },
      { name: 'Backup Service', status: 'maintenance', uptime: 100.0, lastCheck: '10 min ago', version: '1.1.5' },
      { name: 'API Gateway', status: 'healthy', uptime: 99.96, lastCheck: '45 sec ago', version: '3.2.1' }
    ],
    topTenants: [
      {
        id: 1,
        name: 'TechCorp Solutions',
        users: 156,
        modules: ['inventory', 'crm', 'hr', 'accounting'],
        status: 'active',
        revenue: 45000,
        lastLogin: '2 hours ago'
      },
      {
        id: 2,
        name: 'Global Industries Ltd',
        users: 89,
        modules: ['inventory', 'crm'],
        status: 'active',
        revenue: 28000,
        lastLogin: '1 hour ago'
      },
      {
        id: 3,
        name: 'Innovation Dynamics',
        users: 67,
        modules: ['crm', 'hr'],
        status: 'active',
        revenue: 22000,
        lastLogin: '30 min ago'
      },
      {
        id: 4,
        name: 'Digital Enterprises',
        users: 124,
        modules: ['inventory', 'accounting'],
        status: 'trial',
        revenue: 0,
        lastLogin: '4 hours ago'
      },
      {
        id: 5,
        name: 'Smart Systems Inc',
        users: 43,
        modules: ['hr'],
        status: 'active',
        revenue: 12000,
        lastLogin: '6 hours ago'
      }
    ],
    recentActivities: [
      {
        id: 1,
        type: 'tenant_created',
        message: 'New tenant "Apex Corp" created',
        timestamp: '15 minutes ago',
        severity: 'info',
        user: 'System Admin'
      },
      {
        id: 2,
        type: 'module_deployed',
        message: 'HR Module v1.2.1 deployed successfully',
        timestamp: '1 hour ago',
        severity: 'success',
        user: 'DevOps Team'
      },
      {
        id: 3,
        type: 'security_alert',
        message: 'Multiple failed login attempts detected',
        timestamp: '2 hours ago',
        severity: 'warning',
        user: 'Security System'
      },
      {
        id: 4,
        type: 'backup_completed',
        message: 'Scheduled backup completed successfully',
        timestamp: '3 hours ago',
        severity: 'success',
        user: 'Backup Service'
      },
      {
        id: 5,
        type: 'maintenance_started',
        message: 'Backup service maintenance started',
        timestamp: '4 hours ago',
        severity: 'warning',
        user: 'Operations Team'
      }
    ],
    resourceUsage: [
      { resource: 'CPU', usage: 45, limit: 80, status: 'healthy' },
      { resource: 'Memory', usage: 62, limit: 85, status: 'healthy' },
      { resource: 'Storage', usage: 67.5, limit: 90, status: 'healthy' },
      { resource: 'Network', usage: 34, limit: 70, status: 'healthy' },
      { resource: 'Database', usage: 78, limit: 90, status: 'warning' }
    ],
    moduleUsageBreakdown: [
      { name: 'Inventory', usage: 78, color: '#82ca9d' },
      { name: 'CRM', usage: 65, color: '#8884d8' },
      { name: 'HR', usage: 45, color: '#ffc658' },
      { name: 'Accounting', usage: 52, color: '#ff7c7c' },
      { name: 'Other', usage: 23, color: '#8dd1e1' }
    ]
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse">
          <div className="grid grid-cols-4 gap-6 mb-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-32 bg-muted rounded-lg"></div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="h-96 bg-muted rounded-lg"></div>
            <div className="h-96 bg-muted rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    const configs = {
      healthy: { variant: 'default', text: 'Healthy', icon: CheckCircle },
      warning: { variant: 'secondary', text: 'Warning', icon: AlertTriangle },
      maintenance: { variant: 'outline', text: 'Maintenance', icon: Settings },
      error: { variant: 'destructive', text: 'Error', icon: AlertTriangle }
    };
    
    const config = configs[status] || configs.healthy;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.text}
      </Badge>
    );
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'success': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-orange-600 bg-orange-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-blue-600 bg-blue-100';
    }
  };

  const getActivityIcon = (type) => {
    const iconProps = { className: "h-4 w-4" };
    switch (type) {
      case 'tenant_created': return <Building2 {...iconProps} />;
      case 'module_deployed': return <Cpu {...iconProps} />;
      case 'security_alert': return <Shield {...iconProps} />;
      case 'backup_completed': return <Database {...iconProps} />;
      case 'maintenance_started': return <Settings {...iconProps} />;
      default: return <Activity {...iconProps} />;
    }
  };

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1'];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Control Panel</h1>
          <p className="text-muted-foreground mt-1">
            System administration and tenant management dashboard
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Data
          </Button>
          <Button variant="outline">
            <Eye className="h-4 w-4 mr-2" />
            System Logs
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Tenant
          </Button>
        </div>
      </div>

      {/* System Health Alert */}
      <Alert>
        <CheckCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>System Status: HEALTHY</strong>
          {' • '}
          All critical services operational • 
          Uptime: {dashboardData.systemOverview.systemUptime}% • 
          Avg Response: {dashboardData.systemOverview.avgResponseTime}ms
        </AlertDescription>
      </Alert>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Tenants</p>
                <p className="text-3xl font-bold">{dashboardData.systemOverview.activeTenants}</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  {dashboardData.systemOverview.totalTenants} total
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building2 className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Users</p>
                <p className="text-3xl font-bold">{dashboardData.systemOverview.activeUsers}</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  {dashboardData.systemOverview.totalUsers} total
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                <p className="text-3xl font-bold">${(dashboardData.systemOverview.monthlyRevenue / 1000).toFixed(0)}K</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +12.3% from last month
                </p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <FileContract className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">System Uptime</p>
                <p className="text-3xl font-bold">{dashboardData.systemOverview.systemUptime}%</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Last 30 days
                </p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Server className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tenants">Tenants</TabsTrigger>
          <TabsTrigger value="modules">Modules</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Growth Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Platform Growth</CardTitle>
                <CardDescription>Tenants, users, and revenue trends</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={dashboardData.tenantMetrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" orientation="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip formatter={(value, name) => [
                      name === 'revenue' ? `$${(value / 1000).toFixed(0)}K` : value,
                      name
                    ]} />
                    <Area yAxisId="left" type="monotone" dataKey="tenants" stackId="1" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} name="Tenants" />
                    <Area yAxisId="left" type="monotone" dataKey="users" stackId="2" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.6} name="Users" />
                    <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#ffc658" strokeWidth={3} name="Revenue" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Module Usage */}
            <Card>
              <CardHeader>
                <CardTitle>Module Usage Distribution</CardTitle>
                <CardDescription>Usage breakdown by ERP modules</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={dashboardData.moduleUsageBreakdown}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="usage"
                      label={({ name, usage }) => `${name} ${usage}%`}
                    >
                      {dashboardData.moduleUsageBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value}%`, 'Usage']} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Resource Usage */}
          <Card>
            <CardHeader>
              <CardTitle>System Resources</CardTitle>
              <CardDescription>Current resource utilization across the platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                {dashboardData.resourceUsage.map((resource) => (
                  <div key={resource.resource} className="text-center">
                    <div className="mb-2">
                      <p className="text-sm text-muted-foreground">{resource.resource}</p>
                      <p className="text-2xl font-bold">{resource.usage}%</p>
                    </div>
                    <Progress 
                      value={resource.usage} 
                      className="h-2"
                      indicatorClassName={
                        resource.usage > resource.limit * 0.9 ? 'bg-red-500' :
                        resource.usage > resource.limit * 0.7 ? 'bg-orange-500' : 'bg-green-500'
                      }
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Limit: {resource.limit}%
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tenants" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Tenants</CardTitle>
              <CardDescription>Most active tenants by usage and revenue</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.topTenants.map((tenant) => (
                  <div key={tenant.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>
                          {tenant.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{tenant.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {tenant.users} users • {tenant.modules.length} modules • {tenant.lastLogin}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Revenue</p>
                        <p className="font-semibold">
                          {tenant.revenue > 0 ? `$${(tenant.revenue / 1000).toFixed(0)}K` : 'Trial'}
                        </p>
                      </div>
                      
                      <div className="flex gap-1">
                        {tenant.modules.slice(0, 3).map((module, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {module}
                          </Badge>
                        ))}
                        {tenant.modules.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{tenant.modules.length - 3}
                          </Badge>
                        )}
                      </div>
                      
                      <Badge variant={tenant.status === 'active' ? 'default' : 'secondary'}>
                        {tenant.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="modules" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Module Status</CardTitle>
              <CardDescription>Health status of all system modules</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.moduleStatus.map((module, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="h-8 w-8 bg-muted rounded-full flex items-center justify-center">
                        <Cpu className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium">{module.name}</p>
                        <p className="text-sm text-muted-foreground">
                          v{module.version} • Uptime: {module.uptime}% • {module.lastCheck}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-center min-w-16">
                        <Progress 
                          value={module.uptime} 
                          className="w-16 h-2"
                          indicatorClassName={
                            module.uptime > 99 ? 'bg-green-500' :
                            module.uptime > 95 ? 'bg-orange-500' : 'bg-red-500'
                          }
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          {module.uptime}%
                        </p>
                      </div>
                      
                      {getStatusBadge(module.status)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resources" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Resource Utilization</CardTitle>
              <CardDescription>Detailed system resource monitoring</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={dashboardData.resourceUsage}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="resource" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="usage" fill="#8884d8" name="Current Usage %" />
                  <Bar dataKey="limit" fill="#ff7c7c" name="Limit %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activities" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activities</CardTitle>
              <CardDescription>Latest system activities and events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-center space-x-4 p-3 border rounded-lg">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${getSeverityColor(activity.severity)}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{activity.message}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{activity.timestamp}</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">by {activity.user}</span>
                      </div>
                    </div>
                    <Badge variant="outline" className={getSeverityColor(activity.severity)}>
                      {activity.severity}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ControlPanelDashboard;