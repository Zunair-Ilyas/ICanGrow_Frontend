import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DispatchService, ClientsService, ERPService, Dispatch } from '@/services';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Truck, Download, Search, Eye, Edit, CheckCircle, Clock, Package, FileText, MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from '@/hooks/use-toast';
import { AvailableInventoryPanel } from '@/components/dispatch/AvailableInventoryPanel';
import { DispatchCreationPanel } from '@/components/dispatch/DispatchCreationPanel';
import { DeliveryNoteService } from '@/services/deliveryNoteService';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';


interface DispatchItem {
  id: string;
  dispatch_id: string;
  lot_id: string;
  quantity: number;
  unit_of_measure: string;
  available_at_selection: number;
  inventory_lots: {
    lot_code: string;
    product_name: string;
    strain: string;
    coa_approved: boolean;
  };
}

interface InventoryLot {
  id: string;
  lot_code: string;
  product_name: string;
  strain: string;
  stage: string;
  status: string;
  facility: string;
  coa_approved: boolean;
  expiry_date: string | null;
  stock_levels: {
    available_quantity: number;
  }[];
}

interface Client {
  id: string;
  name: string;
  company: string;
  license_number: string;
  status: string;
}

const Dispatch = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [clientFilter, setClientFilter] = useState('all');
  const [selectedDispatch, setSelectedDispatch] = useState<string | null>(null);
  const [selectedLotIds, setSelectedLotIds] = useState<string[]>([]);
  const [isCreatingDispatch, setIsCreatingDispatch] = useState(false);
  const [showCreateView, setShowCreateView] = useState(false);

  // Fetch dispatches
  const dispatchService = new DispatchService();
  const { data: dispatches = [], isLoading, refetch } = useQuery({
    queryKey: ['dispatches'],
    queryFn: async () => {
      try {
        const response = await dispatchService.getDispatches({ limit: 50 });
        return response.data;
      } catch (error) {
        console.error('Error fetching dispatches:', error);
        return [];
      }
    },
  });

  // Fetch active clients
  const clientsService = new ClientsService();
  const { data: clients = [] } = useQuery({
    queryKey: ['active-clients'],
    queryFn: async () => {
      try {
        const response = await clientsService.getClients({ 
          status: 'active',
          limit: 50 
        });
        return response.data;
      } catch (error) {
        console.error('Error fetching clients:', error);
        return [];
      }
    },
  });

  // Fetch dispatch-eligible inventory
  const erpService = new ERPService();
  const { data: eligibleInventory = [], isLoading: isLoadingInventory } = useQuery({
    queryKey: ['eligible-inventory'],
    queryFn: async () => {
      try {
        const response = await erpService.getInventoryLots({
          stage: 'packaging',
          status: 'approved',
          coa_approved: true,
          limit: 100
        });
        // Filter for lots with available quantity > 0
        return response.data.filter(lot => 
          lot.stock_levels?.some(level => level.available_quantity > 0)
        );
      } catch (error) {
        console.error('Error fetching inventory:', error);
        return [];
      }
    },
  });

  // Fetch dispatch details
  const { data: dispatchDetail } = useQuery({
    queryKey: ['dispatch-detail', selectedDispatch],
    queryFn: async () => {
      if (!selectedDispatch) return null;
      
      try {
        const response = await dispatchService.getDispatchById(selectedDispatch);
        return response;
      } catch (error) {
        console.error('Error fetching dispatch details:', error);
        return null;
      }
    },
    enabled: !!selectedDispatch,
  });

  // Filter dispatches
  const filteredDispatches = (dispatches || []).filter((dispatch) => {
    const matchesSearch = 
      dispatch.dispatch_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dispatch.clients?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
      (dispatch.clients?.company?.toLowerCase().includes(searchTerm.toLowerCase()) || false);
    
    const matchesStatus = statusFilter === 'all' || dispatch.status === statusFilter;
    const matchesClient = clientFilter === 'all' || dispatch.client_id === clientFilter;

    return matchesSearch && matchesStatus && matchesClient;
  });

  // Get status badge
  const getStatusBadge = (status: string) => {
    const colors = {
      created: 'bg-blue-100 text-blue-800',
      confirmed: 'bg-amber-100 text-amber-800',
      delivered: 'bg-green-100 text-green-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'created': return <Edit className="h-4 w-4" />;
      case 'confirmed': return <Clock className="h-4 w-4" />;
      case 'delivered': return <CheckCircle className="h-4 w-4" />;
      default: return null;
    }
  };

  // Handle lot selection
  const handleLotSelectionChange = (lotId: string, selected: boolean) => {
    setSelectedLotIds(prev => {
      if (selected) {
        return [...prev, lotId];
      } else {
        return prev.filter(id => id !== lotId);
      }
    });
  };

  const handleSelectAllLots = () => {
    setSelectedLotIds(eligibleInventory.map(lot => lot.id));
  };

  const handleClearLotSelection = () => {
    setSelectedLotIds([]);
  };

  // Handle create dispatch
  const handleCreateDispatch = async (formData: any, dispatchItems: Array<{lot_id: string, quantity: number}>) => {
    if (!formData.client_id || (dispatchItems?.length || 0) === 0) {
      toast({ title: 'Error', description: 'Please select a client and add items', variant: 'destructive' });
      return;
    }

    setIsCreatingDispatch(true);
    try {
      // Prepare dispatch data
      const dispatchData = {
        client_id: formData.client_id,
        origin_facility: formData.origin_facility,
        carrier: formData.carrier || '',
        driver_name: formData.driver_name || '',
        vehicle_info: formData.vehicle_info || '',
        license_plate: formData.license_plate || '',
        notes: formData.notes || '',
        items: dispatchItems.map(item => {
          const lot = eligibleInventory.find(l => l.id === item.lot_id);
          return {
            lot_id: item.lot_id,
            quantity: item.quantity,
            available_at_selection: lot?.stock_levels?.[0]?.available_quantity || 0,
          };
        })
      };

      // Create dispatch using API
      await dispatchService.createDispatch(dispatchData);

      toast({ title: 'Success', description: 'Dispatch created successfully' });
      setShowCreateView(false);
      setSelectedLotIds([]);
      refetch();
    } catch (error) {
      console.error('Error creating dispatch:', error);
      toast({ title: 'Error', description: 'Failed to create dispatch', variant: 'destructive' });
    } finally {
      setIsCreatingDispatch(false);
    }
  };

  // Handle confirm dispatch
  const handleConfirmDispatch = async (dispatchId: string) => {
    try {
      // Confirm dispatch using API
      await dispatchService.confirmDispatch(dispatchId);

      toast({ title: 'Success', description: 'Dispatch confirmed successfully' });
      refetch();
    } catch (error) {
      console.error('Error confirming dispatch:', error);
      toast({ title: 'Error', description: 'Failed to confirm dispatch', variant: 'destructive' });
    }
  };

  // Handle mark as delivered
  const handleMarkDelivered = async (dispatchId: string) => {
    try {
      // Mark dispatch as delivered using API
      await dispatchService.deliverDispatch(dispatchId);

      toast({ title: 'Success', description: 'Dispatch marked as delivered' });
      refetch();
    } catch (error) {
      console.error('Error marking as delivered:', error);
      toast({ title: 'Error', description: 'Failed to mark as delivered', variant: 'destructive' });
    }
  };

  // Handle generate delivery note
  const handleGenerateDeliveryNote = async (dispatchId: string) => {
    try {
      await DeliveryNoteService.generateDeliveryNotePDF(dispatchId);
      toast({ title: 'Success', description: 'Delivery note generated successfully' });
    } catch (error) {
      console.error('Error generating delivery note:', error);
      toast({ title: 'Error', description: 'Failed to generate delivery note', variant: 'destructive' });
    }
  };

  if (showCreateView) {
    return (
      <div className="h-screen flex flex-col">
        {/* Header */}
        <div className="border-b p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Create New Dispatch</h1>
              <p className="text-muted-foreground">
                Select inventory lots and create dispatch to licensed clients
              </p>
            </div>
            <Button variant="outline" onClick={() => setShowCreateView(false)}>
              Back to Dispatches
            </Button>
          </div>
        </div>

        {/* Two-Panel Layout */}
        <div className="flex-1 p-6">
          <ResizablePanelGroup direction="horizontal" className="h-full border rounded-lg">
            <ResizablePanel defaultSize={60} minSize={40}>
              <AvailableInventoryPanel
                inventory={eligibleInventory}
                selectedLots={selectedLotIds}
                onLotSelectionChange={handleLotSelectionChange}
                onSelectAll={handleSelectAllLots}
                onClearSelection={handleClearLotSelection}
                isLoading={isLoadingInventory}
              />
            </ResizablePanel>
            
            <ResizableHandle withHandle />
            
            <ResizablePanel defaultSize={40} minSize={30}>
              <DispatchCreationPanel
                selectedLotIds={selectedLotIds}
                inventory={eligibleInventory}
                clients={clients}
                onCreateDispatch={handleCreateDispatch}
                onClearSelection={handleClearLotSelection}
                isCreating={isCreatingDispatch}
              />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dispatch</h1>
          <p className="text-muted-foreground">
            Create, confirm, and deliver dispatches; can only pull from packaged, COA-approved inventory
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button className="gap-2" onClick={() => setShowCreateView(true)}>
            <Package className="h-4 w-4" />
            New Dispatch
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search dispatch #, client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="created">Created</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
              </SelectContent>
            </Select>

            <Select value={clientFilter} onValueChange={setClientFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Clients" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Clients</SelectItem>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.company}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Dispatches Table */}
      <Card>
        <CardHeader>
          <CardTitle>Dispatches ({filteredDispatches?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dispatch #</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Created Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(filteredDispatches || []).map((dispatch) => (
                <TableRow key={dispatch.id}>
                  <TableCell className="font-mono">{dispatch.dispatch_number}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{dispatch.clients?.company || 'N/A'}</div>
                      <div className="text-sm text-muted-foreground">
                        {dispatch.clients?.name || 'N/A'} • {dispatch.clients?.license_number || 'N/A'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {new Date(dispatch.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusBadge(dispatch.status)}>
                        {getStatusIcon(dispatch.status)}
                        {(dispatch.status || '').charAt(0).toUpperCase() + (dispatch.status || '').slice(1)}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Package className="h-4 w-4 inline mr-1" />
                    {/* This would show item count - we'll calculate it in the detail view */}
                    -
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => setSelectedDispatch(dispatch.id)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleConfirmDispatch(dispatch.id)}>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Confirm Dispatch
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleMarkDelivered(dispatch.id)}>
                          <Package className="h-4 w-4 mr-2" />
                          Mark Delivered
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleGenerateDeliveryNote(dispatch.id)}>
                          <FileText className="h-4 w-4 mr-2" />
                          Generate Delivery Note
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dispatch Detail Sheet */}
      <Sheet 
        open={selectedDispatch !== null} 
        onOpenChange={(open) => {
          if (!open) {
            setSelectedDispatch(null);
          }
        }}
      >
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {dispatchDetail?.dispatch_number} - {dispatchDetail?.clients?.company || 'N/A'}
            </SheetTitle>
          </SheetHeader>
          
          {dispatchDetail && (
            <div className="space-y-6 mt-6">
              {/* General Info */}
              <div className="space-y-4">
                <h3 className="font-semibold">General Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Client:</span>
                    <div>{dispatchDetail?.clients?.company || 'N/A'}</div>
                    <div className="text-xs text-muted-foreground">
                      License: {dispatchDetail?.clients?.license_number || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Origin Facility:</span>
                    <div>{dispatchDetail?.origin_facility || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Status:</span>
                    <Badge className={getStatusBadge(dispatchDetail?.status || '')}>
                      {(dispatchDetail?.status || '').charAt(0).toUpperCase() + (dispatchDetail?.status || '').slice(1)}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Created:</span>
                    <div>{dispatchDetail?.created_at ? new Date(dispatchDetail.created_at).toLocaleString() : 'N/A'}</div>
                  </div>
                </div>

                {/* Transport Info */}
                {(dispatchDetail.carrier || dispatchDetail.driver_name) && (
                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-2">Transport Information</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {dispatchDetail.carrier && (
                        <div>
                          <span className="text-muted-foreground">Carrier:</span>
                          <div>{dispatchDetail.carrier}</div>
                        </div>
                      )}
                      {dispatchDetail.driver_name && (
                        <div>
                          <span className="text-muted-foreground">Driver:</span>
                          <div>{dispatchDetail.driver_name}</div>
                        </div>
                      )}
                      {dispatchDetail.vehicle_info && (
                        <div>
                          <span className="text-muted-foreground">Vehicle:</span>
                          <div>{dispatchDetail.vehicle_info}</div>
                        </div>
                      )}
                      {dispatchDetail.license_plate && (
                        <div>
                          <span className="text-muted-foreground">License Plate:</span>
                          <div className="font-mono">{dispatchDetail.license_plate}</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Items */}
              <div className="space-y-4">
                <h3 className="font-semibold">Items ({dispatchDetail.dispatch_items?.length || 0})</h3>
                <div className="space-y-2">
                  {(dispatchDetail.dispatch_items || []).map((item: any) => (
                    <div key={item.id} className="p-3 bg-muted rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">{item.inventory_lots?.product_name || 'Unknown Product'}</div>
                          <div className="text-sm text-muted-foreground">
                            Lot: {item.inventory_lots?.lot_code || 'N/A'} • Strain: {item.inventory_lots?.strain || 'Unknown'}
                          </div>
                          <div className="text-sm">
                            Quantity: {item.quantity} {item.unit_of_measure}
                          </div>
                        </div>
                        {item.inventory_lots?.coa_approved && (
                          <Badge className="bg-green-100 text-green-800">
                            COA Approved
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Timeline */}
              <div className="space-y-4">
                <h3 className="font-semibold">Status Timeline</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="text-sm">
                      <span className="font-medium">Created</span>
                      <div className="text-muted-foreground">
                        {new Date(dispatchDetail.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  
                  {dispatchDetail.confirmed_at && (
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                      <div className="text-sm">
                        <span className="font-medium">Confirmed</span>
                        <div className="text-muted-foreground">
                          {new Date(dispatchDetail.confirmed_at).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {dispatchDetail.delivered_at && (
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div className="text-sm">
                        <span className="font-medium">Delivered</span>
                        <div className="text-muted-foreground">
                          {new Date(dispatchDetail.delivered_at).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              {dispatchDetail.notes && (
                <div className="space-y-4">
                  <h3 className="font-semibold">Notes</h3>
                  <div className="p-3 bg-muted rounded-lg text-sm">
                    {dispatchDetail.notes}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t">
                {dispatchDetail.status === 'created' && (
                  <Button 
                    size="sm"
                    onClick={() => handleConfirmDispatch(dispatchDetail.id)}
                  >
                    Confirm Dispatch
                  </Button>
                )}
                {dispatchDetail.status === 'confirmed' && (
                  <Button 
                    size="sm"
                    onClick={() => handleMarkDelivered(dispatchDetail.id)}
                  >
                    Mark Delivered
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleGenerateDeliveryNote(dispatchDetail.id)}
                  className="gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Delivery Note
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default Dispatch;