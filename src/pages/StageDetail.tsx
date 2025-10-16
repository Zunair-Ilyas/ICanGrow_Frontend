import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  ArrowLeft, 
  Plus, 
  Calendar, 
  Thermometer, 
  Droplets,
  FileText,
  TrendingUp,
  Edit,
  Play,
  CheckCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { stagesApi } from '@/services/stagesApi';
import { ERPService } from '@/services/erp.service';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { DailyLogForm } from '@/components/DailyLogForm';

interface BatchStage {
  id: string;
  batch_id: string;
  stage_id: string;
  status: string;
  started_at: string | null;
  completed_at: string | null;
  notes: string | null;
  stage_weight: number | null;
  created_at: string;
  updated_at: string;
  stages: {
    id: string;
    name: string;
    display_name: string;
    stage_order: number;
    default_duration_days: number | null;
  };
  batches: {
    id: string;
    name: string;
    strain: string;
    cycle_id: string;
    growth_cycles: {
      id: string;
      name: string;
    };
  };
}

interface DailyLog {
  id: string;
  batch_id: string;
  stage_id: string | null;
  date: string;
  temperature: number | null;
  humidity: number | null;
  co2_level: number | null;
  ph_level: number | null;
  plant_count: number | null;
  plant_variance: number | null;
  observations: string | null;
  actions_taken: string | null;
  logged_by: string;
  created_at: string;
  profiles: {
    full_name: string;
  } | null;
}

const StageDetail = () => {
  const { batchId, stageId } = useParams<{ batchId: string; stageId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [batchStage, setBatchStage] = useState<BatchStage | null>(null);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("logs");
  const [showLogForm, setShowLogForm] = useState(false);

  useEffect(() => {
    if (batchId && stageId) {
      fetchStageDetails();
      fetchStageLogs();
    }
  }, [batchId, stageId]);

  const fetchStageDetails = async () => {
    try {
      const response = await stagesApi.getBatchStages(batchId!);
      const batchStage = response.data.find(stage => stage.id === stageId);
      
      if (!batchStage) {
        throw new Error('Stage not found');
      }
      
      setBatchStage(batchStage);
    } catch (error) {
      console.error('Error fetching stage details:', error);
      toast({
        title: "Error",
        description: "Failed to fetch stage details. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStageLogs = async () => {
    try {
      const erpService = new ERPService();
      const response = await erpService.getDailyLogs({
        batch_id: batchId!,
        stage: stageId!,
        limit: 50
      });
      
      setDailyLogs(response.data || []);
    } catch (error) {
      console.error('Error fetching stage logs:', error);
    }
  };

  const handleStartStage = async () => {
    if (!batchStage) return;

    try {
      await stagesApi.activateBatchStage(stageId!);

      toast({
        title: "Stage Started",
        description: "Stage has been started successfully.",
      });

      fetchStageDetails();
    } catch (error) {
      console.error('Error starting stage:', error);
      toast({
        title: "Error",
        description: "Failed to start stage. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCompleteStage = async () => {
    if (!batchStage) return;

    try {
      await stagesApi.completeBatchStage(stageId!);

      toast({
        title: "Stage Completed",
        description: "Stage has been completed successfully.",
      });

      fetchStageDetails();
    } catch (error) {
      console.error('Error completing stage:', error);
      toast({
        title: "Error",
        description: "Failed to complete stage. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateAverages = () => {
    if (dailyLogs.length === 0) return { temperature: null, humidity: null };
    
    const validTemps = dailyLogs.filter(log => log.temperature !== null);
    const validHumidity = dailyLogs.filter(log => log.humidity !== null);
    
    const avgTemp = validTemps.length > 0 
      ? validTemps.reduce((sum, log) => sum + (log.temperature || 0), 0) / validTemps.length 
      : null;
    
    const avgHumidity = validHumidity.length > 0 
      ? validHumidity.reduce((sum, log) => sum + (log.humidity || 0), 0) / validHumidity.length 
      : null;
    
    return {
      temperature: avgTemp ? Math.round(avgTemp * 10) / 10 : null,
      humidity: avgHumidity ? Math.round(avgHumidity * 10) / 10 : null
    };
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-4">
          <p className="text-muted-foreground">Loading stage details...</p>
        </div>
      </div>
    );
  }

  if (!batchStage) {
    return (
      <div className="space-y-6">
        <div className="text-center py-4">
          <p className="text-muted-foreground">Stage not found</p>
          <Button variant="outline" onClick={() => navigate(`/batches/${batchId}`)} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Batch
          </Button>
        </div>
      </div>
    );
  }

  const averages = calculateAverages();

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink onClick={() => navigate('/growth-cycles')} className="cursor-pointer">
              Growth Cycles
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink onClick={() => navigate(`/cycles/${batchStage.batches.cycle_id}`)} className="cursor-pointer">
              {batchStage.batches.growth_cycles.name}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink onClick={() => navigate(`/batches/${batchId}`)} className="cursor-pointer">
              {batchStage.batches.name}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{batchStage.stages.display_name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={() => navigate(`/batches/${batchId}`)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Batch
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{batchStage.stages.display_name}</h1>
            <div className="flex items-center space-x-4 mt-2">
              <Badge className={getStatusBadgeColor(batchStage.status)}>
                {batchStage.status}
              </Badge>
              <span className="text-muted-foreground">
                Batch: {batchStage.batches.name}
              </span>
              <span className="text-muted-foreground">
                Strain: {batchStage.batches.strain}
              </span>
            </div>
          </div>
        </div>
        <div className="flex space-x-2">
          {batchStage.status === 'pending' && (
            <Button onClick={handleStartStage}>
              <Play className="mr-2 h-4 w-4" />
              Start Stage
            </Button>
          )}
          {batchStage.status === 'active' && (
            <Button variant="outline" onClick={handleCompleteStage}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Complete Stage
            </Button>
          )}
          {batchStage.status === 'active' && (
            <Button variant="outline">
              <Edit className="mr-2 h-4 w-4" />
              Edit Stage
            </Button>
          )}
          {batchStage.status === 'completed' && (
            <Badge className="bg-green-100 text-green-800 border-green-200 px-3 py-1">
              ✓ Stage Completed
            </Badge>
          )}
        </div>
      </div>

      {/* Stage Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Duration
            </CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {batchStage.stages.default_duration_days ? `${batchStage.stages.default_duration_days} days` : 'Variable'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Temperature
            </CardTitle>
            <Thermometer className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {averages.temperature ? `${averages.temperature}°C` : '-'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Humidity
            </CardTitle>
            <Droplets className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {averages.humidity ? `${averages.humidity}%` : '-'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Daily Logs
            </CardTitle>
            <FileText className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {dailyLogs.length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="logs">Daily Logs ({dailyLogs.length})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="qms">QMS Records</TabsTrigger>
        </TabsList>

        <TabsContent value="logs" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Daily Logs</h3>
              <p className="text-muted-foreground">
                {batchStage.status === 'completed' 
                  ? 'Historical environmental readings and observations (read-only)'
                  : 'Environmental readings and observations for this stage'
                }
              </p>
            </div>
            {batchStage.status === 'active' && (
              <Button onClick={() => setShowLogForm(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Log Entry
              </Button>
            )}
          </div>
          
          {showLogForm && batchStage.status === 'active' && (
            <Card>
              <CardHeader>
                <CardTitle>Add Daily Log</CardTitle>
                <CardDescription>
                  Record environmental conditions and observations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DailyLogForm
                  batchId={batchId!}
                  stageId={stageId!}
                  onSuccess={() => {
                    setShowLogForm(false);
                    fetchStageLogs();
                    toast({
                      title: "Log Added",
                      description: "Daily log has been added successfully.",
                    });
                  }}
                  onCancel={() => setShowLogForm(false)}
                />
              </CardContent>
            </Card>
          )}
          
          {dailyLogs.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No daily logs yet</h3>
                <p className="text-muted-foreground mb-4">
                  {batchStage.status === 'completed' 
                    ? 'No logs were recorded for this stage.'
                    : 'Start tracking daily observations and environmental data for this stage.'
                  }
                </p>
                {batchStage.status === 'active' && (
                  <Button onClick={() => setShowLogForm(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add First Log
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Temperature</TableHead>
                      <TableHead>Humidity</TableHead>
                      <TableHead>CO₂ Level</TableHead>
                      <TableHead>pH Level</TableHead>
                      <TableHead>Plant Count</TableHead>
                      <TableHead>Logged By</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dailyLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="font-medium">
                          {new Date(log.date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {log.temperature ? `${log.temperature}°C` : '-'}
                        </TableCell>
                        <TableCell>
                          {log.humidity ? `${log.humidity}%` : '-'}
                        </TableCell>
                        <TableCell>
                          {log.co2_level ? `${log.co2_level} ppm` : '-'}
                        </TableCell>
                        <TableCell>
                          {log.ph_level ? log.ph_level : '-'}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span>{log.plant_count ? log.plant_count.toLocaleString() : '-'}</span>
                            {log.plant_variance !== null && log.plant_variance !== 0 && (
                              <Badge variant={log.plant_variance > 0 ? 'default' : 'destructive'} className="text-xs">
                                {log.plant_variance > 0 ? '+' : ''}{log.plant_variance}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{log.profiles?.full_name || 'Unknown'}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Environmental Trends
              </CardTitle>
              <CardDescription>
                Temperature and humidity trends over time
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center py-8">
              <TrendingUp className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Environmental charts coming soon</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="qms" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quality Management Records</CardTitle>
              <CardDescription>
                Quality checks and compliance records for this stage
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center py-8">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No QMS records yet</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StageDetail;