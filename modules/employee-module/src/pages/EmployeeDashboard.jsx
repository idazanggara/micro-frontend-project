import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  UserPlus,
  Clock,
  Award,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

// Mock data untuk dashboard
const employeeStats = {
  totalEmployees: 234,
  activeEmployees: 221,
  onLeave: 13,
  newHires: 8,
  departments: [
    { name: 'Engineering', count: 89, growth: '+12%' },
    { name: 'Sales', count: 45, growth: '+5%' },
    { name: 'Marketing', count: 32, growth: '+8%' },
    { name: 'HR', count: 23, growth: '+2%' },
    { name: 'Finance', count: 28, growth: '+3%' },
    { name: 'Operations', count: 17, growth: '+15%' }
  ],
  recentActivities: [
    { id: 1, type: 'hire', employee: 'Sarah Johnson', department: 'Engineering', date: '2024-01-15' },
    { id: 2, type: 'promotion', employee: 'Mike Chen', department: 'Sales', date: '2024-01-14' },
    { id: 3, type: 'leave', employee: 'Anna Davis', department: 'Marketing', date: '2024-01-13' },
    { id: 4, type: 'return', employee: 'David Wilson', department: 'Operations', date: '2024-01-12' }
  ],
  upcomingEvents: [
    { id: 1, title: 'Team Building Event', date: '2024-01-25', department: 'All' },
    { id: 2, title: 'Performance Reviews', date: '2024-01-30', department: 'Engineering' },
    { id: 3, title: 'Salary Review', date: '2024-02-01', department: 'All' }
  ]
};

const EmployeeDashboard = () => {
  const [stats] = useState(employeeStats);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const getActivityIcon = (type) => {
    switch (type) {
      case 'hire': return <UserPlus className="h-4 w-4 text-green-500" />;
      case 'promotion': return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'leave': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'return': return <CheckCircle className="h-4 w-4 text-green-500" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'hire': return 'bg-green-100 text-green-800';
      case 'promotion': return 'bg-blue-100 text-blue-800';
      case 'leave': return 'bg-yellow-100 text-yellow-800';
      case 'return': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Employee Management</h1>
          <p className="text-muted-foreground">
            Comprehensive employee data and analytics dashboard
          </p>
        </div>
        <Button>
          <UserPlus className="h-4 w-4 mr-2" />
          Add Employee
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Employees</p>
                <p className="text-3xl font-bold text-foreground">{stats.totalEmployees}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  +{stats.newHires} new this month
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Employees</p>
                <p className="text-3xl font-bold text-foreground">{stats.activeEmployees}</p>
                <p className="text-xs text-green-600 mt-1">94.4% active rate</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">On Leave</p>
                <p className="text-3xl font-bold text-foreground">{stats.onLeave}</p>
                <p className="text-xs text-yellow-600 mt-1">5.6% on leave</p>
              </div>
              <Calendar className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">New Hires</p>
                <p className="text-3xl font-bold text-foreground">{stats.newHires}</p>
                <p className="text-xs text-blue-600 mt-1">This month</p>
              </div>
              <UserPlus className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Department Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Department Overview</CardTitle>
            <CardDescription>Employee distribution across departments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.departments.map((dept) => (
                <div key={dept.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-8 bg-blue-500 rounded-full"></div>
                    <div>
                      <p className="font-medium">{dept.name}</p>
                      <p className="text-sm text-muted-foreground">{dept.count} employees</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-green-600">
                    {dept.growth}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
            <CardDescription>Latest employee activities and updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {activity.employee}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.department} • {activity.date}
                    </p>
                  </div>
                  <Badge className={getActivityColor(activity.type)}>
                    {activity.type}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Events */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Events</CardTitle>
          <CardDescription>Important dates and events for employee management</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stats.upcomingEvents.map((event) => (
              <div key={event.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline">{event.department}</Badge>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </div>
                <h3 className="font-medium mb-1">{event.title}</h3>
                <p className="text-sm text-muted-foreground">{event.date}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common employee management tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex flex-col space-y-2">
              <UserPlus className="h-5 w-5" />
              <span className="text-sm">Add Employee</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col space-y-2">
              <Calendar className="h-5 w-5" />
              <span className="text-sm">Schedule Review</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col space-y-2">
              <DollarSign className="h-5 w-5" />
              <span className="text-sm">Process Payroll</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col space-y-2">
              <Award className="h-5 w-5" />
              <span className="text-sm">Performance</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmployeeDashboard;