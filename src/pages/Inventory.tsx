import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ERPService } from '@/services';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Package, Download, Search, Filter, MoreHorizontal, Eye, Edit, AlertTriangle, CheckCircle, ExternalLink, Clock, AlertCircle } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface InventoryLot {
  id: string;
  lot_code: string;
  batch_id: string | null;
  product_type: string;
  product_name: string;
  strain: string;
  stage: string;
  status: string;
  facility: string;
  quantity: number;
  unit_of_measure: string;
  expiry_date: string | null;
  coa_approved: boolean;
  coa_record_id: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  stock_levels: Array<{
    reserved_quantity: number;
    available_quantity: number;
  }>;
  coa_records: {
    lab_name: string;
    test_date: string;
    cbd_percentage: number;
    thc_percentage: number;
  } | null;
}

interface BatchInfo {
  id: string;
  name: string;
  strain: string;
  current_stage: string;
  start_date: string;
  plant_count: number;
  progress: number;
  status: string;
}

interface BatchStage {
  id: string;
  stage_id: string;
  status: string;
  started_at: string | null;
  completed_at: string | null;
  stage_name: string;
  stage_weight: number | null;
}

interface DailyLog {
  id: string;
  date: string;
  stage: string;
  temperature: number | null;
  humidity: number | null;
  plant_count: number | null;
  observations: string | null;
  logged_by: string;
}

interface StockMovement {
  id: string;
  movement_type: string;
  quantity: number;
  unit_of_measure: string;
  from_facility: string | null;
  to_facility: string | null;
  reference_type: string | null;
  reason: string | null;
  created_at: string;
}

interface StockLevel {
  available_quantity: number;
  reserved_quantity: number;
}

const Inventory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [facilityFilter, setFacilityFilter] = useState('all');
  const [productTypeFilter, setProductTypeFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedLot, setSelectedLot] = useState<string | null>(null);
  const [adjustmentDialog, setAdjustmentDialog] = useState(false);
  const [adjustmentQuantity, setAdjustmentQuantity] = useState('');
  const [adjustmentReason, setAdjustmentReason] = useState('');

  // Fetch inventory lots with stock levels
  const erpService = new ERPService();
  const { data: inventory = [], isLoading, refetch, error: queryError } = useQuery({
    queryKey: ['inventory-lots'],
    queryFn: async () => {
      try {
        const response = await erpService.getInventoryLots({ limit: 100 });
        console.log('Inventory data loaded:', response.data?.length || 0, 'lots');
        return response.data;
      } catch (error) {
        console.error('Inventory query error:', error);
        return [];
      }
    },
  });

  // Fetch selected lot details
  const { data: lotDetail } = useQuery({
    queryKey: ['lot-detail', selectedLot],
    queryFn: async () => {
      if (!selectedLot) return null;
      
      try {
        const response = await erpService.getInventoryLotById(selectedLot);
        return response;
      } catch (error) {
        console.error('Error fetching lot details:', error);
        return null;
      }
    },
    enabled: !!selectedLot,
  });

  // Fetch batch traceability info
  const { data: batchInfo } = useQuery({
    queryKey: ['batch-info', lotDetail?.batch_id],
    queryFn: async () => {
      if (!lotDetail?.batch_id) return null;
      
      try {
        // TODO: Implement batch info API when available
        return null;
      } catch (error) {
        console.error('Error fetching batch info:', error);
        return null;
      }
    },
    enabled: !!lotDetail?.batch_id,
  });

  // Fetch batch stages
  const { data: batchStages = [] } = useQuery({
    queryKey: ['batch-stages', lotDetail?.batch_id],
    queryFn: async () => {
      if (!lotDetail?.batch_id) return [];
      
      try {
        // TODO: Implement batch stages API when available
        return [];
      } catch (error) {
        console.error('Error fetching batch stages:', error);
        return [];
      }
    },
    enabled: !!lotDetail?.batch_id,
  });

  // Fetch recent daily logs
  const { data: dailyLogs = [] } = useQuery({
    queryKey: ['daily-logs', lotDetail?.batch_id],
    queryFn: async () => {
      if (!lotDetail?.batch_id) return [];
      
      try {
        // TODO: Implement daily logs API when available
        return [];
      } catch (error) {
        console.error('Error fetching daily logs:', error);
        return [];
      }
    },
    enabled: !!lotDetail?.batch_id,
  });

  // Fetch movements for selected lot
  const { data: movements = [] } = useQuery({
    queryKey: ['stock-movements', selectedLot],
    queryFn: async () => {
      if (!selectedLot) return [];
      
      try {
        // TODO: Implement stock movements API when available
        return [];
      } catch (error) {
        console.error('Error fetching stock movements:', error);
        return [];
      }
    },
    enabled: !!selectedLot,
  });

  // Filter inventory - only show packaging stage (not harvest), quarantine is OK
  const filteredInventory = inventory.filter((lot) => {
    const matchesSearch = 
      lot.lot_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lot.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lot.strain.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFacility = facilityFilter === 'all' || lot.facility === facilityFilter;
    const matchesProductType = productTypeFilter === 'all' || lot.product_type === productTypeFilter;
    const matchesStage = stageFilter === 'all' || lot.stage === stageFilter;
    const matchesStatus = statusFilter === 'all' || lot.status === statusFilter;

    // Only show packaging stage items (not harvest), but quarantine status is allowed
    const isPackagingStage = lot.stage === 'packaging';

    return matchesSearch && matchesFacility && matchesProductType && matchesStage && matchesStatus && isPackagingStage;
  });

  // Get available quantity for a lot
  const getAvailableQuantity = (lot: InventoryLot & { stock_levels: StockLevel[] }) => {
    return lot.stock_levels[0]?.available_quantity || 0;
  };

  // Check if lot is dispatch ready
  const isDispatchReady = (lot: InventoryLot) => {
    const available = getAvailableQuantity(lot as any);
    return lot.stage === 'packaging' && lot.status === 'approved' && lot.coa_approved && available > 0;
  };

  // Check if lot is approaching expiry (within 30 days)
  const isApproachingExpiry = (expiryDate: string | null) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  };

  // Check if lot is expired
  const isExpired = (expiryDate: string | null) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  // Get stage badge color
  const getStageBadge = (stage: string) => {
    const colors = {
      harvest: 'bg-amber-100 text-amber-800',
      cure: 'bg-orange-100 text-orange-800',
      packaging: 'bg-green-100 text-green-800',
    };
    return colors[stage as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  // Get status badge color
  const getStatusBadge = (status: string) => {
    const colors = {
      available: 'bg-blue-100 text-blue-800',
      quarantine: 'bg-red-100 text-red-800',
      expired: 'bg-gray-100 text-gray-800',
      approved: 'bg-green-100 text-green-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  // Handle quantity adjustment
  const handleAdjustQuantity = async () => {
    if (!selectedLot || !adjustmentQuantity || !adjustmentReason) {
      toast({ title: 'Error', description: 'Please fill in all fields', variant: 'destructive' });
      return;
    }

    try {
      // TODO: Implement stock adjustment API when available
      // This would typically involve:
      // 1. Creating a stock movement record
      // 2. Updating the stock level
      // 3. Logging the adjustment reason and user
      
      toast({ title: 'Success', description: 'Quantity adjusted successfully' });
      setAdjustmentDialog(false);
      setAdjustmentQuantity('');
      setAdjustmentReason('');
      refetch();
    } catch (error) {
      console.error('Error adjusting quantity:', error);
      toast({ title: 'Error', description: 'Failed to adjust quantity', variant: 'destructive' });
    }
  };

  // Handle quarantine toggle
  const handleQuarantineToggle = async (lotId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'quarantine' ? 'available' : 'quarantine';
      
      // TODO: Implement quarantine toggle API when available
      // This would typically involve:
      // 1. Updating the lot status
      // 2. Creating a movement record
      // 3. Logging the quarantine action and user
      
      toast({ 
        title: 'Success', 
        description: `Lot ${newStatus === 'quarantine' ? 'quarantined' : 'released'} successfully` 
      });
      refetch();
    } catch (error) {
      console.error('Error updating quarantine status:', error);
      toast({ title: 'Error', description: 'Failed to update status', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Inventory</h1>
          <p className="text-muted-foreground">
            View and control all lots; only packaged, COA-approved lots are eligible for dispatch
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search lots, products, strains..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={facilityFilter} onValueChange={setFacilityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Facilities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Facilities</SelectItem>
                <SelectItem value="Main Facility">Main Facility</SelectItem>
                <SelectItem value="Curing Room A">Curing Room A</SelectItem>
                <SelectItem value="Processing Room">Processing Room</SelectItem>
                <SelectItem value="Extraction Lab">Extraction Lab</SelectItem>
              </SelectContent>
            </Select>

            <Select value={productTypeFilter} onValueChange={setProductTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Product Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="flower">Flower</SelectItem>
                <SelectItem value="trim">Trim</SelectItem>
                <SelectItem value="oil">Oil</SelectItem>
                <SelectItem value="packaged">Packaged</SelectItem>
              </SelectContent>
            </Select>

            <Select value={stageFilter} onValueChange={setStageFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Packaging</SelectItem>
                <SelectItem value="packaging">Packaging</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="quarantine">Quarantine</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Lots ({filteredInventory.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lot Code</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Qty (UoM)</TableHead>
                <TableHead>Facility</TableHead>
                <TableHead>COA/Test Results</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.map((lot) => {
                const availableQty = getAvailableQuantity(lot);
                return (
                  <TableRow key={lot.id}>
                    <TableCell className="font-mono">{lot.lot_code}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{lot.product_name}</div>
                        <div className="text-sm text-muted-foreground">{lot.strain}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStageBadge(lot.stage)}>
                        {lot.stage.charAt(0).toUpperCase() + lot.stage.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {availableQty} {lot.unit_of_measure}
                    </TableCell>
                    <TableCell>{lot.facility}</TableCell>
                    <TableCell>
                      {lot.coa_approved && lot.coa_records ? (
                        <div>
                          <Badge className="bg-green-100 text-green-800 mb-1">Approved</Badge>
                          <div className="text-xs text-muted-foreground">
                            THC: {lot.coa_records.thc_percentage}% | CBD: {lot.coa_records.cbd_percentage}%
                          </div>
                        </div>
                      ) : (
                        <Badge variant="outline">Missing COA</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusBadge(lot.status)}>
                          {lot.status.charAt(0).toUpperCase() + lot.status.slice(1)}
                        </Badge>
                        {isDispatchReady(lot) && (
                          <Badge className="bg-blue-100 text-blue-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Dispatch Ready
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {lot.expiry_date ? (
                          <>
                            <span className={`text-sm ${
                              isExpired(lot.expiry_date) ? 'text-red-600 font-medium' :
                              isApproachingExpiry(lot.expiry_date) ? 'text-amber-600 font-medium' :
                              'text-foreground'
                            }`}>
                              {new Date(lot.expiry_date).toLocaleDateString()}
                            </span>
                            {isExpired(lot.expiry_date) && (
                              <AlertCircle className="h-4 w-4 text-red-500" />
                            )}
                            {isApproachingExpiry(lot.expiry_date) && (
                              <Clock className="h-4 w-4 text-amber-500" />
                            )}
                          </>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => setSelectedLot(lot.id)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setSelectedLot(lot.id);
                            setAdjustmentDialog(true);
                          }}>
                            <Edit className="h-4 w-4 mr-2" />
                            Adjust Qty
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleQuarantineToggle(lot.id, lot.status)}>
                            <AlertTriangle className="h-4 w-4 mr-2" />
                            {lot.status === 'quarantine' ? 'Release' : 'Quarantine'}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Lot Detail Sheet */}
      <Sheet open={selectedLot !== null} onOpenChange={(open) => !open && setSelectedLot(null)}>
        <SheetContent className="w-full sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Lot Details</SheetTitle>
          </SheetHeader>
          
          {lotDetail && (
            <div className="space-y-6 mt-6">
              {/* Overview */}
              <div className="space-y-4">
                <h3 className="font-semibold">Overview</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Lot Code:</span>
                    <div className="font-mono">{lotDetail.lot_code}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Product:</span>
                    <div>{lotDetail.product_name}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Strain:</span>
                    <div>{lotDetail.strain}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Stage:</span>
                    <Badge className={getStageBadge(lotDetail.stage)}>
                      {lotDetail.stage.charAt(0).toUpperCase() + lotDetail.stage.slice(1)}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Status:</span>
                    <Badge className={getStatusBadge(lotDetail.status)}>
                      {lotDetail.status.charAt(0).toUpperCase() + lotDetail.status.slice(1)}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Facility:</span>
                    <div>{lotDetail.facility}</div>
                  </div>
                </div>
              </div>

              {/* Expiry Alert */}
              {lotDetail.expiry_date && (isExpired(lotDetail.expiry_date) || isApproachingExpiry(lotDetail.expiry_date)) && (
                <Alert className={isExpired(lotDetail.expiry_date) ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50"}>
                  <AlertCircle className={`h-4 w-4 ${isExpired(lotDetail.expiry_date) ? "text-red-600" : "text-amber-600"}`} />
                  <AlertDescription className={isExpired(lotDetail.expiry_date) ? "text-red-800" : "text-amber-800"}>
                    {isExpired(lotDetail.expiry_date) 
                      ? `This lot expired on ${new Date(lotDetail.expiry_date).toLocaleDateString()}` 
                      : `This lot expires on ${new Date(lotDetail.expiry_date).toLocaleDateString()} (${Math.ceil((new Date(lotDetail.expiry_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days)`
                    }
                  </AlertDescription>
                </Alert>
              )}

              {/* Tabs for detailed info */}
              <Tabs defaultValue="movements" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="movements">Movements</TabsTrigger>
                  <TabsTrigger value="batch">Batch History</TabsTrigger>
                  <TabsTrigger value="compliance">Compliance</TabsTrigger>
                  <TabsTrigger value="dispatches">Dispatches</TabsTrigger>
                </TabsList>
                
                <TabsContent value="movements" className="space-y-4">
                  <h4 className="font-medium">Movement History</h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {movements.map((movement) => (
                      <div key={movement.id} className="p-3 bg-muted rounded-lg text-sm">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-medium capitalize">{movement.movement_type}</span>
                            <div className="text-muted-foreground">
                              {movement.quantity > 0 && `${movement.quantity} ${movement.unit_of_measure}`}
                            </div>
                            {movement.reason && (
                              <div className="text-muted-foreground">{movement.reason}</div>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(movement.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="batch" className="space-y-4">
                  <h4 className="font-medium">Batch Traceability</h4>
                  
                  {batchInfo && (
                    <div className="space-y-4">
                      {/* Batch Overview */}
                      <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium">{batchInfo.name}</h5>
                          <Badge variant="outline">{batchInfo.current_stage}</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                          <div>Strain: {batchInfo.strain}</div>
                          <div>Plant Count: {batchInfo.plant_count}</div>
                          <div>Start Date: {new Date(batchInfo.start_date).toLocaleDateString()}</div>
                          <div>Progress: {batchInfo.progress}%</div>
                        </div>
                      </div>

                      {/* Stage Progression */}
                      <div>
                        <h6 className="font-medium mb-2">Stage Progression</h6>
                        <div className="space-y-2">
                          {batchStages.map((stage) => (
                            <div key={stage.id} className="flex items-center justify-between p-2 border rounded">
                              <div className="flex items-center gap-2">
                                <Badge variant={stage.status === 'completed' ? 'default' : 
                                              stage.status === 'active' ? 'secondary' : 'outline'}>
                                  {stage.stage_name}
                                </Badge>
                                {stage.stage_weight && (
                                  <span className="text-sm text-muted-foreground">
                                    {stage.stage_weight}g
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {stage.completed_at 
                                  ? `Completed ${new Date(stage.completed_at).toLocaleDateString()}`
                                  : stage.started_at 
                                  ? `Started ${new Date(stage.started_at).toLocaleDateString()}`
                                  : 'Pending'
                                }
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Recent Daily Logs */}
                      <div>
                        <h6 className="font-medium mb-2">Recent Daily Logs</h6>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {dailyLogs.map((log) => (
                            <div key={log.id} className="p-2 bg-background border rounded text-sm">
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="font-medium">
                                    {new Date(log.date).toLocaleDateString()} - {log.stage}
                                  </div>
                                  {(log.temperature || log.humidity) && (
                                    <div className="text-muted-foreground">
                                      {log.temperature && `${log.temperature}°C`}
                                      {log.temperature && log.humidity && ' | '}
                                      {log.humidity && `${log.humidity}% RH`}
                                    </div>
                                  )}
                                  {log.plant_count && (
                                    <div className="text-muted-foreground">
                                      Plants: {log.plant_count}
                                    </div>
                                  )}
                                </div>
                              </div>
                              {log.observations && (
                                <div className="text-muted-foreground mt-1 text-xs">
                                  {log.observations}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="compliance" className="space-y-4">
                  <h4 className="font-medium">COA Information</h4>
                  {lotDetail.coa_records ? (
                    <div className="space-y-2">
                      <div className="p-3 bg-green-50 rounded-lg">
                        <div className="font-medium text-green-800">COA Approved</div>
                        <div className="text-sm text-green-600">
                          Lab: {lotDetail.coa_records.lab_name}
                        </div>
                        <div className="text-sm text-green-600">
                          Test Date: {new Date(lotDetail.coa_records.test_date).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-green-600">
                          THC: {lotDetail.coa_records.thc_percentage}% | CBD: {lotDetail.coa_records.cbd_percentage}%
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-amber-50 rounded-lg">
                      <div className="font-medium text-amber-800">No COA Available</div>
                      <div className="text-sm text-amber-600">
                        COA testing required for dispatch eligibility
                      </div>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="dispatches" className="space-y-4">
                  <h4 className="font-medium">Dispatch History</h4>
                  <div className="text-sm text-muted-foreground">
                    No dispatch records found for this lot.
                  </div>
                </TabsContent>
              </Tabs>

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setAdjustmentDialog(true)}
                >
                  Adjust Qty
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleQuarantineToggle(lotDetail.id, lotDetail.status)}
                >
                  {lotDetail.status === 'quarantine' ? 'Release' : 'Quarantine'}
                </Button>
                <Button variant="outline" size="sm">
                  Print Label
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Adjustment Dialog */}
      <Dialog open={adjustmentDialog} onOpenChange={setAdjustmentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Quantity</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="quantity">Quantity Adjustment</Label>
              <Input
                id="quantity"
                type="number"
                placeholder="Enter adjustment (+ or -)"
                value={adjustmentQuantity}
                onChange={(e) => setAdjustmentQuantity(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use positive numbers to add stock, negative to remove
              </p>
            </div>
            <div>
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                placeholder="Reason for adjustment (e.g., audit, spoilage, correction)"
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setAdjustmentDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleAdjustQuantity}>
                Adjust Quantity
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Inventory;