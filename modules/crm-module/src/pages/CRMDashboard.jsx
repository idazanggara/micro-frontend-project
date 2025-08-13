import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  FunnelChart,
  Funnel,
  LabelList
} from 'recharts';
import { 
  Users, 
  UserPlus, 
  TrendingUp, 
  DollarSign, 
  Target,
  Phone,
  Mail,
  Calendar,
  Clock,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

const CRMDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Register module with platform SDK if available
    if (window.ERPPlatformSDK) {
      window.ERPPlatformSDK.registerModule('crm-module', {
        name: 'Customer Relations Management',
        version: '1.1.0',
        capabilities: ['crm.read', 'crm.write', 'customers.manage', 'leads.manage']
      });
    }

    // Simulate data loading
    setTimeout(() => {
      setDashboardData(getMockCRMData());
      setIsLoading(false);
    }, 1000);
  }, []);

  const getMockCRMData = () => ({
    overview: {
      totalCustomers: 1847,
      activeLeads: 124,
      totalRevenue: 2847650,
      conversionRate: 18.5,
      avgDealSize: 15420,
      customerSatisfaction: 4.7
    },
    salesFunnel: [
      { stage: 'Leads', value: 450, percentage: 100 },
      { stage: 'Qualified', value: 342, percentage: 76 },
      { stage: 'Proposal', value: 185, percentage: 41 },
      { stage: 'Negotiation', value: 98, percentage: 22 },
      { stage: 'Closed Won', value: 67, percentage: 15 }
    ],
    monthlyPerformance: [
      { month: 'Jan', leads: 89, customers: 23, revenue: 354000, satisfaction: 4.5 },
      { month: 'Feb', leads: 124, customers: 31, revenue: 487000, satisfaction: 4.6 },
      { month: 'Mar', leads: 156, customers: 28, revenue: 432000, satisfaction: 4.4 },
      { month: 'Apr', leads: 134, customers: 35, revenue: 567000, satisfaction: 4.8 },
      { month: 'May', leads: 178, customers: 42, revenue: 645000, satisfaction: 4.7 },
      { month: 'Jun', leads: 198, customers: 48, revenue: 732000, satisfaction: 4.9 }
    ],
    customerSegments: [
      { name: 'Enterprise', count: 145, revenue: 1450000, percentage: 51 },
      { name: 'Mid-Market', count: 287, revenue: 890000, percentage: 31 },
      { name: 'Small Business', count: 534, revenue: 420000, percentage: 15 },
      { name: 'Startup', count: 881, revenue: 87650, percentage: 3 }
    ],
    recentActivities: [
      {
        id: 1,
        type: 'call',
        customer: 'TechCorp Inc.',
        activity: 'Sales call scheduled',
        timestamp: '2 hours ago',
        status: 'scheduled',
        value: 45000,
        assignee: 'John Smith'
      },
      {
        id: 2,
        type: 'email',
        customer: 'Digital Solutions Ltd.',
        activity: 'Proposal sent',
        timestamp: '4 hours ago',
        status: 'sent',
        value: 28000,
        assignee: 'Sarah Johnson'
      },
      {
        id: 3,
        type: 'meeting',
        customer: 'Innovation Labs',
        activity: 'Demo completed',
        timestamp: '6 hours ago',
        status: 'completed',
        value: 67000,
        assignee: 'Mike Wilson'
      },
      {
        id: 4,
        type: 'deal',
        customer: 'StartupHub',
        activity: 'Deal closed - won',
        timestamp: '1 day ago',
        status: 'won',
        value: 15200,
        assignee: 'Emily Davis'
      },
      {
        id: 5,
        type: 'deal',
        customer: 'Global Systems',
        activity: 'Deal closed - lost',
        timestamp: '1 day ago',
        status: 'lost',
        value: 89000,
        assignee: 'Tom Brown'
      }
    ],
    topPerformers: [
      {
        id: 1,
        name: 'Sarah Johnson',
        role: 'Senior Sales Rep',
        deals: 12,
        revenue: 450000,
        target: 400000,
        rating: 4.9
      },
      {
        id: 2,
        name: 'Mike Wilson',
        role: 'Account Manager',
        deals: 8,
        revenue: 380000,
        target: 350000,
        rating: 4.8
      },
      {
        id: 3,
        name: 'Emily Davis',
        role: 'Sales Rep',
        deals: 15,
        revenue: 320000,
        target: 300000,
        rating: 4.7
      },
      {
        id: 4,
        name: 'John Smith',
        role: 'Account Executive',
        deals: 9,
        revenue: 290000,
        target: 280000,
        rating: 4.6
      }
    ],
    upcomingTasks: [
      {
        id: 1,
        task: 'Follow up with TechCorp Inc.',
        type: 'call',
        priority: 'high',
        dueDate: 'Today, 2:00 PM',
        customer: 'TechCorp Inc.',
        value: 45000
      },
      {
        id: 2,
        task: 'Send proposal to Digital Solutions',
        type: 'email',
        priority: 'high',
        dueDate: 'Today, 4:30 PM',
        customer: 'Digital Solutions Ltd.',
        value: 28000
      },
      {
        id: 3,
        task: 'Product demo for Innovation Labs',
        type: 'meeting',
        priority: 'medium',
        dueDate: 'Tomorrow, 10:00 AM',
        customer: 'Innovation Labs',
        value: 67000
      },
      {
        id: 4,
        task: 'Contract review with Legal team',
        type: 'internal',
        priority: 'medium',
        dueDate: 'Tomorrow, 2:00 PM',
        customer: 'Internal',
        value: 0
      },
      {
        id: 5,
        task: 'Quarterly business review',
        type: 'meeting',
        priority: 'low',
        dueDate: 'Friday, 9:00 AM',
        customer: 'Enterprise Corp',
        value: 120000
      }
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

  const COLORS = ['#ff7c7c', '#82ca9d', '#8884d8', '#ffc658'];

  const getActivityIcon = (type) => {
    const iconProps = { className: "h-4 w-4" };
    switch (type) {
      case 'call': return <Phone {...iconProps} />;
      case 'email': return <Mail {...iconProps} />;
      case 'meeting': return <Calendar {...iconProps} />;
      case 'deal': return <DollarSign {...iconProps} />;
      default: return <Activity {...iconProps} />;
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      scheduled: { variant: 'secondary', text: 'Scheduled' },
      sent: { variant: 'default', text: 'Sent' },
      completed: { variant: 'default', text: 'Completed' },
      won: { variant: 'default', text: 'Won' },
      lost: { variant: 'destructive', text: 'Lost' }
    };
    
    const config = configs[status] || { variant: 'secondary', text: status };
    return <Badge variant={config.variant}>{config.text}</Badge>;
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-orange-600 bg-orange-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">CRM Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Overview of your customer relationship management
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline">
            <Activity className="h-4 w-4 mr-2" />
            Sync Data
          </Button>
          <Button>
            <UserPlus className="h-4 w-4 mr-2" />
            Add Lead
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card className="col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Customers</p>
                <p className="text-3xl font-bold">{dashboardData.overview.totalCustomers.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +15.2% this month
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Leads</p>
                <p className="text-3xl font-bold">{dashboardData.overview.activeLeads}</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +23.1% this month
                </p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Target className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                <p className="text-3xl font-bold">${(dashboardData.overview.totalRevenue / 1000000).toFixed(1)}M</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +12.8% this month
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Conversion Rate</p>
              <p className="text-2xl font-bold">{dashboardData.overview.conversionRate}%</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Avg Deal Size</p>
              <p className="text-2xl font-bold">${(dashboardData.overview.avgDealSize / 1000).toFixed(0)}K</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Satisfaction</p>
              <div className="flex items-center justify-center mt-1">
                <Star className="h-4 w-4 text-yellow-500 mr-1" />
                <p className="text-2xl font-bold">{dashboardData.overview.customerSatisfaction}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="sales-funnel">Sales Funnel</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Performance</CardTitle>
                <CardDescription>Leads, customers, and revenue trends</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dashboardData.monthlyPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" orientation="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip 
                      formatter={(value, name) => [
                        name === 'revenue' ? `$${(value / 1000).toFixed(0)}K` : value,
                        name
                      ]}
                    />
                    <Line yAxisId="left" type="monotone" dataKey="leads" stroke="#8884d8" name="Leads" />
                    <Line yAxisId="left" type="monotone" dataKey="customers" stroke="#82ca9d" name="Customers" />
                    <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#ffc658" name="Revenue" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Customer Segments */}
            <Card>
              <CardHeader>
                <CardTitle>Customer Segments</CardTitle>
                <CardDescription>Revenue distribution by customer type</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={dashboardData.customerSegments}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="revenue"
                      label={({ name, percentage }) => `${name} ${percentage}%`}
                    >
                      {dashboardData.customerSegments.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`$${(value / 1000).toFixed(0)}K`, 'Revenue']} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Top Performers */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performers</CardTitle>
              <CardDescription>Best performing sales representatives</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.topPerformers.map((performer) => (
                  <div key={performer.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Avatar>
                        <AvatarFallback>
                          {performer.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{performer.name}</p>
                        <p className="text-sm text-muted-foreground">{performer.role}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-6">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Deals</p>
                        <p className="font-semibold">{performer.deals}</p>
                      </div>
                      
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Revenue</p>
                        <p className="font-semibold">${(performer.revenue / 1000).toFixed(0)}K</p>
                      </div>
                      
                      <div className="text-center min-w-24">
                        <p className="text-sm text-muted-foreground">vs Target</p>
                        <Progress 
                          value={(performer.revenue / performer.target) * 100} 
                          className="mt-1"
                          indicatorClassName="bg-green-500"
                        />
                      </div>
                      
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-500 mr-1" />
                        <span className="font-semibold">{performer.rating}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sales-funnel" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Sales Funnel Analysis</CardTitle>
              <CardDescription>Lead progression through sales stages</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.salesFunnel.map((stage, index) => (
                  <div key={stage.stage} className="flex items-center space-x-4">
                    <div className="w-24 text-sm font-medium">{stage.stage}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-muted-foreground">{stage.value} leads</span>
                        <span className="text-sm font-medium">{stage.percentage}%</span>
                      </div>
                      <Progress value={stage.percentage} className="h-3" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
              <CardDescription>Detailed performance analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={dashboardData.monthlyPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="satisfaction" fill="#8884d8" name="Customer Satisfaction" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activities" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activities */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activities</CardTitle>
                <CardDescription>Latest CRM activities and updates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData.recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-center space-x-4 p-3 border rounded-lg">
                      <div className="h-8 w-8 bg-muted rounded-full flex items-center justify-center">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{activity.activity}</p>
                        <p className="text-sm text-muted-foreground">{activity.customer}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{activity.timestamp}</span>
                          {getStatusBadge(activity.status)}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">${activity.value.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">{activity.assignee}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Tasks */}
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Tasks</CardTitle>
                <CardDescription>Tasks that need attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData.upcomingTasks.map((task) => (
                    <div key={task.id} className="flex items-center space-x-4 p-3 border rounded-lg">
                      <div className={`h-3 w-3 rounded-full ${getPriorityColor(task.priority)}`}></div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{task.task}</p>
                        <p className="text-sm text-muted-foreground">{task.customer}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{task.dueDate}</span>
                          <Badge variant="outline" className="text-xs">
                            {task.priority}
                          </Badge>
                        </div>
                      </div>
                      {task.value > 0 && (
                        <div className="text-right">
                          <p className="font-medium text-sm">${(task.value / 1000).toFixed(0)}K</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CRMDashboard;