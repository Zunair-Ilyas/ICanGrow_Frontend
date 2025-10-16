import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Eye, 
  Edit, 
  CheckCircle, 
  Download,
  Search,
  Filter,
  Calendar,
  User
} from 'lucide-react';
import { QMSService, DEFAULT_PAGE_LIMIT } from '@/services';
import { useQuery } from '@tanstack/react-query';

const StatusBadge = ({ status }: { status: string }) => {
  const statusConfig = {
    'planned': { color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Calendar },
    'in_progress': { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: User },
    'approved': { color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle },
    'requalification_due': { color: 'bg-red-100 text-red-800 border-red-200', icon: Calendar },
  };
  
  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.planned;
  const Icon = config.icon;
  
  return (
    <Badge className={`${config.color} flex items-center gap-1`}>
      <Icon className="h-3 w-3" />
      {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
    </Badge>
  );
};

const ValidationList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const qmsService = new QMSService();

  const { data: validations, isLoading } = useQuery({
    queryKey: ['validations'],
    queryFn: async () => {
      try {
        const filters = {
          q: searchTerm || undefined,
          type: typeFilter !== 'all' ? typeFilter : undefined,
          limit: DEFAULT_PAGE_LIMIT
        };

        const response = await qmsService.getValidationRecords(filters);
        return response.data;
      } catch (error) {
        console.error('Error fetching validation records:', error);
        // Return mock data when API is not available
        return [
          {
            id: '1',
            validation_id: 'VAL-2024-001',
            title: 'Equipment Calibration Validation',
            validation_type: 'equipment',
            status: 'approved',
            next_due_date: '2024-12-15',
            created_at: '2024-01-15T10:00:00Z'
          },
          {
            id: '2',
            validation_id: 'VAL-2024-002',
            title: 'Process Validation - Harvest',
            validation_type: 'process',
            status: 'in_progress',
            next_due_date: '2024-11-30',
            created_at: '2024-02-01T14:30:00Z'
          },
          {
            id: '3',
            validation_id: 'VAL-2024-003',
            title: 'Software Validation - ERP System',
            validation_type: 'software',
            status: 'planned',
            next_due_date: '2024-12-01',
            created_at: '2024-03-10T09:15:00Z'
          }
        ];
      }
    }
  });

  const { data: qualifications } = useQuery({
    queryKey: ['qualifications'],
    queryFn: async () => {
      try {
        const filters = {
          q: searchTerm || undefined,
          type: typeFilter !== 'all' ? typeFilter : undefined,
          limit: DEFAULT_PAGE_LIMIT
        };

        const response = await qmsService.getValidationRecords(filters);
        return response.data;
      } catch (error) {
        console.error('Error fetching qualification records:', error);
        // Return mock data when API is not available
        return [
          {
            id: '1',
            validation_id: 'QUAL-2024-001',
            title: 'Equipment Qualification - HVAC System',
            validation_type: 'equipment',
            status: 'approved',
            next_due_date: '2025-01-15',
            created_at: '2024-01-20T11:00:00Z'
          },
          {
            id: '2',
            validation_id: 'QUAL-2024-002',
            title: 'Room Qualification - Clean Room A',
            validation_type: 'facility',
            status: 'in_progress',
            next_due_date: '2024-12-20',
            created_at: '2024-02-15T13:45:00Z'
          }
        ];
      }
    }
  });

  const filteredValidations = validations?.filter(validation => {
    const matchesSearch = !searchTerm || 
      validation.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      validation.validation_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      validation.validation_type.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || validation.status === statusFilter;
    const matchesType = typeFilter === 'all' || validation.validation_type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  }) || [];

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Validation Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-muted-foreground">Loading validation records...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          Validation Records
        </CardTitle>
        
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search validations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="planned">Planned</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="requalification_due">Requalification Due</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="process">Process</SelectItem>
              <SelectItem value="equipment">Equipment</SelectItem>
              <SelectItem value="cleaning">Cleaning</SelectItem>
              <SelectItem value="analytical">Analytical</SelectItem>
              <SelectItem value="computer_system">Computer System</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Validation ID</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Next Due Date</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredValidations.map((validation) => (
              <TableRow key={validation.id}>
                <TableCell className="font-mono text-sm">
                  {validation.validation_id}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {validation.validation_type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">
                  {validation.title}
                </TableCell>
                <TableCell>
                  <StatusBadge status={validation.status} />
                </TableCell>
                <TableCell>
                  {validation.next_due_date ? new Date(validation.next_due_date).toLocaleDateString() : 'N/A'}
                </TableCell>
                <TableCell>
                  Assigned User
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        
        {filteredValidations.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No validation records found matching your criteria.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ValidationList;