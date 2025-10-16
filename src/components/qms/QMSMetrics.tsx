import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DateRange } from 'react-day-picker';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  TrendingUp,
  TrendingDown,
  Users,
  Shield,
  FileText,
  Calendar as CalendarLucide
} from 'lucide-react';
import { QMSService } from '@/services';

interface MetricData {
  totalRecords: number;
  openRecords: number;
  completedRecords: number;
  overdueRecords: number;
  inspectionPassRate: number;
  deviationCount: number;
  correctiveActionCount: number;
  recentActivity: number;
  openDeviations: number;
  openCAPAs: number;
  trainingCompletion: number;
  upcomingAudits: number;
  environmentalAlerts: number;
}

export const QMSMetrics = () => {
  const [metrics, setMetrics] = useState<MetricData>({
    totalRecords: 0,
    openRecords: 0,
    completedRecords: 0,
    overdueRecords: 0,
    inspectionPassRate: 0,
    deviationCount: 0,
    correctiveActionCount: 0,
    recentActivity: 0,
    openDeviations: 0,
    openCAPAs: 0,
    trainingCompletion: 0,
    upcomingAudits: 0,
    environmentalAlerts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [selectedFacility, setSelectedFacility] = useState<string>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  useEffect(() => {
    fetchMetrics();
  }, []);

  const qmsService = new QMSService();

  const fetchMetrics = async () => {
    try {
      // Fetch metrics from QMS API
      const metricsData = await qmsService.getQMSMetrics();

      // Use metrics from API or calculate from available data
      const totalRecords = metricsData.totalRecords || 0;
      const openRecords = metricsData.openRecords || 0;
      const completedRecords = metricsData.completedRecords || 0;
      const overdueRecords = metricsData.overdueRecords || 0;
      const openDeviations = metricsData.openDeviations || 0;
      const openCAPAs = metricsData.openCAPAs || 0;
      const trainingCompletion = metricsData.trainingCompletion || 0;
      const upcomingAudits = metricsData.upcomingAudits || 0;
      const environmentalAlerts = metricsData.environmentalAlerts || 0;
      const deviationCount = metricsData.deviationCount || 0;
      const correctiveActionCount = metricsData.correctiveActionCount || 0;
      const passedInspections = metricsData.passedInspections || 0;
      const inspectionPassRate = metricsData.inspectionPassRate || 95;

      // Use backend-provided recent activity count (already normalized in service)
      const recentActivity = metricsData.recentActivity || 0;

      setMetrics({
        totalRecords,
        openRecords,
        completedRecords,
        overdueRecords,
        inspectionPassRate,
        deviationCount,
        correctiveActionCount,
        recentActivity,
        openDeviations,
        openCAPAs,
        trainingCompletion,
        upcomingAudits,
        environmentalAlerts,
      });
    } catch (error) {
      console.error('Error fetching QMS metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  // Dashboard header widgets
  const headerWidgets = [
    {
      title: 'Open Deviations',
      value: metrics.openDeviations,
      description: 'Requires attention',
      icon: AlertTriangle,
      color: metrics.openDeviations > 0 ? 'text-red-500' : 'text-green-500',
    },
    {
      title: 'Open CAPAs',
      value: metrics.openCAPAs,
      description: 'Corrective actions pending',
      icon: FileText,
      color: metrics.openCAPAs > 0 ? 'text-orange-500' : 'text-green-500',
    },
    {
      title: 'Training Completion',
      value: `${metrics.trainingCompletion}%`,
      description: 'Staff training progress',
      icon: Users,
      color: metrics.trainingCompletion >= 80 ? 'text-green-500' : 'text-orange-500',
    },
    {
      title: 'Upcoming Audits',
      value: metrics.upcomingAudits,
      description: 'Next 30 days',
      icon: CalendarLucide,
      color: 'text-blue-500',
    },
    {
      title: 'Environmental Alerts',
      value: metrics.environmentalAlerts,
      description: 'Current alerts',
      icon: Shield,
      color: metrics.environmentalAlerts > 0 ? 'text-red-500' : 'text-green-500',
    },
  ];

  // Chart data
  const capaResolutionData = [
    { month: 'Jan', resolved: 12, opened: 8 },
    { month: 'Feb', resolved: 15, opened: 6 },
    { month: 'Mar', resolved: 18, opened: 9 },
    { month: 'Apr', resolved: 14, opened: 11 },
    { month: 'May', resolved: 22, opened: 7 },
    { month: 'Jun', resolved: 19, opened: 5 },
  ];

  const deviationsBySeverity = [
    { name: 'Low', value: 45, color: '#10b981' },
    { name: 'Medium', value: 30, color: '#f59e0b' },
    { name: 'High', value: 20, color: '#ef4444' },
    { name: 'Critical', value: 5, color: '#dc2626' },
  ];

  const trainingComplianceData = [
    { department: 'Production', completion: 95 },
    { department: 'Quality', completion: 100 },
    { department: 'Maintenance', completion: 87 },
    { department: 'Packaging', completion: 92 },
    { department: 'Environmental', completion: 98 },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Select value={selectedFacility} onValueChange={setSelectedFacility}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Select Facility" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Facilities</SelectItem>
            <SelectItem value="facility1">Facility 1</SelectItem>
            <SelectItem value="facility2">Facility 2</SelectItem>
            <SelectItem value="facility3">Facility 3</SelectItem>
          </SelectContent>
        </Select>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full sm:w-[280px] justify-start text-left font-normal",
                !dateRange?.from && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange?.from ? (
                dateRange.to ? (
                  <>
                    {format(dateRange.from, "LLL dd, y")} -{" "}
                    {format(dateRange.to, "LLL dd, y")}
                  </>
                ) : (
                  format(dateRange.from, "LLL dd, y")
                )
              ) : (
                <span>Select date range</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={dateRange?.from}
              selected={dateRange}
              onSelect={setDateRange}
              numberOfMonths={2}
              className="pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Header Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {headerWidgets.map((widget, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{widget.title}</CardTitle>
              <widget.icon className={`h-4 w-4 ${widget.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{widget.value}</div>
              <p className="text-xs text-muted-foreground">{widget.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CAPA Resolution Trends */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>CAPA Resolution Trends</CardTitle>
            <CardDescription>Monthly CAPA resolution vs opened</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={capaResolutionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="resolved" fill="hsl(var(--primary))" name="Resolved" />
                <Bar dataKey="opened" fill="hsl(var(--muted))" name="Opened" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Deviations by Severity */}
        <Card>
          <CardHeader>
            <CardTitle>Deviations by Severity</CardTitle>
            <CardDescription>Current deviation distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={deviationsBySeverity}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {deviationsBySeverity.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Training Compliance by Department */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Training Compliance by Department</CardTitle>
            <CardDescription>Current training completion rates</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={trainingComplianceData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} />
                <YAxis dataKey="department" type="category" width={100} />
                <Tooltip formatter={(value) => [`${value}%`, 'Completion Rate']} />
                <Bar dataKey="completion" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};