import React from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { Bell, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { useLocation } from 'react-router-dom';

interface MainLayoutProps {
  children: React.ReactNode;
}

const pathToTitle: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/growth-cycles': 'Growth Cycles',
  '/batches': 'Batches',
  '/daily-logs': 'Daily Logs',
  '/environmental': 'Environmental Monitoring',
  '/deviations': 'Deviations',
  '/sops': 'Standard Operating Procedures',
  '/audits': 'Audits',
  '/coa-records': 'Certificate of Analysis',
  '/clients': 'Clients',
  '/dispatch': 'Dispatch Records',
  '/inventory': 'Inventory Management',
  '/suppliers': 'Suppliers',
  '/purchase-orders': 'Purchase Orders',
  '/analytics': 'Analytics & Reports',
  '/users': 'User Management',
  '/settings': 'Settings',
};

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const location = useLocation();
  const currentPath = location.pathname;
  const currentTitle = pathToTitle[currentPath] || 'Page';

  const generateBreadcrumbs = () => {
    const pathSegments = currentPath.split('/').filter(segment => segment);
    const breadcrumbs = [];

    breadcrumbs.push(
      <BreadcrumbItem key="dashboard">
        <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
      </BreadcrumbItem>
    );

    if (currentPath !== '/dashboard') {
      breadcrumbs.push(<BreadcrumbSeparator key="sep" />);
      breadcrumbs.push(
        <BreadcrumbItem key="current">
          <BreadcrumbPage>{currentTitle}</BreadcrumbPage>
        </BreadcrumbItem>
      );
    }

    return breadcrumbs;
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-14 items-center gap-4 px-4">
              <SidebarTrigger className="-ml-1" />
              
              <div className="flex-1">
                <Breadcrumb>
                  <BreadcrumbList>
                    {generateBreadcrumbs()}
                  </BreadcrumbList>
                </Breadcrumb>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative max-w-sm">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search..."
                    className="pl-8 pr-4 h-9 w-[200px] bg-muted/50"
                  />
                </div>
                
                <Button variant="ghost" size="sm" className="relative">
                  <Bell className="h-4 w-4" />
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                    3
                  </span>
                </Button>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-auto">
            <div className="p-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};