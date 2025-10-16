import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Settings, 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Calendar,
  FileText,
  Download,
  Clock,
  CheckCircle2,
  AlertCircle,
  Wrench,
  Activity,
  MapPin
} from 'lucide-react';

interface EquipmentRecord {
  id: string;
  asset_id: string;
  name: string;
  type: string;
  location: string;
  manufacturer: string;
  model: string;
  serial_number: string;
  installation_date: string;
  last_calibration: string;
  next_calibration: string;
  calibration_frequency: string;
  status: string;
  maintenance_schedule: string;
  linked_sops: string[];
  responsible_person: string;
}

const getStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'operational': return 'secondary';
    case 'calibration_due': return 'default';
    case 'maintenance_due': return 'default';
    case 'out_of_service': return 'destructive';
    case 'under_maintenance': return 'outline';
    default: return 'outline';
  }
};

const getCalibrationStatus = (nextCalibration: string) => {
  const now = new Date();
  const dueDate = new Date(nextCalibration);
  const daysUntilDue = Math.floor((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysUntilDue < 0) {
    return { text: 'Overdue', color: 'text-red-600', variant: 'destructive' };
  } else if (daysUntilDue <= 7) {
    return { text: 'Due Soon', color: 'text-yellow-600', variant: 'default' };
  } else if (daysUntilDue <= 30) {
    return { text: 'Due This Month', color: 'text-blue-600', variant: 'outline' };
  } else {
    return { text: 'Current', color: 'text-green-600', variant: 'secondary' };
  }
};

const Equipment = () => {
  const [records, setRecords] = useState<EquipmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [locationFilter, setLocationFilter] = useState<string>('');

  // Mock data for now
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      const mockData: EquipmentRecord[] = [
        {
          id: '1',
          asset_id: 'EQP-001',
          name: 'Environmental Controller #1',
          type: 'Environmental Control',
          location: 'Cultivation Room A',
          manufacturer: 'GrowTech',
          model: 'GT-ENV-2000',
          serial_number: 'GT2000-2023-001',
          installation_date: '2023-06-15',
          last_calibration: '2024-01-15',
          next_calibration: '2024-04-15',
          calibration_frequency: 'Quarterly',
          status: 'operational',
          maintenance_schedule: 'Monthly',
          linked_sops: ['SOP-ENV-001', 'SOP-CAL-001'],
          responsible_person: 'John Smith'
        },
        {
          id: '2',
          asset_id: 'EQP-002',
          name: 'pH Meter - Lab',
          type: 'Analytical Equipment',
          location: 'QC Laboratory',
          manufacturer: 'MeterTech',
          model: 'MT-pH-Pro',
          serial_number: 'MT-pH-2023-045',
          installation_date: '2023-08-20',
          last_calibration: '2024-01-10',
          next_calibration: '2024-02-10',
          calibration_frequency: 'Monthly',
          status: 'calibration_due',
          maintenance_schedule: 'Quarterly',
          linked_sops: ['SOP-LAB-001', 'SOP-CAL-002'],
          responsible_person: 'Sarah Johnson'
        },
        {
          id: '3',
          asset_id: 'EQP-003',
          name: 'Packaging Line Conveyor',
          type: 'Processing Equipment',
          location: 'Packaging Area',
          manufacturer: 'ConveyorCorp',
          model: 'CC-PKG-500',
          serial_number: 'CC500-2023-012',
          installation_date: '2023-09-10',
          last_calibration: '2023-12-10',
          next_calibration: '2024-06-10',
          calibration_frequency: 'Semi-Annual',
          status: 'under_maintenance',
          maintenance_schedule: 'Weekly',
          linked_sops: ['SOP-PKG-001', 'SOP-MNT-001'],
          responsible_person: 'Mike Wilson'
        },
        {
          id: '4',
          asset_id: 'EQP-004',
          name: 'HVAC System - Main',
          type: 'HVAC',
          location: 'Building Wide',
          manufacturer: 'AirFlow Systems',
          model: 'AF-HVAC-Industrial',
          serial_number: 'AF-IND-2023-003',
          installation_date: '2023-05-01',
          last_calibration: '2023-11-01',
          next_calibration: '2024-05-01',
          calibration_frequency: 'Semi-Annual',
          status: 'operational',
          maintenance_schedule: 'Monthly',
          linked_sops: ['SOP-HVAC-001'],
          responsible_person: 'Lisa Chen'
        }
      ];
      setRecords(mockData);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredRecords = records.filter(record => {
    const matchesSearch = !searchTerm || 
      record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.asset_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.manufacturer.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || record.status === statusFilter;
    const matchesType = !typeFilter || record.type === typeFilter;
    const matchesLocation = !locationFilter || record.location === locationFilter;
    
    return matchesSearch && matchesStatus && matchesType && matchesLocation;
  });

  const getEquipmentStats = () => {
    const operational = records.filter(r => r.status === 'operational').length;
    const calibrationDue = records.filter(r => {
      const calStatus = getCalibrationStatus(r.next_calibration);
      return calStatus.text === 'Overdue' || calStatus.text === 'Due Soon';
    }).length;
    const underMaintenance = records.filter(r => r.status === 'under_maintenance').length;
    const outOfService = records.filter(r => r.status === 'out_of_service').length;
    
    return { operational, calibrationDue, underMaintenance, outOfService, total: records.length };
  };

  const stats = getEquipmentStats();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Equipment & Calibration</h1>
            <p className="text-muted-foreground">Equipment management and calibration tracking</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="h-16 bg-muted animate-pulse rounded" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Equipment & Calibration</h1>
          <p className="text-muted-foreground">
            GMP equipment management, calibration tracking, and maintenance scheduling
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Equipment List
          </Button>
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Calibration Report
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Equipment
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Operational</p>
                <p className="text-2xl font-bold text-green-600">{stats.operational}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Calibration Due</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.calibrationDue}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Under Maintenance</p>
                <p className="text-2xl font-bold text-blue-600">{stats.underMaintenance}</p>
              </div>
              <Wrench className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Out of Service</p>
                <p className="text-2xl font-bold text-red-600">{stats.outOfService}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="equipment" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="equipment" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Equipment List
          </TabsTrigger>
          <TabsTrigger value="calibration" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Calibration Schedule
          </TabsTrigger>
          <TabsTrigger value="maintenance" className="flex items-center gap-2">
            <Wrench className="h-4 w-4" />
            Maintenance Log
          </TabsTrigger>
        </TabsList>

        <TabsContent value="equipment" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filters & Search
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search equipment..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="operational">Operational</SelectItem>
                    <SelectItem value="calibration_due">Calibration Due</SelectItem>
                    <SelectItem value="maintenance_due">Maintenance Due</SelectItem>
                    <SelectItem value="under_maintenance">Under Maintenance</SelectItem>
                    <SelectItem value="out_of_service">Out of Service</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="Environmental Control">Environmental Control</SelectItem>
                    <SelectItem value="Analytical Equipment">Analytical Equipment</SelectItem>
                    <SelectItem value="Processing Equipment">Processing Equipment</SelectItem>
                    <SelectItem value="HVAC">HVAC</SelectItem>
                    <SelectItem value="Safety Equipment">Safety Equipment</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={locationFilter} onValueChange={setLocationFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Locations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    <SelectItem value="Cultivation Room A">Cultivation Room A</SelectItem>
                    <SelectItem value="QC Laboratory">QC Laboratory</SelectItem>
                    <SelectItem value="Packaging Area">Packaging Area</SelectItem>
                    <SelectItem value="Building Wide">Building Wide</SelectItem>
                  </SelectContent>
                </Select>

                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('');
                    setTypeFilter('');
                    setLocationFilter('');
                  }}
                >
                  Clear All
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Equipment Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Equipment Inventory ({filteredRecords.length})</span>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Settings className="h-4 w-4" />
                  {stats.calibrationDue} requiring calibration
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset ID</TableHead>
                    <TableHead>Equipment Name</TableHead>
                    <TableHead>Type & Location</TableHead>
                    <TableHead>Manufacturer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Calibration Status</TableHead>
                    <TableHead>Responsible Person</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.map((record) => {
                    const calStatus = getCalibrationStatus(record.next_calibration);
                    
                    return (
                      <TableRow key={record.id} className="hover:bg-muted/50">
                        <TableCell className="font-mono text-sm font-medium">
                          {record.asset_id}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">{record.name}</span>
                            <span className="text-xs text-muted-foreground">
                              {record.model} ({record.serial_number})
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <Badge variant="outline" className="text-xs w-fit mb-1">
                              {record.type}
                            </Badge>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="h-3 w-3" />
                              {record.location}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{record.manufacturer}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusColor(record.status) as any}>
                            {record.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <Badge variant={calStatus.variant as any} className="text-xs w-fit mb-1">
                              {calStatus.text}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              Next: {format(new Date(record.next_calibration), 'MMM dd, yyyy')}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{record.responsible_person}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" title="View Details">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" title="Edit Equipment">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" title="Log Calibration">
                              <Activity className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calibration">
          <Card>
            <CardHeader>
              <CardTitle>Calibration Schedule</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-8">
              <Activity className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Calibration scheduling dashboard coming soon</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance">
          <Card>
            <CardHeader>
              <CardTitle>Maintenance Log</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-8">
              <Wrench className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Maintenance logging dashboard coming soon</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Equipment;