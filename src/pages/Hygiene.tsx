import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Shield, 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Users,
  Calendar,
  FileText,
  Download,
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  HardHat,
  Shirt
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface HygieneRecord {
  id: string;
  date: string;
  employee_name: string;
  location: string;
  hand_wash: boolean;
  nail_check: boolean;
  jewellery_removed: boolean;
  hair_beard_cover: boolean;
  uniform_clean: boolean;
  gloves_worn: boolean;
  ppe_issued: string[];
  verified_by: string;
  status: string;
  notes?: string;
}

const getStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'pass': return 'secondary';
    case 'fail': return 'destructive';
    case 'pending': return 'outline';
    default: return 'outline';
  }
};

const Hygiene = () => {
  const [records, setRecords] = useState<HygieneRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [locationFilter, setLocationFilter] = useState<string>('');
  const { user } = useAuth();

  // Mock data for now
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      const mockData: HygieneRecord[] = [
        {
          id: '1',
          date: '2024-01-20',
          employee_name: 'John Smith',
          location: 'Cultivation Room A',
          hand_wash: true,
          nail_check: true,
          jewellery_removed: true,
          hair_beard_cover: true,
          uniform_clean: true,
          gloves_worn: true,
          ppe_issued: ['Gloves', 'Hair Net', 'Lab Coat'],
          verified_by: 'Jane Doe',
          status: 'pass'
        },
        {
          id: '2',
          date: '2024-01-20',
          employee_name: 'Sarah Johnson',
          location: 'Processing Room',
          hand_wash: true,
          nail_check: false,
          jewellery_removed: true,
          hair_beard_cover: true,
          uniform_clean: true,
          gloves_worn: true,
          ppe_issued: ['Gloves', 'Hair Net'],
          verified_by: 'Mike Wilson',
          status: 'fail',
          notes: 'Nails too long - requires trimming'
        },
        {
          id: '3',
          date: '2024-01-19',
          employee_name: 'Mike Wilson',
          location: 'Packaging Area',
          hand_wash: true,
          nail_check: true,
          jewellery_removed: true,
          hair_beard_cover: true,
          uniform_clean: true,
          gloves_worn: true,
          ppe_issued: ['Gloves', 'Hair Net', 'Face Mask'],
          verified_by: 'Jane Doe',
          status: 'pass'
        }
      ];
      setRecords(mockData);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredRecords = records.filter(record => {
    const matchesSearch = !searchTerm || 
      record.employee_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || record.status === statusFilter;
    const matchesLocation = !locationFilter || record.location === locationFilter;
    
    return matchesSearch && matchesStatus && matchesLocation;
  });

  const getHygieneStats = () => {
    const passed = records.filter(r => r.status === 'pass').length;
    const failed = records.filter(r => r.status === 'fail').length;
    const pending = records.filter(r => r.status === 'pending').length;
    
    return { passed, failed, pending, total: records.length };
  };

  const stats = getHygieneStats();

  const renderHygieneChecklist = (record: HygieneRecord) => {
    const checks = [
      { label: 'Hand Wash', value: record.hand_wash },
      { label: 'Nail Check', value: record.nail_check },
      { label: 'Jewellery Removed', value: record.jewellery_removed },
      { label: 'Hair/Beard Cover', value: record.hair_beard_cover },
      { label: 'Uniform Clean', value: record.uniform_clean },
      { label: 'Gloves Worn', value: record.gloves_worn },
    ];

    return (
      <div className="flex flex-col gap-1">
        {checks.map((check, index) => (
          <div key={index} className="flex items-center gap-2 text-xs">
            {check.value ? (
              <CheckCircle2 className="h-3 w-3 text-green-600" />
            ) : (
              <AlertCircle className="h-3 w-3 text-red-600" />
            )}
            <span className={check.value ? 'text-green-600' : 'text-red-600'}>
              {check.label}
            </span>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Hygiene & PPE</h1>
            <p className="text-muted-foreground">Personal hygiene and PPE compliance tracking</p>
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
          <h1 className="text-3xl font-bold text-foreground">Hygiene & PPE</h1>
          <p className="text-muted-foreground">
            Personal hygiene checks and PPE usage tracking for GMP compliance
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Records
          </Button>
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Hygiene Report
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Check
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Passed Checks</p>
                <p className="text-2xl font-bold text-green-600">{stats.passed}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Failed Checks</p>
                <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Compliance Rate</p>
                <p className="text-2xl font-bold text-primary">
                  {stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0}%
                </p>
              </div>
              <Shield className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="checks" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="checks" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Hygiene Checks
          </TabsTrigger>
          <TabsTrigger value="ppe" className="flex items-center gap-2">
            <HardHat className="h-4 w-4" />
            PPE Tracking
          </TabsTrigger>
          <TabsTrigger value="schedule" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Check Schedule
          </TabsTrigger>
        </TabsList>

        <TabsContent value="checks" className="space-y-6">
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
                    placeholder="Search checks..."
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
                    <SelectItem value="pass">Pass</SelectItem>
                    <SelectItem value="fail">Fail</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={locationFilter} onValueChange={setLocationFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Locations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    <SelectItem value="Cultivation Room A">Cultivation Room A</SelectItem>
                    <SelectItem value="Processing Room">Processing Room</SelectItem>
                    <SelectItem value="Packaging Area">Packaging Area</SelectItem>
                    <SelectItem value="Storage Area">Storage Area</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline">
                  <Calendar className="h-4 w-4 mr-2" />
                  Date Range
                </Button>

                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('');
                    setLocationFilter('');
                  }}
                >
                  Clear All
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Hygiene Checks Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Hygiene Checks ({filteredRecords.length})</span>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="h-4 w-4" />
                  {stats.passed} passed, {stats.failed} failed
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Hygiene Checklist</TableHead>
                    <TableHead>PPE Issued</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Verified By</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.map((record) => (
                    <TableRow key={record.id} className="hover:bg-muted/50">
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">
                            {format(new Date(record.date), 'MMM dd, yyyy')}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(), 'HH:mm')}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{record.employee_name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{record.location}</Badge>
                      </TableCell>
                      <TableCell>
                        {renderHygieneChecklist(record)}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {record.ppe_issued.map((ppe, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {ppe}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(record.status) as any}>
                          {record.status.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{record.verified_by}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" title="View Details">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" title="Edit Check">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" title="Verify">
                            <CheckCircle2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ppe">
          <Card>
            <CardHeader>
              <CardTitle>PPE Tracking & Inventory</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-8">
              <HardHat className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">PPE inventory tracking coming soon</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule">
          <Card>
            <CardHeader>
              <CardTitle>Hygiene Check Schedule</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-8">
              <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Scheduled hygiene checks coming soon</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Hygiene;