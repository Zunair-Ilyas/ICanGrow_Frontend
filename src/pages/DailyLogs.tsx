import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Plus, Search, Thermometer, Droplets, Wind, Eye, Calendar, BarChart3, TrendingUp } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { ERPService } from '@/services/erp.service';
import { useToast } from '@/hooks/use-toast';
import { DailyLogInsights } from '@/components/DailyLogInsights';

interface DailyLog {
  id: string;
  batch_id: string;
  date: string;
  temperature: number | null;
  humidity: number | null;
  co2_level: number | null;
  ph_level: number | null;
  plant_count: number | null;
  observations: string | null;
  actions_taken: string | null;
  issues_raised: string | null;
  logged_by: string;
  created_at: string;
  stage: string;
  activity_types: string[];
}

interface Batch {
  id: string;
  name: string;
  strain: string;
  current_stage: string;
}

const DailyLogs = () => {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [logData, setLogData] = useState({
    batch_id: '',
    date: new Date().toISOString().split('T')[0],
    temperature: '',
    humidity: '',
    co2_level: '',
    ph_level: '',
    plant_count: '',
    observations: '',
    actions_taken: '',
    issues_raised: '',
    activity_types: [] as string[],
  });

  const { profile, user } = useAuth();
  const { toast } = useToast();

  const activityOptions = [
    'Watering',
    'Feeding',
    'Pruning',
    'Training',
    'Pest Control',
    'Disease Treatment',
    'Environmental Adjustment',
    'Inspection',
    'Harvesting',
    'Maintenance'
  ];

  useEffect(() => {
    fetchLogs();
    fetchBatches();
  }, []);

  const fetchLogs = async () => {
    try {
      const erpService = new ERPService();
      const response = await erpService.getDailyLogs({ limit: 50 });
      setLogs(response.data || []);
    } catch (error) {
      console.error('Error fetching daily logs:', error);
      toast({
        title: "Error",
        description: "Failed to fetch daily logs. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchBatches = async () => {
    try {
      const erpService = new ERPService();
      const response = await erpService.getBatches({ status: 'active' });
      setBatches(response.data as any[] || []);
    } catch (error) {
      console.error('Error fetching batches:', error);
    }
  };

  const handleCreateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const batch = batches.find(b => b.id === logData.batch_id);
      const erpService = new ERPService();
      
      await erpService.createDailyLog({
        batch_id: logData.batch_id,
        log_date: logData.date,
        stage: (batch?.current_stage as any) || 'cloning',
        environmental_data: {
          temperature: logData.temperature ? parseFloat(logData.temperature) : null,
          humidity: logData.humidity ? parseFloat(logData.humidity) : null,
          co2_level: logData.co2_level ? parseFloat(logData.co2_level) : null,
          ph_level: logData.ph_level ? parseFloat(logData.ph_level) : null,
          plant_count: logData.plant_count ? parseInt(logData.plant_count) : null,
        },
        notes: logData.observations || null,
        activity_types: logData.activity_types,
      });

      toast({
        title: "Daily Log Created",
        description: "Daily log has been recorded successfully.",
      });

      setIsDialogOpen(false);
      setLogData({
        batch_id: '',
        date: new Date().toISOString().split('T')[0],
        temperature: '',
        humidity: '',
        co2_level: '',
        ph_level: '',
        plant_count: '',
        observations: '',
        actions_taken: '',
        issues_raised: '',
        activity_types: [],
      });
      fetchLogs();
    } catch (error) {
      console.error('Error creating daily log:', error);
      toast({
        title: "Error",
        description: "Failed to create daily log. Please try again.",
        variant: "destructive",
      });
    }
  };

  const toggleActivity = (activity: string) => {
    setLogData(prev => ({
      ...prev,
      activity_types: prev.activity_types.includes(activity)
        ? prev.activity_types.filter(a => a !== activity)
        : [...prev.activity_types, activity]
    }));
  };

  const getStageBadgeColor = (stage: string) => {
    switch (stage) {
      case 'cloning': return 'bg-yellow-100 text-yellow-800';
      case 'vegetative': return 'bg-green-100 text-green-800';
      case 'flowering': return 'bg-purple-100 text-purple-800';
      case 'harvest': return 'bg-orange-100 text-orange-800';
      case 'curing': return 'bg-blue-100 text-blue-800';
      case 'packaging': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredLogs = logs.filter(log => {
    const batch = batches.find(b => b.id === log.batch_id);
    return (
      batch?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      batch?.strain.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.observations?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  // Calculate summary stats
  const todayLogs = logs.filter(l => l.date === new Date().toISOString().split('T')[0]).length;
  const tempLogs = logs.filter(l => l.temperature && l.date >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const avgTemp = tempLogs.length > 0 ? (tempLogs.reduce((sum, l) => sum + (l.temperature || 0), 0) / tempLogs.length).toFixed(1) : 'N/A';
  const humidityLogs = logs.filter(l => l.humidity && l.date >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const avgHumidity = humidityLogs.length > 0 ? (humidityLogs.reduce((sum, l) => sum + (l.humidity || 0), 0) / humidityLogs.length).toFixed(1) : 'N/A';
  const activeIssues = logs.filter(l => l.issues_raised && l.issues_raised.trim()).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Daily Logs</h1>
          <p className="text-muted-foreground">
            Monitor daily cultivation activities and environmental conditions with real-time insights
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Daily Log
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Daily Log</DialogTitle>
              <DialogDescription>
                Record daily activities and environmental conditions for a batch.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateLog} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="batch">Batch</Label>
                  <Select value={logData.batch_id} onValueChange={(value) => setLogData({ ...logData, batch_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select batch" />
                    </SelectTrigger>
                    <SelectContent>
                      {batches.map((batch) => (
                        <SelectItem key={batch.id} value={batch.id}>
                          {batch.name} - {batch.strain}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={logData.date}
                    onChange={(e) => setLogData({ ...logData, date: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Environmental Conditions */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Environmental Conditions</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="temperature" className="text-sm">Temperature (°C)</Label>
                    <Input
                      id="temperature"
                      type="number"
                      step="0.1"
                      placeholder="e.g., 24.5"
                      value={logData.temperature}
                      onChange={(e) => setLogData({ ...logData, temperature: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="humidity" className="text-sm">Humidity (%)</Label>
                    <Input
                      id="humidity"
                      type="number"
                      step="0.1"
                      placeholder="e.g., 65.0"
                      value={logData.humidity}
                      onChange={(e) => setLogData({ ...logData, humidity: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="co2_level" className="text-sm">CO2 Level (ppm)</Label>
                    <Input
                      id="co2_level"
                      type="number"
                      placeholder="e.g., 1000"
                      value={logData.co2_level}
                      onChange={(e) => setLogData({ ...logData, co2_level: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ph_level" className="text-sm">pH Level</Label>
                    <Input
                      id="ph_level"
                      type="number"
                      step="0.1"
                      placeholder="e.g., 6.2"
                      value={logData.ph_level}
                      onChange={(e) => setLogData({ ...logData, ph_level: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="plant_count">Plant Count</Label>
                <Input
                  id="plant_count"
                  type="number"
                  placeholder="Current plant count"
                  value={logData.plant_count}
                  onChange={(e) => setLogData({ ...logData, plant_count: e.target.value })}
                />
              </div>

              {/* Activity Types */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Activities Performed</Label>
                <div className="grid grid-cols-3 gap-2">
                  {activityOptions.map((activity) => (
                    <Button
                      key={activity}
                      type="button"
                      variant={logData.activity_types.includes(activity) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleActivity(activity)}
                      className="text-xs"
                    >
                      {activity}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="observations">Observations</Label>
                <Textarea
                  id="observations"
                  placeholder="General observations about plant health, growth, etc."
                  value={logData.observations}
                  onChange={(e) => setLogData({ ...logData, observations: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="actions_taken">Actions Taken</Label>
                <Textarea
                  id="actions_taken"
                  placeholder="Specific actions performed during this log entry"
                  value={logData.actions_taken}
                  onChange={(e) => setLogData({ ...logData, actions_taken: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="issues_raised">Issues/Concerns</Label>
                <Textarea
                  id="issues_raised"
                  placeholder="Any issues or concerns that need attention"
                  value={logData.issues_raised}
                  onChange={(e) => setLogData({ ...logData, issues_raised: e.target.value })}
                  rows={2}
                />
              </div>

              <Button type="submit" className="w-full">
                <Calendar className="mr-2 h-4 w-4" />
                Create Daily Log
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Enhanced Daily Logs with Insights */}
      <Tabs defaultValue="logs" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="logs">Daily Logs</TabsTrigger>
          <TabsTrigger value="insights">Analytics & Insights</TabsTrigger>
          <TabsTrigger value="compliance">Compliance Status</TabsTrigger>
        </TabsList>

        <TabsContent value="logs" className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Today's Logs</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{todayLogs}</div>
                <p className="text-xs text-muted-foreground">Entries recorded today</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Temperature</CardTitle>
                <Thermometer className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{avgTemp}°C</div>
                <p className="text-xs text-muted-foreground">Last 7 days</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Humidity</CardTitle>
                <Droplets className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{avgHumidity}%</div>
                <p className="text-xs text-muted-foreground">Last 7 days</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Issues</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeIssues}</div>
                <p className="text-xs text-muted-foreground">Require attention</p>
              </CardContent>
            </Card>
          </div>

          {/* Daily Logs Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Daily Activity Logs</CardTitle>
                  <CardDescription>
                    Recent cultivation activities and environmental monitoring
                  </CardDescription>
                </div>
                <div className="relative w-64">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search logs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-4">
                  <p className="text-muted-foreground">Loading daily logs...</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Batch</TableHead>
                      <TableHead>Stage</TableHead>
                      <TableHead>Temperature</TableHead>
                      <TableHead>Humidity</TableHead>
                      <TableHead>Activities</TableHead>
                      <TableHead>Issues</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.map((log) => {
                      const batch = batches.find(b => b.id === log.batch_id);
                      return (
                        <TableRow key={log.id}>
                          <TableCell className="font-medium">
                            {new Date(log.date).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{batch?.name || 'Unknown'}</p>
                              <p className="text-sm text-muted-foreground">{batch?.strain}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStageBadgeColor(log.stage)}>
                              {log.stage}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {log.temperature ? `${log.temperature}°C` : 'N/A'}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {log.humidity ? `${log.humidity}%` : 'N/A'}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {log.activity_types?.slice(0, 2).map((activity) => (
                                <Badge key={activity} variant="outline" className="text-xs">
                                  {activity}
                                </Badge>
                              ))}
                              {log.activity_types && log.activity_types.length > 2 && (
                                <Badge variant="outline" className="text-xs">
                                  +{log.activity_types.length - 2}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {log.issues_raised && log.issues_raised.trim() ? (
                              <Badge variant="outline" className="bg-orange-50 text-orange-700">
                                Issues
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground">None</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <DailyLogInsights />
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Compliance Monitoring Dashboard
              </CardTitle>
              <CardDescription>
                Real-time compliance tracking powered by daily log data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 space-y-4">
                <TrendingUp className="h-12 w-12 text-blue-500 mx-auto" />
                <div>
                  <h3 className="text-lg font-semibold">Enhanced Compliance Features</h3>
                  <p className="text-muted-foreground max-w-2xl mx-auto">
                    Daily logs now automatically feed into compliance tracking, QMS integration, 
                    and regulatory reporting. Missing logs trigger automatic deviations, and 
                    environmental data powers yield predictions.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  <div className="text-center p-4 border rounded-lg">
                    <h4 className="font-medium">Automatic Deviation Creation</h4>
                    <p className="text-sm text-muted-foreground">Missing logs create compliance alerts</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <h4 className="font-medium">Plant Count Sync</h4>
                    <p className="text-sm text-muted-foreground">Updates batch records automatically</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <h4 className="font-medium">Yield Predictions</h4>
                    <p className="text-sm text-muted-foreground">Environmental data powers analytics</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DailyLogs;