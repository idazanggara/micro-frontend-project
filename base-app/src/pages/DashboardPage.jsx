import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
  Cell
} from 'recharts';
import { 
  Activity, 
  Users, 
  DollarSign, 
  Package, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Clock,
  Settings,
  ArrowRight,
  Plus
} from 'lucide-react';
import { moduleConfigManager } from '../core/module-config/index.js';
import { platformSDK } from '../shared/sdk/index.js';

const DashboardPage = () => {
  const [systemHealth, setSystemHealth] = useState(null);
  const [moduleStats, setModuleStats] = useState(null);
  const [platformMetrics, setPlatformMetrics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // Get all modules
        const modules = moduleConfigManager.getAllModules();
        
        // Create system health mock data
        const health = {
          totalModules: modules.length,
          activeModules: modules.filter(m => m.status === 'active').length,
          loadedModules: modules.length, // Assume all active modules are loaded
          errorModules: modules.filter(m => m.status !== 'active').length,
          moduleDetails: modules.map(module => ({
            id: module.id,
            name: module.name || module.id,
            status: module.status || 'active',
            loaded: true,
            loadCount: Math.floor(Math.random() * 50) + 1,
            errorCount: module.status === 'active' ? 0 : Math.floor(Math.random() * 5)
          }))
        };
        setSystemHealth(health);

        // Get module statistics  
        const moduleData = {
          total: modules.length,
          active: modules.filter(m => m.status === 'active').length,
          loaded: modules.length, // Assume all are loaded
          errors: modules.filter(m => m.status !== 'active').length
        };
        setModuleStats(moduleData);

        // Mock platform metrics
        setPlatformMetrics({
          totalUsers: 247,
          activeUsers: 189,
          systemUptime: '99.9%',
          avgResponseTime: '245ms',
          monthlyData: [
            { month: 'Jan', users: 45, revenue: 12000, modules: 3 },
            { month: 'Feb', users: 67, revenue: 18500, modules: 4 },
            { month: 'Mar', users: 89, revenue: 23400, modules: 4 },
            { month: 'Apr', users: 123, revenue: 34200, modules: 5 },
            { month: 'May', users: 156, revenue: 41800, modules: 6 },
            { month: 'Jun', users: 189, revenue: 52300, modules: 6 }
          ],
          moduleUsage: [
            { name: 'Base App', value: 100, color: '#8884d8' },
            { name: 'Inventory', value: 85, color: '#82ca9d' },
            { name: 'CRM', value: 72, color: '#ffc658' },
            { name: 'HR', value: 68, color: '#ff7c7c' },
            { name: 'Accounting', value: 45, color: '#8dd1e1' }
          ]
        });

      } catch (error) {
        platformSDK.logger.error('Failed to load dashboard data', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();

    // Refresh data every minute
    const interval = setInterval(loadDashboardData, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleQuickAction = (action) => {
    switch (action) {
      case 'add-module':
        window.location.href = '/admin/modules';
        break;
      case 'create-form':
        window.location.href = '/admin/form-builder';
        break;
      case 'view-logs':
        console.log('Platform Logs:', platformSDK.logger.getLogs());
        break;
      default:
        break;
    }
  };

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

  const getHealthStatus = () => {
    if (!systemHealth) return { status: 'unknown', color: 'gray' };
    
    const errorRate = (systemHealth.errorModules / systemHealth.totalModules) * 100;
    
    if (errorRate === 0 && systemHealth.activeModules > 0) {
      return { status: 'healthy', color: 'green' };
    } else if (errorRate < 20) {
      return { status: 'warning', color: 'yellow' };
    } else {
      return { status: 'critical', color: 'red' };
    }
  };

  const healthStatus = getHealthStatus();

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">ERP Platform Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome to your microfrontend management center
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleQuickAction('view-logs')}>
            <Activity className="h-4 w-4 mr-2" />
            View Logs
          </Button>
          <Button onClick={() => handleQuickAction('add-module')}>
            <Plus className="h-4 w-4 mr-2" />
            Add Module
          </Button>
        </div>
      </div>

      {/* System Health Alert */}
      {systemHealth && (
        <Alert variant={healthStatus.status === 'critical' ? 'destructive' : 'default'}>
          {healthStatus.status === 'healthy' ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertDescription>
            System Status: <strong>{healthStatus.status.toUpperCase()}</strong>
            {' • '}
            {systemHealth.activeModules} of {systemHealth.totalModules} modules active
            {systemHealth.errorModules > 0 && (
              <span> • {systemHealth.errorModules} modules have errors</span>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Modules</p>
                <p className="text-3xl font-bold">{moduleStats?.active || 0}</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  {moduleStats?.total || 0} total registered
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Users</p>
                <p className="text-3xl font-bold">{platformMetrics?.activeUsers || 0}</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  {platformMetrics?.totalUsers || 0} total users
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
                <p className="text-sm text-muted-foreground">System Uptime</p>
                <p className="text-3xl font-bold">{platformMetrics?.systemUptime || 'N/A'}</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Last 30 days
                </p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Activity className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Response Time</p>
                <p className="text-3xl font-bold">{platformMetrics?.avgResponseTime || 'N/A'}</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <Clock className="h-3 w-3 mr-1" />
                  Average response
                </p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Settings className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="modules">Modules</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="quickstart">Quick Start</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Platform Growth */}
            <Card>
              <CardHeader>
                <CardTitle>Platform Growth</CardTitle>
                <CardDescription>Users and revenue over time</CardDescription>
              </CardHeader>
              <CardContent>
                {platformMetrics?.monthlyData && (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={platformMetrics.monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" orientation="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Line yAxisId="left" type="monotone" dataKey="users" stroke="#8884d8" name="Users" />
                      <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#82ca9d" name="Revenue ($)" />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Module Usage */}
            <Card>
              <CardHeader>
                <CardTitle>Module Usage</CardTitle>
                <CardDescription>Active usage by module</CardDescription>
              </CardHeader>
              <CardContent>
                {platformMetrics?.moduleUsage && (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={platformMetrics.moduleUsage}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, value }) => `${name} ${value}%`}
                      >
                        {platformMetrics.moduleUsage.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value}%`, 'Usage']} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="modules" className="space-y-6">
          {systemHealth && (
            <Card>
              <CardHeader>
                <CardTitle>Module Status</CardTitle>
                <CardDescription>Current status of all registered modules</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {systemHealth.moduleDetails.map((module) => (
                    <div key={module.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`h-3 w-3 rounded-full ${
                          module.status === 'active' ? 'bg-green-500' :
                          module.status === 'inactive' ? 'bg-gray-400' :
                          'bg-red-500'
                        }`}></div>
                        <div>
                          <p className="font-medium">{module.name || module.id}</p>
                          <p className="text-sm text-muted-foreground">
                            {module.loaded ? 'Loaded' : 'Not loaded'} • 
                            {module.loadCount} loads • 
                            {module.errorCount} errors
                          </p>
                        </div>
                      </div>
                      <Badge variant={
                        module.status === 'active' ? 'default' :
                        module.status === 'inactive' ? 'secondary' :
                        'destructive'
                      }>
                        {module.status}
                      </Badge>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 pt-4 border-t">
                  <Button 
                    variant="outline" 
                    onClick={() => window.location.href = '/admin/modules'}
                    className="w-full"
                  >
                    Manage Modules
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Platform Analytics</CardTitle>
              <CardDescription>Detailed performance metrics</CardDescription>
            </CardHeader>
            <CardContent>
              {platformMetrics?.monthlyData && (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={platformMetrics.monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="users" fill="#8884d8" name="Users" />
                    <Bar dataKey="modules" fill="#82ca9d" name="Modules" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quickstart" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleQuickAction('add-module')}>
              <CardContent className="p-6 text-center">
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Package className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-semibold mb-2">Add New Module</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Register a new microfrontend module to extend platform functionality
                </p>
                <Button size="sm" className="w-full">
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleQuickAction('create-form')}>
              <CardContent className="p-6 text-center">
                <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Settings className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Create Dynamic Form</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Use the form builder to create schema-based dynamic forms
                </p>
                <Button size="sm" variant="outline" className="w-full">
                  Build Form
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleQuickAction('view-logs')}>
              <CardContent className="p-6 text-center">
                <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Activity className="h-6 w-6 text-orange-600" />
                </div>
                <h3 className="font-semibold mb-2">System Monitoring</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  View system logs, performance metrics, and health status
                </p>
                <Button size="sm" variant="outline" className="w-full">
                  View Logs
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Available Modules</CardTitle>
              <CardDescription>Explore the modules in your ERP platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-4 p-4 border rounded-lg">
                  <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Package className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">Inventory Management</h4>
                    <p className="text-sm text-muted-foreground">Track products, stock, and suppliers</p>
                  </div>
                  <Button size="sm" variant="outline">
                    Open
                  </Button>
                </div>

                <div className="flex items-center space-x-4 p-4 border rounded-lg">
                  <div className="h-10 w-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Users className="h-5 w-5 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">Customer Relations</h4>
                    <p className="text-sm text-muted-foreground">Manage customers, leads, and sales</p>
                  </div>
                  <Button size="sm" variant="outline">
                    Open
                  </Button>
                </div>

                <div className="flex items-center space-x-4 p-4 border rounded-lg">
                  <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Activity className="h-5 w-5 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">Human Resources</h4>
                    <p className="text-sm text-muted-foreground">Employee management and payroll</p>
                  </div>
                  <Button size="sm" variant="outline">
                    Open
                  </Button>
                </div>

                <div className="flex items-center space-x-4 p-4 border rounded-lg">
                  <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">Accounting</h4>
                    <p className="text-sm text-muted-foreground">Financial management and reporting</p>
                  </div>
                  <Button size="sm" variant="outline">
                    Open
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DashboardPage;