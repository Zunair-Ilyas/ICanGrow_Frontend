import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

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

interface AvailableInventoryPanelProps {
  inventory: InventoryLot[];
  selectedLots: string[];
  onLotSelectionChange: (lotId: string, selected: boolean) => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
  isLoading?: boolean;
}

export const AvailableInventoryPanel = ({
  inventory,
  selectedLots,
  onLotSelectionChange,
  onSelectAll,
  onClearSelection,
  isLoading = false,
}: AvailableInventoryPanelProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [strainFilter, setStrainFilter] = useState('all');
  const [facilityFilter, setFacilityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Get unique values for filters
  const uniqueStrains = [...new Set(inventory.map(lot => lot.strain))];
  const uniqueFacilities = [...new Set(inventory.map(lot => lot.facility))];

  // Filter inventory
  const filteredInventory = inventory.filter((lot) => {
    const matchesSearch = 
      lot.lot_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lot.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lot.strain.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStrain = strainFilter === 'all' || lot.strain === strainFilter;
    const matchesFacility = facilityFilter === 'all' || lot.facility === facilityFilter;
    const matchesStatus = statusFilter === 'all' || lot.status === statusFilter;

    return matchesSearch && matchesStrain && matchesFacility && matchesStatus;
  });

  const getCOAStatusBadge = (approved: boolean) => {
    if (approved) {
      return (
        <Badge variant="secondary" className="bg-green-100 text-green-800">
          <CheckCircle className="h-3 w-3 mr-1" />
          Approved
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="bg-amber-100 text-amber-800">
        <Clock className="h-3 w-3 mr-1" />
        Pending
      </Badge>
    );
  };

  const getExpiryStatus = (expiryDate: string | null) => {
    if (!expiryDate) return null;
    
    const expiry = new Date(expiryDate);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) {
      return <Badge variant="destructive">Expired</Badge>;
    } else if (daysUntilExpiry <= 30) {
      return (
        <Badge variant="secondary" className="bg-amber-100 text-amber-800">
          <AlertTriangle className="h-3 w-3 mr-1" />
          {daysUntilExpiry}d
        </Badge>
      );
    }
    return <Badge variant="outline">{daysUntilExpiry}d</Badge>;
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Available for Dispatch ({filteredInventory.length})</CardTitle>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onSelectAll}
              disabled={filteredInventory.length === 0}
            >
              Select All
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onClearSelection}
              disabled={selectedLots.length === 0}
            >
              Clear ({selectedLots.length})
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search lots..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={strainFilter} onValueChange={setStrainFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Strains" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Strains</SelectItem>
              {uniqueStrains.map((strain) => (
                <SelectItem key={strain} value={strain}>
                  {strain}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={facilityFilter} onValueChange={setFacilityFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Facilities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Facilities</SelectItem>
              {uniqueFacilities.map((facility) => (
                <SelectItem key={facility} value={facility}>
                  {facility}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Inventory Table */}
        <div className="border rounded-lg max-h-[600px] overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedLots.length === filteredInventory.length && filteredInventory.length > 0}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        onSelectAll();
                      } else {
                        onClearSelection();
                      }
                    }}
                  />
                </TableHead>
                <TableHead>Lot Code</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Strain</TableHead>
                <TableHead>Available Qty</TableHead>
                <TableHead>COA Status</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead>Facility</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    Loading available inventory...
                  </TableCell>
                </TableRow>
              ) : filteredInventory.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No dispatch-eligible inventory found
                  </TableCell>
                </TableRow>
              ) : (
                filteredInventory.map((lot) => (
                  <TableRow 
                    key={lot.id}
                    className={selectedLots.includes(lot.id) ? 'bg-muted/50' : ''}
                  >
                    <TableCell>
                      <Checkbox
                        checked={selectedLots.includes(lot.id)}
                        onCheckedChange={(checked) => onLotSelectionChange(lot.id, !!checked)}
                      />
                    </TableCell>
                    <TableCell className="font-mono font-medium">
                      {lot.lot_code}
                    </TableCell>
                    <TableCell>{lot.product_name}</TableCell>
                    <TableCell>{lot.strain}</TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {lot.stock_levels[0]?.available_quantity || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">units</div>
                    </TableCell>
                    <TableCell>
                      {getCOAStatusBadge(lot.coa_approved)}
                    </TableCell>
                    <TableCell>
                      {lot.expiry_date ? (
                        <div className="space-y-1">
                          <div className="text-sm">
                            {new Date(lot.expiry_date).toLocaleDateString()}
                          </div>
                          {getExpiryStatus(lot.expiry_date)}
                        </div>
                      ) : (
                        <Badge variant="outline">No expiry</Badge>
                      )}
                    </TableCell>
                    <TableCell>{lot.facility}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};