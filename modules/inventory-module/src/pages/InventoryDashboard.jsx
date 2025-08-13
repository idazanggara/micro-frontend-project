import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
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
  Package, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  ShoppingCart,
  Users,
  DollarSign,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Edit,
  MoreHorizontal
} from 'lucide-react';

const InventoryDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Register module with platform SDK if available
    if (window.ERPPlatformSDK) {
      window.ERPPlatformSDK.registerModule('inventory-module', {
        name: 'Inventory Management',
        version: '1.2.0',
        capabilities: ['inventory.read', 'inventory.write', 'reports.inventory']
      });
    }

    // Simulate data loading
    setTimeout(() => {
      setDashboardData(getMockDashboardData());
      setIsLoading(false);
    }, 1000);
  }, []);

  const getMockDashboardData = () => ({
    overview: {
      totalProducts: 1247,
      totalValue: 2456780,
      lowStockItems: 23,
      outOfStock: 5,
      topSellingProducts: 156,
      suppliersCount: 34
    },
    stockAlerts: [
      { id: 1, product: 'iPhone 15 Pro', currentStock: 12, minStock: 20, status: 'low' },
      { id: 2, product: 'Samsung Galaxy S24', currentStock: 0, minStock: 15, status: 'out' },
      { id: 3, product: 'MacBook Air M3', currentStock: 5, minStock: 10, status: 'low' },
      { id: 4, product: 'iPad Pro 12.9"', currentStock: 0, minStock: 8, status: 'out' },
      { id: 5, product: 'AirPods Pro', currentStock: 18, minStock: 25, status: 'low' }
    ],
    monthlyMovement: [
      { month: 'Jan', inbound: 450, outbound: 380, net: 70 },
      { month: 'Feb', inbound: 520, outbound: 420, net: 100 },
      { month: 'Mar', inbound: 380, outbound: 480, net: -100 },
      { month: 'Apr', inbound: 670, outbound: 550, net: 120 },
      { month: 'May', inbound: 580, outbound: 590, net: -10 },
      { month: 'Jun', inbound: 720, outbound: 650, net: 70 }
    ],
    categoryBreakdown: [
      { name: 'Electronics', value: 45, amount: 1108551 },
      { name: 'Accessories', value: 30, amount: 737034 },
      { name: 'Computers', value: 15, amount: 368517 },
      { name: 'Mobile Devices', value: 10, amount: 245678 }
    ],
    recentTransactions: [
      { id: 1, type: 'inbound', product: 'iPhone 15 Pro', quantity: 50, supplier: 'Apple Inc.', date: '2024-01-15', value: 75000 },
      { id: 2, type: 'outbound', product: 'Samsung Galaxy S24', quantity: 25, customer: 'TechStore Chain', date: '2024-01-15', value: 25000 },
      { id: 3, type: 'inbound', product: 'MacBook Air M3', quantity: 20, supplier: 'Apple Inc.', date: '2024-01-14', value: 24000 },
      { id: 4, type: 'outbound', product: 'AirPods Pro', quantity: 100, customer: 'Electronics Hub', date: '2024-01-14', value: 20000 },
      { id: 5, type: 'adjustment', product: 'iPad Pro 12.9"', quantity: -3, reason: 'Damaged', date: '2024-01-13', value: -3000 }
    ],
    topProducts: [
      { id: 1, name: 'iPhone 15 Pro', sales: 234, revenue: 351000, trend: 15.3 },
      { id: 2, name: 'Samsung Galaxy S24', sales: 189, revenue: 189000, trend: -5.2 },
      { id: 3, name: 'MacBook Air M3', sales: 156, revenue: 187200, trend: 8.7 },
      { id: 4, name: 'AirPods Pro', sales: 445, revenue: 89000, trend: 22.1 },
      { id: 5, name: 'iPad Pro 12.9"', sales: 134, revenue: 134000, trend: -2.4 }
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

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c'];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Inventory Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Overview of your inventory management system
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline">
            <Activity className="h-4 w-4 mr-2" />
            Sync Data
          </Button>
          <Button>
            <Package className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Products</p>
                <p className="text-3xl font-bold">{dashboardData.overview.totalProducts.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +12.3% from last month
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
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-3xl font-bold">${(dashboardData.overview.totalValue / 1000000).toFixed(1)}M</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +8.7% from last month
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Low Stock Alert</p>
                <p className="text-3xl font-bold text-orange-600">{dashboardData.overview.lowStockItems}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Items below minimum
                </p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Out of Stock</p>
                <p className="text-3xl font-bold text-red-600">{dashboardData.overview.outOfStock}</p>
                <p className="text-xs text-red-600 flex items-center mt-1">
                  <ArrowDownRight className="h-3 w-3 mr-1" />
                  Needs immediate attention
                </p>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
                <ShoppingCart className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="alerts">Stock Alerts</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Movement Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Inventory Movement</CardTitle>
                <CardDescription>Inbound vs Outbound trends</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dashboardData.monthlyMovement}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="inbound" fill="#8884d8" name="Inbound" />
                    <Bar dataKey="outbound" fill="#82ca9d" name="Outbound" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Category Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Inventory by Category</CardTitle>
                <CardDescription>Value distribution across categories</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={dashboardData.categoryBreakdown}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {dashboardData.categoryBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value, name, props) => [
                      `$${props.payload.amount.toLocaleString()}`,
                      name
                    ]} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Products</CardTitle>
              <CardDescription>Best selling products this month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.topProducts.map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="h-10 w-10 bg-muted rounded-lg flex items-center justify-center">
                        <Package className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {product.sales} units sold
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${product.revenue.toLocaleString()}</p>
                      <div className={`flex items-center text-sm ${
                        product.trend > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {product.trend > 0 ? (
                          <ArrowUpRight className="h-3 w-3 mr-1" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3 mr-1" />
                        )}
                        {Math.abs(product.trend)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Stock Alerts</CardTitle>
              <CardDescription>
                Items that need immediate attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.stockAlerts.map((alert) => (
                  <div key={alert.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className={`h-3 w-3 rounded-full ${
                        alert.status === 'out' ? 'bg-red-500' : 'bg-orange-500'
                      }`}></div>
                      <div>
                        <p className="font-medium">{alert.product}</p>
                        <p className="text-sm text-muted-foreground">
                          Current: {alert.currentStock} / Min: {alert.minStock}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={alert.status === 'out' ? 'destructive' : 'secondary'}>
                        {alert.status === 'out' ? 'Out of Stock' : 'Low Stock'}
                      </Badge>
                      <Button size="sm" variant="outline">
                        Reorder
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Inventory Analytics</CardTitle>
              <CardDescription>Detailed performance metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={dashboardData.monthlyMovement}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="net" 
                    stroke="#8884d8" 
                    strokeWidth={3}
                    name="Net Movement"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Latest inventory movements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.recentTransactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className={`h-3 w-3 rounded-full ${
                        transaction.type === 'inbound' ? 'bg-green-500' : 
                        transaction.type === 'outbound' ? 'bg-blue-500' : 'bg-orange-500'
                      }`}></div>
                      <div>
                        <p className="font-medium">{transaction.product}</p>
                        <p className="text-sm text-muted-foreground">
                          {transaction.type === 'inbound' ? `From: ${transaction.supplier}` :
                           transaction.type === 'outbound' ? `To: ${transaction.customer}` :
                           `Reason: ${transaction.reason}`
                          } • {transaction.date}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        {transaction.quantity > 0 ? '+' : ''}{transaction.quantity}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        ${Math.abs(transaction.value).toLocaleString()}
                      </p>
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

export default InventoryDashboard;