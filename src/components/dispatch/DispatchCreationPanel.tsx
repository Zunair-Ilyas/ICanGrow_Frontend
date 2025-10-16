import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Trash2, Package, Truck } from 'lucide-react';

interface InventoryLot {
  id: string;
  lot_code: string;
  product_name: string;
  strain: string;
  stock_levels: {
    available_quantity: number;
  }[];
}

interface Client {
  id: string;
  name: string;
  company: string;
  license_number: string;
}

interface DispatchItem {
  lot_id: string;
  quantity: number;
}

interface DispatchCreationPanelProps {
  selectedLotIds: string[];
  inventory: InventoryLot[];
  clients: Client[];
  onCreateDispatch: (formData: any, items: DispatchItem[]) => void;
  onClearSelection: () => void;
  isCreating?: boolean;
}

export const DispatchCreationPanel = ({
  selectedLotIds,
  inventory,
  clients,
  onCreateDispatch,
  onClearSelection,
  isCreating = false,
}: DispatchCreationPanelProps) => {
  const [formData, setFormData] = useState({
    client_id: '',
    origin_facility: 'Main Facility',
    carrier: '',
    driver_name: '',
    vehicle_info: '',
    license_plate: '',
    notes: '',
  });

  const [dispatchItems, setDispatchItems] = useState<DispatchItem[]>([]);

  // Update dispatch items when selected lots change
  useEffect(() => {
    const newItems = selectedLotIds.map(lotId => {
      const existingItem = dispatchItems.find(item => item.lot_id === lotId);
      const lot = inventory.find(l => l.id === lotId);
      return {
        lot_id: lotId,
        quantity: existingItem?.quantity || (lot?.stock_levels[0]?.available_quantity || 1),
      };
    });
    
    // Remove items for unselected lots
    setDispatchItems(newItems);
  }, [selectedLotIds, inventory]);

  const updateItemQuantity = (lotId: string, quantity: number) => {
    setDispatchItems(items => 
      items.map(item => 
        item.lot_id === lotId ? { ...item, quantity } : item
      )
    );
  };

  const removeItem = (lotId: string) => {
    setDispatchItems(items => items.filter(item => item.lot_id !== lotId));
    // This would need to be handled by parent to update selectedLotIds
  };

  const getItemDetails = (lotId: string) => {
    return inventory.find(lot => lot.id === lotId);
  };

  const getTotalQuantity = () => {
    return dispatchItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getTotalItems = () => {
    return dispatchItems.length;
  };

  const canCreateDispatch = () => {
    return formData.client_id && dispatchItems.length > 0 && 
           dispatchItems.every(item => {
             const lot = getItemDetails(item.lot_id);
             return lot && item.quantity > 0 && item.quantity <= (lot.stock_levels[0]?.available_quantity || 0);
           });
  };

  const handleSubmit = () => {
    if (canCreateDispatch()) {
      onCreateDispatch(formData, dispatchItems);
    }
  };

  const resetForm = () => {
    setFormData({
      client_id: '',
      origin_facility: 'Main Facility',
      carrier: '',
      driver_name: '',
      vehicle_info: '',
      license_plate: '',
      notes: '',
    });
    setDispatchItems([]);
    onClearSelection();
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Create Dispatch
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {selectedLotIds.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Select inventory lots from the left panel to create a dispatch</p>
          </div>
        ) : (
          <>
            {/* Client Selection */}
            <div className="space-y-2">
              <Label htmlFor="client">Client *</Label>
              <Select value={formData.client_id} onValueChange={(value) => 
                setFormData(prev => ({ ...prev, client_id: value }))
              }>
                <SelectTrigger>
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      <div>
                        <div className="font-medium">{client.company}</div>
                        <div className="text-sm text-muted-foreground">
                          {client.name} • {client.license_number}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Facility */}
            <div className="space-y-2">
              <Label htmlFor="facility">Origin Facility</Label>
              <Input
                id="facility"
                value={formData.origin_facility}
                onChange={(e) => setFormData(prev => ({ ...prev, origin_facility: e.target.value }))}
              />
            </div>

            <Separator />

            {/* Transport Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4" />
                <Label className="text-base font-medium">Transport Information</Label>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="carrier">Carrier</Label>
                  <Input
                    id="carrier"
                    value={formData.carrier}
                    onChange={(e) => setFormData(prev => ({ ...prev, carrier: e.target.value }))}
                    placeholder="Transport company"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="driver">Driver Name</Label>
                  <Input
                    id="driver"
                    value={formData.driver_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, driver_name: e.target.value }))}
                    placeholder="Driver name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vehicle">Vehicle Info</Label>
                  <Input
                    id="vehicle"
                    value={formData.vehicle_info}
                    onChange={(e) => setFormData(prev => ({ ...prev, vehicle_info: e.target.value }))}
                    placeholder="Vehicle type/model"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="license_plate">License Plate</Label>
                  <Input
                    id="license_plate"
                    value={formData.license_plate}
                    onChange={(e) => setFormData(prev => ({ ...prev, license_plate: e.target.value }))}
                    placeholder="License plate"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Items Table */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Dispatch Items ({getTotalItems()})</Label>
                <div className="text-sm text-muted-foreground">
                  Total: {getTotalQuantity()} units
                </div>
              </div>

              <div className="border rounded-lg max-h-[300px] overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Lot Code</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Strain</TableHead>
                      <TableHead>Available</TableHead>
                      <TableHead>Dispatch Qty</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dispatchItems.map((item) => {
                      const lot = getItemDetails(item.lot_id);
                      const available = lot?.stock_levels[0]?.available_quantity || 0;
                      const isInvalid = item.quantity > available || item.quantity <= 0;

                      return (
                        <TableRow key={item.lot_id}>
                          <TableCell className="font-mono">
                            {lot?.lot_code}
                          </TableCell>
                          <TableCell>{lot?.product_name}</TableCell>
                          <TableCell>{lot?.strain}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{available}</Badge>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="1"
                              max={available}
                              value={item.quantity}
                              onChange={(e) => updateItemQuantity(item.lot_id, parseInt(e.target.value) || 0)}
                              className={`w-20 ${isInvalid ? 'border-destructive' : ''}`}
                            />
                            {isInvalid && (
                              <div className="text-xs text-destructive mt-1">
                                {item.quantity <= 0 ? 'Must be > 0' : 'Exceeds available'}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(item.lot_id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any additional notes for this dispatch..."
                rows={3}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-4">
              <Button
                onClick={handleSubmit}
                disabled={!canCreateDispatch() || isCreating}
                className="flex-1"
              >
                {isCreating ? 'Creating...' : 'Create Dispatch'}
              </Button>
              <Button
                variant="outline"
                onClick={resetForm}
                disabled={isCreating}
              >
                Clear
              </Button>
            </div>

            {!canCreateDispatch() && dispatchItems.length > 0 && (
              <div className="text-sm text-destructive">
                Please select a client and ensure all quantities are valid
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};