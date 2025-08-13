import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { 
  Package, 
  Search, 
  Filter, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  MoreHorizontal,
  Download,
  Upload
} from 'lucide-react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  createColumnHelper,
  flexRender,
} from '@tanstack/react-table';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAddDialog, setShowAddDialog] = useState(false);

  useEffect(() => {
    // Simulate data loading
    setTimeout(() => {
      setProducts(getMockProducts());
      setIsLoading(false);
    }, 1000);
  }, []);

  const getMockProducts = () => [
    {
      id: 'PRD-001',
      name: 'iPhone 15 Pro',
      sku: 'APL-IP15P-256',
      category: 'Electronics',
      brand: 'Apple',
      price: 1499,
      cost: 1200,
      stock: 125,
      minStock: 20,
      maxStock: 200,
      status: 'active',
      supplier: 'Apple Inc.',
      location: 'Warehouse A-1',
      lastUpdated: '2024-01-15',
      sales30d: 45,
      revenue30d: 67455,
      image: null,
      description: 'Latest iPhone with A17 Pro chip',
      weight: 0.187,
      dimensions: '6.1" × 2.9" × 0.3"',
      warranty: '1 year'
    },
    {
      id: 'PRD-002',
      name: 'Samsung Galaxy S24',
      sku: 'SMG-GS24-128',
      category: 'Electronics',
      brand: 'Samsung',
      price: 999,
      cost: 750,
      stock: 89,
      minStock: 15,
      maxStock: 150,
      status: 'active',
      supplier: 'Samsung Electronics',
      location: 'Warehouse A-2',
      lastUpdated: '2024-01-14',
      sales30d: 32,
      revenue30d: 31968,
      image: null,
      description: 'Premium Android smartphone',
      weight: 0.168,
      dimensions: '6.2" × 2.8" × 0.3"',
      warranty: '2 years'
    },
    {
      id: 'PRD-003',
      name: 'MacBook Air M3',
      sku: 'APL-MBA-M3-512',
      category: 'Computers',
      brand: 'Apple',
      price: 1599,
      cost: 1280,
      stock: 34,
      minStock: 10,
      maxStock: 80,
      status: 'active',
      supplier: 'Apple Inc.',
      location: 'Warehouse B-1',
      lastUpdated: '2024-01-13',
      sales30d: 18,
      revenue30d: 28782,
      image: null,
      description: 'Ultra-thin laptop with M3 chip',
      weight: 1.24,
      dimensions: '13.6" × 9.35" × 0.44"',
      warranty: '1 year'
    },
    {
      id: 'PRD-004',
      name: 'AirPods Pro (2nd gen)',
      sku: 'APL-APP-2G',
      category: 'Accessories',
      brand: 'Apple',
      price: 249,
      cost: 180,
      stock: 0,
      minStock: 25,
      maxStock: 100,
      status: 'out_of_stock',
      supplier: 'Apple Inc.',
      location: 'Warehouse C-1',
      lastUpdated: '2024-01-12',
      sales30d: 67,
      revenue30d: 16683,
      image: null,
      description: 'Wireless earbuds with ANC',
      weight: 0.056,
      dimensions: '2.18" × 0.86" × 0.85"',
      warranty: '1 year'
    },
    {
      id: 'PRD-005',
      name: 'Dell XPS 13',
      sku: 'DLL-XPS13-I7',
      category: 'Computers',
      brand: 'Dell',
      price: 1299,
      cost: 980,
      stock: 15,
      minStock: 20,
      maxStock: 60,
      status: 'low_stock',
      supplier: 'Dell Technologies',
      location: 'Warehouse B-2',
      lastUpdated: '2024-01-11',
      sales30d: 12,
      revenue30d: 15588,
      image: null,
      description: 'Premium ultrabook laptop',
      weight: 1.27,
      dimensions: '13.4" × 9.06" × 0.58"',
      warranty: '3 years'
    },
    {
      id: 'PRD-006',
      name: 'Sony WH-1000XM5',
      sku: 'SNY-WH1000XM5',
      category: 'Accessories',
      brand: 'Sony',
      price: 399,
      cost: 280,
      stock: 78,
      minStock: 15,
      maxStock: 120,
      status: 'active',
      supplier: 'Sony Corporation',
      location: 'Warehouse C-2',
      lastUpdated: '2024-01-10',
      sales30d: 28,
      revenue30d: 11172,
      image: null,
      description: 'Premium noise-canceling headphones',
      weight: 0.25,
      dimensions: '7.3" × 2.6" × 10.7"',
      warranty: '2 years'
    }
  ];

  const getStatusBadge = (product) => {
    if (product.stock === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    } else if (product.stock <= product.minStock) {
      return <Badge variant="secondary">Low Stock</Badge>;
    } else if (product.status === 'inactive') {
      return <Badge variant="outline">Inactive</Badge>;
    }
    return <Badge variant="default">In Stock</Badge>;
  };

  const getStockLevel = (product) => {
    const percentage = (product.stock / product.maxStock) * 100;
    return Math.min(percentage, 100);
  };

  const columnHelper = createColumnHelper();

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: 'Product',
        cell: ({ row }) => {
          const product = row.original;
          return (
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={product.image} alt={product.name} />
                <AvatarFallback>
                  <Package className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">{product.name}</div>
                <div className="text-sm text-muted-foreground">
                  SKU: {product.sku}
                </div>
              </div>
            </div>
          );
        },
      }),
      columnHelper.accessor('category', {
        header: 'Category',
        cell: ({ getValue }) => (
          <Badge variant="outline">{getValue()}</Badge>
        ),
      }),
      columnHelper.accessor('price', {
        header: 'Price',
        cell: ({ getValue }) => `$${getValue().toLocaleString()}`,
      }),
      columnHelper.accessor('stock', {
        header: 'Stock',
        cell: ({ row }) => {
          const product = row.original;
          const percentage = getStockLevel(product);
          return (
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{product.stock}</span>
                <span className="text-xs text-muted-foreground">
                  /{product.maxStock}
                </span>
              </div>
              <Progress 
                value={percentage} 
                className="h-2"
                indicatorClassName={
                  percentage < 20 ? 'bg-red-500' : 
                  percentage < 50 ? 'bg-orange-500' : 'bg-green-500'
                }
              />
            </div>
          );
        },
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: ({ row }) => getStatusBadge(row.original),
      }),
      columnHelper.accessor('sales30d', {
        header: '30d Sales',
        cell: ({ row }) => {
          const product = row.original;
          return (
            <div>
              <div className="font-medium">{product.sales30d} units</div>
              <div className="text-sm text-muted-foreground">
                ${product.revenue30d.toLocaleString()}
              </div>
            </div>
          );
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const product = row.original;
          return (
            <div className="flex items-center space-x-2">
              <Button 
                size="sm" 
                variant="ghost"
                onClick={() => setSelectedProduct(product)}
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="ghost">
                <Edit className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="ghost">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          );
        },
      }),
    ],
    []
  );

  const filteredData = useMemo(() => {
    let filtered = products;

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(product => product.category === categoryFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(product => {
        switch (statusFilter) {
          case 'in_stock':
            return product.stock > product.minStock;
          case 'low_stock':
            return product.stock <= product.minStock && product.stock > 0;
          case 'out_of_stock':
            return product.stock === 0;
          case 'inactive':
            return product.status === 'inactive';
          default:
            return true;
        }
      });
    }

    return filtered;
  }, [products, categoryFilter, statusFilter]);

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: {
      globalFilter,
    },
    onGlobalFilterChange: setGlobalFilter,
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  const categories = [...new Set(products.map(p => p.category))];

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-48 mb-4"></div>
          <div className="space-y-4">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="h-16 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Products</h1>
          <p className="text-muted-foreground mt-1">
            Manage your product catalog and inventory
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Product</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4 py-4">
                <div>
                  <Label htmlFor="productName">Product Name</Label>
                  <Input id="productName" placeholder="Enter product name" />
                </div>
                <div>
                  <Label htmlFor="productSku">SKU</Label>
                  <Input id="productSku" placeholder="Product SKU" />
                </div>
                <div>
                  <Label htmlFor="productCategory">Category</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="electronics">Electronics</SelectItem>
                      <SelectItem value="computers">Computers</SelectItem>
                      <SelectItem value="accessories">Accessories</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="productBrand">Brand</Label>
                  <Input id="productBrand" placeholder="Brand name" />
                </div>
                <div>
                  <Label htmlFor="productPrice">Price</Label>
                  <Input id="productPrice" type="number" placeholder="0.00" />
                </div>
                <div>
                  <Label htmlFor="productCost">Cost</Label>
                  <Input id="productCost" type="number" placeholder="0.00" />
                </div>
                <div>
                  <Label htmlFor="initialStock">Initial Stock</Label>
                  <Input id="initialStock" type="number" placeholder="0" />
                </div>
                <div>
                  <Label htmlFor="minStock">Minimum Stock</Label>
                  <Input id="minStock" type="number" placeholder="0" />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setShowAddDialog(false)}>
                  Add Product
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={globalFilter ?? ''}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="in_stock">In Stock</SelectItem>
                <SelectItem value="low_stock">Low Stock</SelectItem>
                <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    No products found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
        
        <div className="text-sm text-muted-foreground">
          Page {table.getState().pagination.pageIndex + 1} of{' '}
          {table.getPageCount()} ({table.getFilteredRowModel().rows.length} total)
        </div>
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>{selectedProduct.name}</DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="overview" className="mt-4">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="inventory">Inventory</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm text-muted-foreground">SKU</Label>
                      <p className="font-medium">{selectedProduct.sku}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Category</Label>
                      <p className="font-medium">{selectedProduct.category}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Brand</Label>
                      <p className="font-medium">{selectedProduct.brand}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Supplier</Label>
                      <p className="font-medium">{selectedProduct.supplier}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm text-muted-foreground">Price</Label>
                      <p className="font-medium text-2xl">${selectedProduct.price}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Cost</Label>
                      <p className="font-medium">${selectedProduct.cost}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Margin</Label>
                      <p className="font-medium text-green-600">
                        {(((selectedProduct.price - selectedProduct.cost) / selectedProduct.price) * 100).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm text-muted-foreground">Description</Label>
                  <p className="mt-1">{selectedProduct.description}</p>
                </div>
              </TabsContent>
              
              <TabsContent value="inventory" className="space-y-4">
                <div className="grid grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{selectedProduct.stock}</p>
                    <p className="text-sm text-muted-foreground">Current Stock</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{selectedProduct.minStock}</p>
                    <p className="text-sm text-muted-foreground">Minimum Stock</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{selectedProduct.maxStock}</p>
                    <p className="text-sm text-muted-foreground">Maximum Stock</p>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm text-muted-foreground">Stock Level</Label>
                  <Progress 
                    value={getStockLevel(selectedProduct)} 
                    className="mt-2"
                    indicatorClassName={
                      getStockLevel(selectedProduct) < 20 ? 'bg-red-500' : 
                      getStockLevel(selectedProduct) < 50 ? 'bg-orange-500' : 'bg-green-500'
                    }
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div>
                    <Label className="text-sm text-muted-foreground">Location</Label>
                    <p className="font-medium">{selectedProduct.location}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Last Updated</Label>
                    <p className="font-medium">{selectedProduct.lastUpdated}</p>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="analytics" className="space-y-4">
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{selectedProduct.sales30d}</p>
                    <p className="text-sm text-muted-foreground">Units Sold (30d)</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">${selectedProduct.revenue30d.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Revenue (30d)</p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default ProductsPage;