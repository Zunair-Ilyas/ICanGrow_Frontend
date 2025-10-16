import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Plus, Settings, Edit, Clock, Package, Leaf, ArrowLeft, ShieldAlert } from 'lucide-react';
import { stagesApi } from '@/services/stagesApi';
import { ERPService } from '@/services/erp.service';
import { useToast } from '@/hooks/use-toast';

interface Stage {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  stage_order: number;
  default_duration_days: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface BatchStageData {
  stage_name: string;
  stage_order: number;
  batch_count: number;
  batch_names: string[];
}

const StageManagement = () => {
  const navigate = useNavigate();
  const [stages, setStages] = useState<Stage[]>([]);
  const [batchStageData, setBatchStageData] = useState<BatchStageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingStage, setEditingStage] = useState<Stage | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [stageData, setStageData] = useState({
    name: '',
    display_name: '',
    description: '',
    default_duration_days: 7,
  });

  const { toast } = useToast();

  useEffect(() => {
    fetchStages();
  }, []);

  useEffect(() => {
    if (stages.length > 0) {
      fetchBatchStageData();
    }
  }, [stages]);

  const fetchStages = async () => {
    try {
      const response = await stagesApi.getStages({ is_active: true });
      setStages(response.data || []);
    } catch (error) {
      console.error('Error fetching stages:', error);
      toast({
        title: "Error",
        description: "Failed to fetch stages. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchBatchStageData = async () => {
    try {
      // Query batches grouped by current stage
      const erpService = new ERPService();
      const batchesResponse = await erpService.getBatches({ status: 'active' });
      const batches = batchesResponse.data;
      
      // Process data to group by stage
      const stageGroups: { [key: string]: string[] } = {};
      
      batches?.forEach(batch => {
        const stageName = batch.current_stage;
        if (!stageGroups[stageName]) {
          stageGroups[stageName] = [];
        }
        stageGroups[stageName].push(batch.name);
      });
      
      // Map stages to batch stage data
      const processedData: BatchStageData[] = stages.map(stage => ({
        stage_name: stage.name,
        stage_order: stage.stage_order,
        batch_count: stageGroups[stage.name]?.length || 0,
        batch_names: stageGroups[stage.name] || []
      }));
      
      setBatchStageData(processedData);
    } catch (error) {
      console.error('Error fetching batch stage data:', error);
      // Set empty data to prevent crashes
      setBatchStageData([]);
    }
  };

  const handleCreateStage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const maxOrder = Math.max(...stages.map(s => s.stage_order), 0);
      
      await stagesApi.createStage({
        name: stageData.name.toLowerCase().replace(/\s+/g, '_'),
        display_name: stageData.display_name,
        description: stageData.description || null,
        default_duration_days: stageData.default_duration_days,
        stage_order: maxOrder + 1,
        is_active: true,
      });

      toast({
        title: "Stage Created",
        description: `Stage "${stageData.display_name}" has been created successfully.`,
      });

      setCreateDialogOpen(false);
      setStageData({
        name: '',
        display_name: '',
        description: '',
        default_duration_days: 7,
      });
      fetchStages();
      fetchBatchStageData();
    } catch (error) {
      console.error('Error creating stage:', error);
      toast({
        title: "Error",
        description: "Failed to create stage. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEditStage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingStage) return;

    try {
      await stagesApi.updateStage(editingStage.id, {
        display_name: stageData.display_name,
        description: stageData.description || null,
        default_duration_days: stageData.default_duration_days,
      });

      toast({
        title: "Stage Updated",
        description: `Stage "${stageData.display_name}" has been updated successfully.`,
      });

      setEditDialogOpen(false);
      setEditingStage(null);
      fetchStages();
    } catch (error) {
      console.error('Error updating stage:', error);
      toast({
        title: "Error",
        description: "Failed to update stage. Please try again.",
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (stage: Stage) => {
    setEditingStage(stage);
    setStageData({
      name: stage.name,
      display_name: stage.display_name,
      description: stage.description || '',
      default_duration_days: stage.default_duration_days,
    });
    setEditDialogOpen(true);
  };

  const getStageIcon = (stageName: string) => {
    switch (stageName) {
      case 'cloning': return <Package className="h-4 w-4" />;
      case 'vegetative': return <Leaf className="h-4 w-4" />;
      case 'flowering': return <Leaf className="h-4 w-4 text-purple-500" />;
      case 'harvest': return <Package className="h-4 w-4 text-orange-500" />;
      case 'drying': return <Clock className="h-4 w-4" />;
      case 'packaging': return <Package className="h-4 w-4 text-blue-500" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  const getBatchCountForStage = (stageName: string) => {
    const stageData = batchStageData.find(s => s.stage_name === stageName);
    return stageData?.batch_count || 0;
  };

  const getBatchesForStage = (stageName: string) => {
    const stageData = batchStageData.find(s => s.stage_name === stageName);
    return stageData?.batch_names || [];
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink onClick={() => navigate('/batches')} className="cursor-pointer">
              Batches
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Stage Management</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Global Stage Configuration</h1>
          <p className="text-muted-foreground">Admin-only: Configure the global cultivation stages used across all batches.</p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/batches')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Batches
          </Button>
          
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                New Global Stage
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create New Global Stage</DialogTitle>
                <DialogDescription>
                  Add a new cultivation stage to the global cultivation process. This stage will be available for all new growth cycles.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateStage} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="display_name">Display Name</Label>
                  <Input
                    id="display_name"
                    placeholder="e.g., Pre-Flowering"
                    value={stageData.display_name}
                    onChange={(e) => setStageData({ ...stageData, display_name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">System Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., pre_flowering"
                    value={stageData.name}
                    onChange={(e) => setStageData({ ...stageData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe this growth stage..."
                    value={stageData.description}
                    onChange={(e) => setStageData({ ...stageData, description: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Default Duration (Days)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="1"
                    value={stageData.default_duration_days}
                    onChange={(e) => setStageData({ ...stageData, default_duration_days: parseInt(e.target.value) || 1 })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  Create Stage
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Warning Alert */}
      <Alert>
        <ShieldAlert className="h-4 w-4" />
        <AlertDescription>
          <strong>Admin Only:</strong> This page is for configuring global cultivation stages. 
          To manage batch progression through stages, visit individual batch pages. 
          Changes here affect the lifecycle template for new growth cycles.
        </AlertDescription>
      </Alert>

      {/* Stage Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Stages
            </CardTitle>
            <Settings className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {stages.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Batches
            </CardTitle>
            <Package className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {batchStageData.reduce((sum, stage) => sum + stage.batch_count, 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Duration
            </CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {Math.round(stages.reduce((sum, stage) => sum + stage.default_duration_days, 0) / stages.length || 0)} days
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Global Stage Configuration Table */}
      <Card>
        <CardHeader>
          <CardTitle>Global Cultivation Stages</CardTitle>
          <CardDescription>
            These stages define the cultivation lifecycle template. All new growth cycles will include these stages in order.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-4">
              <p className="text-muted-foreground">Loading stages...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Active Batches</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stages.map((stage) => (
                  <TableRow key={stage.id}>
                    <TableCell className="font-medium">
                      <Badge variant="outline">
                        {stage.stage_order}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStageIcon(stage.name)}
                        <div>
                          <div className="font-medium">{stage.display_name}</div>
                          <div className="text-sm text-muted-foreground">{stage.name}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-[200px] truncate">
                      {stage.description}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        {stage.default_duration_days} days
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">
                          {getBatchCountForStage(stage.name)}
                        </Badge>
                        {getBatchesForStage(stage.name).length > 0 && (
                          <div className="text-sm text-muted-foreground">
                            {getBatchesForStage(stage.name).slice(0, 2).join(', ')}
                            {getBatchesForStage(stage.name).length > 2 && '...'}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => openEditDialog(stage)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Current Batch Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Current Batch Distribution</CardTitle>
          <CardDescription>
            Overview of active batches currently in each stage across all growth cycles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stages.map((stage) => {
              const batchCount = getBatchCountForStage(stage.name);
              const batches = getBatchesForStage(stage.name);
              
              return (
                <Card key={stage.id} className="border-l-4 border-l-primary/20">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getStageIcon(stage.name)}
                        <CardTitle className="text-base">{stage.display_name}</CardTitle>
                      </div>
                      <Badge variant="secondary">{batchCount}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {batches.length > 0 ? (
                      <div className="space-y-1">
                        {batches.slice(0, 3).map((batchName, index) => (
                          <div 
                            key={index}
                            className="text-sm text-muted-foreground hover:text-primary cursor-pointer"
                            onClick={() => {
                              // Find batch ID and navigate
                              // This would require additional data fetching
                              console.log('Navigate to batch:', batchName);
                            }}
                          >
                            {batchName}
                          </div>
                        ))}
                        {batches.length > 3 && (
                          <div className="text-sm text-muted-foreground">
                            +{batches.length - 3} more
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">No batches</div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Edit Stage Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Stage</DialogTitle>
            <DialogDescription>
              Update the stage configuration.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditStage} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit_display_name">Display Name</Label>
              <Input
                id="edit_display_name"
                value={stageData.display_name}
                onChange={(e) => setStageData({ ...stageData, display_name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_description">Description</Label>
              <Textarea
                id="edit_description"
                value={stageData.description}
                onChange={(e) => setStageData({ ...stageData, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_duration">Default Duration (Days)</Label>
              <Input
                id="edit_duration"
                type="number"
                min="1"
                value={stageData.default_duration_days}
                onChange={(e) => setStageData({ ...stageData, default_duration_days: parseInt(e.target.value) || 1 })}
                required
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                Update Stage
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setEditDialogOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StageManagement;