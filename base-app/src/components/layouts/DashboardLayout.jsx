import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  UserCheck, 
  Settings, 
  Menu, 
  X,
  LogOut,
  Users2,
  ShoppingCart,
  Building,
  User,
  DollarSign,
  Clock,
  Award
} from 'lucide-react';
import { moduleConfigManager } from '@/core/module-config';
import { platformSDK } from '../../shared/sdk/index.js';

// Icon mapping for dynamic icons
const iconMap = {
  LayoutDashboard,
  Package,
  Users,
  UserCheck,
  Users2,
  Settings,
  ShoppingCart,
  Building,
  User,
  DollarSign,
  Clock,
  Award
};

const staticNavigation = [
  { name: 'Dashboard', href: '/', icon: 'LayoutDashboard', isStatic: true },
  { name: 'Add New Module', href: '/admin/add-module', icon: 'Settings', isStatic: true, description: 'Register new modules dynamically' },
  { name: 'Manage Modules', href: '/admin/modules', icon: 'Settings', isStatic: true, description: 'View and manage existing modules' },
];

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [navigation, setNavigation] = useState([]);
  const location = useLocation();
  const currentUser = platformSDK.auth.getCurrentUser();

  useEffect(() => {
    const loadNavigation = () => {
      try {
        console.log('Loading navigation...');
        // Get menu structure from module config
        const menuStructure = moduleConfigManager.getMenuStructure();
        console.log('Menu structure:', menuStructure);
        
        // Build navigation array
        let navItems = [...staticNavigation];
        
        // Add dynamic navigation from modules
        for (const [groupName, groupItems] of Object.entries(menuStructure)) {
          // Add group items
          for (const item of groupItems) {
            const IconComponent = iconMap[item.icon] || Package; // Default icon
            
            navItems.push({
              name: item.name,
              href: item.path,
              icon: IconComponent,
              description: item.description,
              moduleId: item.moduleId,
              moduleName: item.moduleName,
              group: groupName,
              isDynamic: true
            });
          }
        }
        
        // Sort navigation - Dashboard first, then by name
        navItems.sort((a, b) => {
          if (a.isStatic) return -1;
          if (b.isStatic) return 1;
          return a.name.localeCompare(b.name);
        });
        
        setNavigation(navItems);
        console.log('Navigation updated:', navItems);
        
        platformSDK.logger.info('Navigation loaded', { 
          itemCount: navItems.length,
          groups: Object.keys(menuStructure)
        });
      } catch (error) {
        platformSDK.logger.error('Failed to load navigation', error);
        // Fallback to static navigation
        setNavigation(staticNavigation);
      }
    };

    loadNavigation();

    // Listen for module config changes
    const unsubscribe1 = platformSDK.events.on('module-config:updated', (data) => {
      console.log('Event: module-config:updated', data);
      loadNavigation();
    });
    const unsubscribe2 = platformSDK.events.on('module-config:registered', (data) => {
      console.log('Event: module-config:registered', data);
      loadNavigation();
    });
    const unsubscribe3 = platformSDK.events.on('module-config:unregistered', (data) => {
      console.log('Event: module-config:unregistered', data);
      loadNavigation();
    });
    const unsubscribe4 = platformSDK.events.on('navigation:refresh', (data) => {
      console.log('Event: navigation:refresh', data);
      loadNavigation();
    });

    return () => {
      unsubscribe1();
      unsubscribe2();
      unsubscribe3();
      unsubscribe4();
    };
  }, []);

  const handleLogout = () => {
    platformSDK.auth.logout();
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 flex z-40 md:hidden ${sidebarOpen ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
              className="text-gray-300 hover:text-white"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
          <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
            <div className="flex-shrink-0 flex items-center px-4">
              <h1 className="text-xl font-bold text-gray-900">ERP Platform</h1>
            </div>
            <nav className="mt-5 px-2 space-y-1">
              {navigation.map((item) => {
                const Icon = typeof item.icon === 'string' ? iconMap[item.icon] || Package : item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <div key={`${item.moduleId || 'static'}-${item.href}`}>
                    <Link
                      to={item.href}
                      className={`group flex items-center px-2 py-2 text-base font-medium rounded-md ${
                        isActive
                          ? 'bg-gray-100 text-gray-900'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <Icon className="mr-4 h-6 w-6" />
                      <span className="flex-1">{item.name}</span>
                      {item.isDynamic && (
                        <Badge variant="secondary" className="text-xs">
                          {item.group}
                        </Badge>
                      )}
                    </Link>
                    {item.description && (
                      <p className="text-xs text-gray-500 px-2 mt-1 ml-10">
                        {item.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
        <div className="flex-1 flex flex-col min-h-0 border-r border-gray-200 bg-white">
          <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
            <div className="flex items-center flex-shrink-0 px-4">
              <h1 className="text-xl font-bold text-gray-900">ERP Platform</h1>
            </div>
            <nav className="mt-5 flex-1 px-2 space-y-1">
              {navigation.map((item) => {
                const Icon = typeof item.icon === 'string' ? iconMap[item.icon] || Package : item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <div key={`${item.moduleId || 'static'}-${item.href}-desktop`}>
                    <Link
                      to={item.href}
                      className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                        isActive
                          ? 'bg-gray-100 text-gray-900'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <Icon className="mr-3 h-6 w-6" />
                      <span className="flex-1">{item.name}</span>
                      {item.isDynamic && (
                        <Badge variant="secondary" className="text-xs">
                          {item.group}
                        </Badge>
                      )}
                    </Link>
                    {item.description && (
                      <p className="text-xs text-gray-500 px-2 mt-1 ml-9">
                        {item.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
          
          {/* User section */}
          <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
            <div className="flex items-center">
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-700">{currentUser?.email || 'User'}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="mt-1 p-0 h-auto text-xs text-gray-500 hover:text-gray-700"
                >
                  <LogOut className="mr-1 h-3 w-3" />
                  Sign out
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="md:pl-64 flex flex-col flex-1">
        <div className="sticky top-0 z-10 md:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-gray-100">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-gray-500 hover:text-gray-900"
          >
            <Menu className="h-6 w-6" />
          </Button>
        </div>
        
        <main className="flex-1">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;