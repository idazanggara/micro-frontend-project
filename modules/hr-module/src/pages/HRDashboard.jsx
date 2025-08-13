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
  AreaChart,
  Area
} from 'recharts';
import { 
  Users, 
  UserCheck, 
  Calendar, 
  DollarSign, 
  Award,
  Clock,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  CheckCircle,
  XCircle,
  AlertCircle,
  Coffee,
  Briefcase,
  GraduationCap,
  Heart
} from 'lucide-react';

const HRDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Register module with platform SDK if available
    if (window.ERPPlatformSDK) {
      window.ERPPlatformSDK.registerModule('hr-module', {
        name: 'Human Resources',
        version: '1.0.5',
        capabilities: ['hr.read', 'hr.write', 'employees.manage', 'payroll.manage']
      });
    }

    // Simulate data loading
    setTimeout(() => {
      setDashboardData(getMockHRData());
      setIsLoading(false);
    }, 1000);
  }, []);

  const getMockHRData = () => ({
    overview: {
      totalEmployees: 247,
      activeEmployees: 241,
      newHires: 8,
      departures: 3,
      attendanceRate: 94.2,
      avgSalary: 75420,
      openPositions: 12,
      satisfactionScore: 4.3
    },
    departmentBreakdown: [
      { name: 'Engineering', count: 89, budget: 890000, satisfaction: 4.5 },
      { name: 'Sales', count: 45, budget: 450000, satisfaction: 4.2 },
      { name: 'Marketing', count: 32, budget: 320000, satisfaction: 4.4 },
      { name: 'HR', count: 18, budget: 180000, satisfaction: 4.6 },
      { name: 'Finance', count: 25, budget: 250000, satisfaction: 4.1 },
      { name: 'Operations', count: 38, budget: 380000, satisfaction: 4.3 }
    ],
    monthlyTrends: [
      { month: 'Jan', hires: 5, departures: 2, satisfaction: 4.1, attendance: 92 },
      { month: 'Feb', hires: 8, departures: 1, satisfaction: 4.2, attendance: 94 },
      { month: 'Mar', hires: 6, departures: 4, satisfaction: 4.0, attendance: 91 },
      { month: 'Apr', hires: 12, departures: 2, satisfaction: 4.3, attendance: 95 },
      { month: 'May', hires: 9, departures: 3, satisfaction: 4.4, attendance: 96 },
      { month: 'Jun', hires: 8, departures: 3, satisfaction: 4.3, attendance: 94 }
    ],
    leaveRequests: [
      { id: 1, employee: 'John Smith', type: 'Vacation', duration: '5 days', status: 'pending', startDate: '2024-02-15' },
      { id: 2, employee: 'Sarah Johnson', type: 'Sick Leave', duration: '2 days', status: 'approved', startDate: '2024-02-10' },
      { id: 3, employee: 'Mike Wilson', type: 'Personal', duration: '1 day', status: 'approved', startDate: '2024-02-12' },
      { id: 4, employee: 'Emily Davis', type: 'Vacation', duration: '7 days', status: 'pending', startDate: '2024-02-20' },
      { id: 5, employee: 'Tom Brown', type: 'Sick Leave', duration: '3 days', status: 'rejected', startDate: '2024-02-08' }
    ],
    upcomingEvents: [
      {
        id: 1,
        title: 'Team Building Workshop',
        date: '2024-02-20',
        time: '9:00 AM',
        department: 'All',
        attendees: 247
      },
      {
        id: 2,
        title: 'Performance Review Cycle',
        date: '2024-02-25',
        time: '10:00 AM',
        department: 'All',
        attendees: 241
      },
      {
        id: 3,
        title: 'New Employee Orientation',
        date: '2024-02-22',
        time: '2:00 PM',
        department: 'HR',
        attendees: 8
      },
      {
        id: 4,
        title: 'Engineering All-Hands',
        date: '2024-02-18',
        time: '3:00 PM',
        department: 'Engineering',
        attendees: 89
      }
    ],
    topPerformers: [
      {
        id: 1,
        name: 'Alice Johnson',
        department: 'Engineering',
        score: 95,
        goals: 12,
        completed: 11,
        trend: 'up'
      },
      {
        id: 2,
        name: 'Bob Wilson',
        department: 'Sales',
        score: 92,
        goals: 10,
        completed: 9,
        trend: 'up'
      },
      {
        id: 3,
        name: 'Carol Davis',
        department: 'Marketing',
        score: 89,
        goals: 8,
        completed: 7,
        trend: 'stable'
      },
      {
        id: 4,
        name: 'David Brown',
        department: 'Engineering',
        score: 87,
        goals: 11,
        completed: 9,
        trend: 'down'
      }
    ],
    recentActivities: [
      {
        id: 1,
        type: 'hire',
        message: 'New employee Alice Chen joined Engineering',
        timestamp: '2 hours ago',
        department: 'Engineering'
      },
      {
        id: 2,
        type: 'leave',
        message: 'John Smith submitted vacation request',
        timestamp: '4 hours ago',
        department: 'Sales'
      },
      {
        id: 3,
        type: 'performance',
        message: 'Q1 performance reviews completed',
        timestamp: '6 hours ago',
        department: 'All'
      },
      {
        id: 4,
        type: 'training',
        message: 'Leadership training session completed',
        timestamp: '1 day ago',
        department: 'Management'
      },
      {
        id: 5,
        type: 'departure',
        message: 'Mark Thompson last working day',
        timestamp: '2 days ago',
        department: 'Operations'
      }
    ],
    ageDistribution: [
      { range: '20-25', count: 28 },
      { range: '26-30', count: 67 },
      { range: '31-35', count: 89 },
      { range: '36-40', count: 45 },
      { range: '41-45', count: 12 },
      { range: '46+', count: 6 }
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

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#d084d0'];

  const getLeaveStatusBadge = (status) => {
    const configs = {
      pending: { variant: 'secondary', text: 'Pending' },
      approved: { variant: 'default', text: 'Approved' },
      rejected: { variant: 'destructive', text: 'Rejected' }
    };
    
    const config = configs[status] || { variant: 'secondary', text: status };
    return <Badge variant={config.variant}>{config.text}</Badge>;
  };

  const getActivityIcon = (type) => {
    const iconProps = { className: "h-4 w-4" };
    switch (type) {
      case 'hire': return <UserCheck {...iconProps} />;
      case 'leave': return <Coffee {...iconProps} />;
      case 'performance': return <Award {...iconProps} />;
      case 'training': return <GraduationCap {...iconProps} />;
      case 'departure': return <XCircle {...iconProps} />;
      default: return <Activity {...iconProps} />;
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">HR Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Overview of human resources management
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline">
            <Activity className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
          <Button>
            <Users className="h-4 w-4 mr-2" />
            Add Employee
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Employees</p>
                <p className="text-3xl font-bold">{dashboardData.overview.totalEmployees}</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  {dashboardData.overview.newHires} new this month
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Attendance Rate</p>
                <p className="text-3xl font-bold">{dashboardData.overview.attendanceRate}%</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +2.3% from last month
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Average Salary</p>
                <p className="text-3xl font-bold">${(dashboardData.overview.avgSalary / 1000).toFixed(0)}K</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +4.2% annually
                </p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Satisfaction</p>
                <div className="flex items-center">
                  <p className="text-3xl font-bold mr-2">{dashboardData.overview.satisfactionScore}</p>
                  <Heart className="h-5 w-5 text-pink-500" />
                </div>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +0.3 from last survey
                </p>
              </div>
              <div className="h-12 w-12 bg-pink-100 rounded-lg flex items-center justify-center">
                <Award className="h-6 w-6 text-pink-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Trends */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly HR Trends</CardTitle>
                <CardDescription>Hiring, departures, and satisfaction trends</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dashboardData.monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" orientation="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Line yAxisId="left" type="monotone" dataKey="hires" stroke="#8884d8" name="Hires" />
                    <Line yAxisId="left" type="monotone" dataKey="departures" stroke="#ff7c7c" name="Departures" />
                    <Line yAxisId="right" type="monotone" dataKey="attendance" stroke="#82ca9d" name="Attendance %" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Age Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Age Distribution</CardTitle>
                <CardDescription>Employee age demographics</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dashboardData.ageDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="range" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8884d8" name="Employees" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Leave Requests & Upcoming Events */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Leave Requests</CardTitle>
                <CardDescription>Latest leave requests and their status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData.leaveRequests.map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{request.employee}</p>
                        <p className="text-sm text-muted-foreground">
                          {request.type} • {request.duration} • {request.startDate}
                        </p>
                      </div>
                      {getLeaveStatusBadge(request.status)}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Upcoming Events</CardTitle>
                <CardDescription>Scheduled HR activities and events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData.upcomingEvents.map((event) => (
                    <div key={event.id} className="flex items-center space-x-4 p-3 border rounded-lg">
                      <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <Calendar className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{event.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {event.date} • {event.time} • {event.department}
                        </p>
                      </div>
                      <Badge variant="outline">
                        {event.attendees} attendees
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="departments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Department Overview</CardTitle>
              <CardDescription>Employee count, budget, and satisfaction by department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dashboardData.departmentBreakdown.map((dept, index) => (
                  <Card key={dept.name}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold">{dept.name}</h3>
                        <div className="h-8 w-8 rounded-full flex items-center justify-center" 
                             style={{ backgroundColor: COLORS[index % COLORS.length] + '20', 
                                      color: COLORS[index % COLORS.length] }}>
                          <Briefcase className="h-4 w-4" />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Employees</span>
                          <span className="font-medium">{dept.count}</span>
                        </div>
                        
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Budget</span>
                          <span className="font-medium">${(dept.budget / 1000).toFixed(0)}K</span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Satisfaction</span>
                          <div className="flex items-center">
                            <span className="font-medium mr-1">{dept.satisfaction}</span>
                            <Heart className="h-3 w-3 text-pink-500" />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Performers</CardTitle>
              <CardDescription>Employees with highest performance scores</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.topPerformers.map((performer) => (
                  <div key={performer.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <Avatar>
                      <AvatarFallback>
                        {performer.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <p className="font-medium">{performer.name}</p>
                        {performer.trend === 'up' && <TrendingUp className="h-4 w-4 text-green-500" />}
                        {performer.trend === 'down' && <TrendingDown className="h-4 w-4 text-red-500" />}
                      </div>
                      <p className="text-sm text-muted-foreground">{performer.department}</p>
                    </div>
                    
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Score</p>
                      <p className="text-2xl font-bold">{performer.score}</p>
                    </div>
                    
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Goals</p>
                      <p className="font-medium">{performer.completed}/{performer.goals}</p>
                      <Progress 
                        value={(performer.completed / performer.goals) * 100} 
                        className="w-16 mt-1"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activities" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent HR Activities</CardTitle>
              <CardDescription>Latest activities and updates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-center space-x-4 p-3 border rounded-lg">
                    <div className="h-8 w-8 bg-muted rounded-full flex items-center justify-center">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{activity.message}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{activity.timestamp}</span>
                        <Badge variant="outline" className="text-xs">
                          {activity.department}
                        </Badge>
                      </div>
                    </div>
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

export default HRDashboard;