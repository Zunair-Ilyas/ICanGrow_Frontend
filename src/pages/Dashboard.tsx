import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Sprout,
  Package,
  AlertTriangle,
  TrendingUp,
  Users,
  ShoppingCart,
  BarChart3,
  Plus,
  Activity,
  Shield,
  Clock,
  Target,
  Zap,
  DollarSign,
  Calendar,
  CheckCircle2,
  Thermometer,
  Droplets,
  Wind,
  FlaskConical,
  Building2,
  TrendingDown,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { QMSMetrics } from '@/components/qms/QMSMetrics';
import EnvironmentalOverview from '@/components/environmental/EnvironmentalOverview';
import { ClientStats } from '@/components/clients/ClientStats';
import ValidationStats from '@/components/validation/ValidationStats';
import { COAStats } from '@/components/coa/COAStats';
import { DashboardService } from '@/services/dashboard.service';
import { useToast } from '@/hooks/use-toast';

interface DashboardData {
  totalBatches: number;
  activeBatches: number;
  completedBatches: number;
  totalClients: number;
  activeClients: number;
  openDeviations: number;
  environmentalAlerts: number;
  monthlyYield: number;
  yieldTrend: number;
  trainingCompletion: number;
  complianceScore: number;
  upcomingAudits: number;
  revenueThisMonth: number;
  revenueTrend: number;
}

const Dashboard = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    totalBatches: 0,
    activeBatches: 0,
    completedBatches: 0,
    totalClients: 0,
    activeClients: 0,
    openDeviations: 0,
    environmentalAlerts: 0,
    monthlyYield: 245,
    yieldTrend: 15,
    trainingCompletion: 85,
    complianceScore: 94,
    upcomingAudits: 3,
    revenueThisMonth: 125000,
    revenueTrend: 12
  });
  const [loading, setLoading] = useState(true);
  const [systemHealth, setSystemHealth] = useState<any[]>([]);
  const [yieldTrendData, setYieldTrendData] = useState<any[]>([]);
  const [batchPerformanceData, setBatchPerformanceData] = useState<any[]>([]);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [complianceData, setComplianceData] = useState<any[]>([]);

  const dashboardService = new DashboardService();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      console.log('🔄 Starting dashboard data fetch...');
      
      // Fetch all dashboard data in parallel
      const [
        dashboardData,
        systemHealth,
        yieldTrend,
        batchPerformance,
        revenue,
        compliance
      ] = await Promise.all([
        dashboardService.getDashboardData(),
        dashboardService.getSystemHealth(),
        dashboardService.getYieldTrendData(),
        dashboardService.getBatchPerformanceData(),
        dashboardService.getRevenueData(),
        dashboardService.getComplianceData()
      ]);

      console.log('✅ Dashboard data fetched successfully:', {
        dashboardData,
        systemHealth: systemHealth.length,
        yieldTrend: yieldTrend.length,
        batchPerformance: batchPerformance.length,
        revenue: revenue.length,
        compliance: compliance.length
      });

      setDashboardData(dashboardData);
      setSystemHealth(systemHealth);
      setYieldTrendData(yieldTrend);
      setBatchPerformanceData(batchPerformance);
      setRevenueData(revenue);
      setComplianceData(compliance);

    } catch (error) {
      console.error('❌ Error fetching dashboard data:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      
      toast({
        title: "Error",
        description: `Failed to fetch dashboard data: ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };


  // Enhanced KPI cards
  const kpiCards = [
    {
      title: 'Active Batches',
      value: dashboardData.activeBatches.toString(),
      change: `+${Math.floor(Math.random() * 5) + 1} this week`,
      icon: Package,
      color: 'hsl(var(--primary))',
      trend: 'up'
    },
    {
      title: 'Monthly Yield',
      value: `${dashboardData.monthlyYield}kg`,
      change: `+${dashboardData.yieldTrend}% vs last month`,
      icon: TrendingUp,
      color: 'hsl(142 76% 36%)',
      trend: 'up'
    },
    {
      title: 'Open Deviations',
      value: dashboardData.openDeviations.toString(),
      change: `${dashboardData.openDeviations > 0 ? 'Needs attention' : 'All clear'}`,
      icon: AlertTriangle,
      color: dashboardData.openDeviations > 0 ? 'hsl(38 92% 50%)' : 'hsl(142 76% 36%)',
      trend: dashboardData.openDeviations > 0 ? 'down' : 'stable'
    },
    {
      title: 'Compliance Score',
      value: `${dashboardData.complianceScore}%`,
      change: 'Excellent standing',
      icon: Shield,
      color: 'hsl(221 83% 53%)',
      trend: 'up'
    },
    {
      title: 'Active Clients',
      value: dashboardData.activeClients.toString(),
      change: `${dashboardData.totalClients} total clients`,
      icon: Users,
      color: 'hsl(262 83% 58%)',
      trend: 'up'
    },
    {
      title: 'Revenue (Month)',
      value: `$${(dashboardData.revenueThisMonth / 1000).toFixed(0)}k`,
      change: `+${dashboardData.revenueTrend}% growth`,
      icon: DollarSign,
      color: 'hsl(142 76% 36%)',
      trend: 'up'
    },
    {
      title: 'Training Complete',
      value: `${dashboardData.trainingCompletion}%`,
      change: 'Staff certification',
      icon: CheckCircle2,
      color: 'hsl(142 76% 36%)',
      trend: 'up'
    },
    {
      title: 'Upcoming Audits',
      value: dashboardData.upcomingAudits.toString(),
      change: 'Next 30 days',
      icon: Calendar,
      color: 'hsl(221 83% 53%)',
      trend: 'stable'
    }
  ];


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimal': return 'hsl(142 76% 36%)';
      case 'good': return 'hsl(221 83% 53%)';
      case 'warning': return 'hsl(38 92% 50%)';
      case 'critical': return 'hsl(0 84% 60%)';
      default: return 'hsl(var(--muted-foreground))';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-muted rounded w-full"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-foreground">
              Welcome back, {profile?.full_name || 'User'}
            </h1>
            <Badge variant="secondary" className="capitalize">
              {profile?.role?.replace('_', ' ')} Role
            </Badge>
          </div>
          <p className="text-muted-foreground">
            Your cultivation facility overview with real-time insights and analytics
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span>System Operational</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>Last updated: {new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
        <Card className="p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">{dashboardData.complianceScore}%</div>
            <div className="text-xs text-muted-foreground">Overall Score</div>
            <Progress value={dashboardData.complianceScore} className="mt-2 h-2" />
          </div>
        </Card>
      </div>

      {/* Enhanced KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi, index) => (
          <Card key={index} className="hover:shadow-lg transition-all duration-200 cursor-pointer border-l-4" 
                style={{ borderLeftColor: kpi.color }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {kpi.title}
              </CardTitle>
              <div className="p-2 rounded-lg bg-primary/10">
                <kpi.icon className="h-4 w-4" style={{ color: kpi.color }} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-2xl font-bold text-foreground">{kpi.value}</div>
                  <p className="text-xs text-muted-foreground">{kpi.change}</p>
                </div>
                {kpi.trend === 'up' && <TrendingUp className="h-4 w-4 text-green-500" />}
                {kpi.trend === 'down' && <TrendingDown className="h-4 w-4 text-red-500" />}
                {kpi.trend === 'stable' && <Activity className="h-4 w-4 text-blue-500" />}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* System Health Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            System Health & Status
          </CardTitle>
          <CardDescription>Real-time facility monitoring</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {systemHealth.map((system, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getStatusColor(system.status) }}></div>
                  <span className="text-sm font-medium">{system.name}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold">{system.value}%</div>
                  <div className="text-xs text-muted-foreground capitalize">{system.status}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Comprehensive Analytics Dashboard */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="cultivation">Cultivation</TabsTrigger>
          <TabsTrigger value="quality">Quality</TabsTrigger>
          <TabsTrigger value="environmental">Environmental</TabsTrigger>
          <TabsTrigger value="business">Business</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Yield Trends */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Yield Performance Trends
                </CardTitle>
                <CardDescription>Monthly yield vs targets (kg)</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={yieldTrendData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="yield" stroke="hsl(142 76% 36%)" strokeWidth={3} />
                    <Line type="monotone" dataKey="target" stroke="hsl(var(--muted-foreground))" strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Revenue Analytics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Revenue & Cost Analysis
                </CardTitle>
                <CardDescription>Monthly financial performance</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, '']} />
                    <Area type="monotone" dataKey="revenue" stackId="1" stroke="hsl(142 76% 36%)" fill="hsl(142 76% 36%)" fillOpacity={0.6} />
                    <Area type="monotone" dataKey="costs" stackId="2" stroke="hsl(0 84% 60%)" fill="hsl(0 84% 60%)" fillOpacity={0.6} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Batch Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Batch Success Rates by Stage
                </CardTitle>
                <CardDescription>Current cultivation performance</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={batchPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="stage" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip formatter={(value) => [`${value}%`, 'Success Rate']} />
                    <Bar dataKey="success" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Compliance Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Compliance Scores by Category
                </CardTitle>
                <CardDescription>Current compliance standings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {complianceData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{item.category}</span>
                      <div className="flex items-center gap-3 flex-1 max-w-[200px]">
                        <Progress value={item.score} className="flex-1" />
                        <span className="text-sm font-bold min-w-[40px]">{item.score}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="cultivation">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Batch Management</CardTitle>
                <CardDescription>Active cultivation operations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Sprout className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium">Total Batches</div>
                        <div className="text-sm text-muted-foreground">{dashboardData.totalBatches} in system</div>
                      </div>
                    </div>
                    <div className="text-2xl font-bold">{dashboardData.totalBatches}</div>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-lg bg-green-50 dark:bg-green-950/20">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                        <Activity className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <div className="font-medium">Active Batches</div>
                        <div className="text-sm text-muted-foreground">Currently growing</div>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-green-600">{dashboardData.activeBatches}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Growth Stages Distribution</CardTitle>
                <CardDescription>Current batch distribution across stages</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Cloning', value: 2, color: 'hsl(142 76% 36%)' },
                        { name: 'Vegetative', value: 4, color: 'hsl(221 83% 53%)' },
                        { name: 'Flowering', value: 3, color: 'hsl(262 83% 58%)' },
                        { name: 'Harvest', value: 2, color: 'hsl(38 92% 50%)' },
                        { name: 'Packaging', value: 1, color: 'hsl(0 84% 60%)' }
                      ]}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {[
                        { name: 'Cloning', value: 2, color: 'hsl(142 76% 36%)' },
                        { name: 'Vegetative', value: 4, color: 'hsl(221 83% 53%)' },
                        { name: 'Flowering', value: 3, color: 'hsl(262 83% 58%)' },
                        { name: 'Harvest', value: 2, color: 'hsl(38 92% 50%)' },
                        { name: 'Packaging', value: 1, color: 'hsl(0 84% 60%)' }
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="quality">
          <QMSMetrics />
        </TabsContent>

        <TabsContent value="environmental">
          <EnvironmentalOverview />
        </TabsContent>

        <TabsContent value="business">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ClientStats />
            <COAStats />
          </div>
        </TabsContent>

        <TabsContent value="compliance">
          <ValidationStats />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Dashboard;