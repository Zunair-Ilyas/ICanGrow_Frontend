import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  AlertTriangle, 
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
  XCircle,
  AlertCircle
} from 'lucide-react';
import { QMSService, Deviation, DEFAULT_PAGE_LIMIT } from '@/services';
import { Skeleton } from '@/components/ui/skeleton';
import { CreateDeviationDialog } from './CreateDeviationDialog';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { usePagination } from '@/hooks/usePagination';
import { TablePagination } from '@/components/ui/table-pagination';
import { useNavigate } from 'react-router-dom';

interface DeviationRecord {
  id: string;
  title: string;
  description?: string;
  status: string;
  severity: string;
  batch_id?: string;
  stage_id?: string;
  assignee?: string;
  reported_by: string;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
  occurred_at?: string;
  root_cause?: string;
  corrective_action?: string;
  preventive_action?: string;
  auto_generated: boolean;
  // Computed fields
  reference_number?: string;
  due_date?: string;
  data?: any;
  // Joined fields
  batch?: { name: string; strain: string } | null;
  stage?: { name: string } | null;
  assignee_profile?: { full_name: string } | null;
  creator?: { full_name: string } | null;
}

const getSeverityColor = (severity: string) => {
  switch (severity?.toLowerCase()) {
    case 'critical': return 'destructive'; // Critical (Red)
    case 'high': return 'destructive'; // High (Red)
    case 'medium': return 'default'; // Medium (Orange)  
    case 'low': return 'secondary'; // Low (Yellow)
    default: return 'outline';
  }
};

const getSeverityIcon = (severity: string) => {
  switch (severity?.toLowerCase()) {
    case 'critical': return XCircle;
    case 'high': return XCircle;
    case 'medium': return AlertCircle;
    case 'low': return AlertTriangle;
    default: return AlertTriangle;
  }
};

const getStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'open': return 'destructive';
    case 'in_progress': return 'default'; 
    case 'resolved': return 'secondary';
    case 'closed': return 'outline';
    default: return 'outline';
  }
};

const getStatusIcon = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'open': return AlertTriangle;
    case 'in_progress': return Clock;
    case 'resolved': return CheckCircle2;
    case 'closed': return CheckCircle2;
    default: return AlertTriangle;
  }
};

export const DeviationsList = () => {
  const [records, setRecords] = useState<DeviationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const { user } = useAuth();
  const navigate = useNavigate();

  // Pagination hook
  const pagination = usePagination({
    initialPage: 1,
    initialLimit: 20,
    total: 0,
  });

  // Dummy deviation data for demonstration
  const dummyDeviations: DeviationRecord[] = [
    {
      id: '1',
      title: 'Temperature Deviation in Flowering Room',
      description: 'Temperature exceeded maximum threshold of 26°C for 2 hours during overnight period.',
      status: 'open',
      severity: 'high',
      batch_id: 'batch-001',
      stage_id: 'stage-003',
      assignee: 'env-tech-001',
      reported_by: 'grower-001',
      created_at: '2024-01-15T08:30:00Z',
      updated_at: '2024-01-15T08:30:00Z',
      occurred_at: '2024-01-15T02:15:00Z',
      auto_generated: true,
      reference_number: 'DEV-2024-001A',
      due_date: '2024-01-22T08:30:00Z',
      data: { category: 'Environmental' },
      batch: { name: 'BTC-2024-001', strain: 'Purple Haze' },
      stage: { name: 'Flowering' },
      assignee_profile: { full_name: 'Mike Johnson' },
      creator: { full_name: 'John Smith' }
    },
    {
      id: '2',
      title: 'Incomplete Daily Log Entry',
      description: 'Missing plant count data for 3 consecutive days in vegetative stage.',
      status: 'in_progress',
      severity: 'medium',
      batch_id: 'batch-002',
      stage_id: 'stage-002',
      assignee: 'grower-002',
      reported_by: 'qa-manager-001',
      created_at: '2024-01-12T14:20:00Z',
      updated_at: '2024-01-14T10:15:00Z',
      occurred_at: '2024-01-10T00:00:00Z',
      auto_generated: false,
      reference_number: 'DEV-2024-002B',
      due_date: '2024-01-19T14:20:00Z',
      data: { category: 'Documentation' },
      batch: { name: 'BTC-2024-002', strain: 'Blue Dream' },
      stage: { name: 'Vegetative' },
      assignee_profile: { full_name: 'Sarah Wilson' },
      creator: { full_name: 'Lisa Chen' }
    },
    {
      id: '3',
      title: 'Equipment Malfunction - Irrigation System',
      description: 'Automated watering system failed to activate for Zone B plants for 6 hours.',
      status: 'resolved',
      severity: 'high',
      batch_id: 'batch-003',
      stage_id: 'stage-002',
      assignee: 'maintenance-001',
      reported_by: 'grower-003',
      created_at: '2024-01-08T16:45:00Z',
      updated_at: '2024-01-10T09:30:00Z',
      resolved_at: '2024-01-10T09:30:00Z',
      occurred_at: '2024-01-08T10:00:00Z',
      auto_generated: true,
      corrective_action: 'Replaced faulty solenoid valve. System tested and operational.',
      preventive_action: 'Implement weekly irrigation system checks.',
      reference_number: 'DEV-2024-003C',
      due_date: null,
      data: { category: 'Equipment' },
      batch: { name: 'BTC-2024-003', strain: 'Northern Lights' },
      stage: { name: 'Vegetative' },
      assignee_profile: { full_name: 'Dave Martinez' },
      creator: { full_name: 'Tom Brown' }
    },
    {
      id: '4',
      title: 'Hygiene Protocol Violation',
      description: 'Staff member entered processing area without proper PPE during packaging.',
      status: 'open',
      severity: 'medium',
      batch_id: 'batch-004',
      stage_id: 'stage-005',
      assignee: 'hr-manager-001',
      reported_by: 'packaging-lead-001',
      created_at: '2024-01-14T11:15:00Z',
      updated_at: '2024-01-14T11:15:00Z',
      occurred_at: '2024-01-14T10:30:00Z',
      auto_generated: false,
      reference_number: 'DEV-2024-004D',
      due_date: '2024-01-21T11:15:00Z',
      data: { category: 'Personnel' },
      batch: { name: 'BTC-2024-004', strain: 'OG Kush' },
      stage: { name: 'Packaging' },
      assignee_profile: { full_name: 'Jennifer Lee' },
      creator: { full_name: 'Mark Davis' }
    },
    {
      id: '5',
      title: 'CO2 Levels Below Threshold',
      description: 'CO2 concentration dropped to 200ppm for 4 hours during photosynthesis period.',
      status: 'closed',
      severity: 'low',
      batch_id: 'batch-005',
      stage_id: 'stage-003',
      assignee: 'env-tech-002',
      reported_by: 'grower-001',
      created_at: '2024-01-05T13:00:00Z',
      updated_at: '2024-01-07T15:45:00Z',
      resolved_at: '2024-01-07T15:45:00Z',
      occurred_at: '2024-01-05T09:00:00Z',
      auto_generated: true,
      corrective_action: 'Adjusted CO2 injection system. Levels restored to optimal range.',
      reference_number: 'DEV-2024-005E',
      due_date: null,
      data: { category: 'Environmental' },
      batch: { name: 'BTC-2024-005', strain: 'White Widow' },
      stage: { name: 'Flowering' },
      assignee_profile: { full_name: 'Alex Rodriguez' },
      creator: { full_name: 'John Smith' }
    }
  ];

  const qmsService = new QMSService();

  const fetchDeviations = async () => {
    try {
      setLoading(true);
      
      const filters: any = {
        page: pagination.pagination.page,
        limit: pagination.pagination.limit
      };
      
      // Only add filters if they have valid values
      if (searchTerm && searchTerm.trim()) {
        filters.q = searchTerm.trim();
      }
      
      if (statusFilter && statusFilter !== 'all') {
        filters.status = statusFilter;
      }
      
      if (severityFilter && severityFilter !== 'all') {
        filters.severity = severityFilter;
      }

      const response = await qmsService.getDeviations(filters);
      const deviations = response.data;

      // Add computed fields to the real data
      const processedRecords = deviations.map(record => ({
        ...record,
        reference_number: `DEV-${format(new Date(record.created_at), 'yyyy')}-${record.id.slice(-4).toUpperCase()}`,
        due_date: record.resolved_at ? null : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        data: { category: 'General' },
        batch: null, // No join data available
        stage: null, // No join data available  
        assignee_profile: null, // No join data available
        creator: null, // No join data available
      }));

      setRecords(processedRecords);
      pagination.setTotal(response.total);
    } catch (error) {
      console.error('Error fetching deviations:', error);
      // Fallback to dummy data on error
      setRecords(dummyDeviations);
      toast.error('Failed to load deviations, showing sample data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeviations();
  }, [pagination.pagination.page, pagination.pagination.limit, searchTerm, statusFilter, severityFilter]);

  const filteredRecords = records.filter(record => {
    const matchesSearch = !searchTerm || 
      record.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.reference_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || record.status === statusFilter;
    const matchesSeverity = !severityFilter || record.severity === severityFilter;
    const matchesCategory = !categoryFilter || record.data?.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesSeverity && matchesCategory;
  });

  const handleCAPANavigation = (deviationId: string) => {
    // Navigate to the deviations page with CAPA tab active
    navigate('/deviations?tab=capa');
    toast({
      title: "CAPA Management",
      description: "Navigate to CAPA tab to create corrective/preventive actions for this deviation.",
    });
  };

  const getAgeStatus = (createdAt: string, dueDate?: string) => {
    const now = new Date();
    const created = new Date(createdAt);
    const due = dueDate ? new Date(dueDate) : null;
    
    if (due && due < now) {
      const daysOverdue = Math.floor((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
      return { text: `${daysOverdue}d overdue`, color: 'text-red-600' };
    }
    
    const daysAge = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
    return { text: `${daysAge}d old`, color: 'text-muted-foreground' };
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Deviations & CAPA</h1>
            <p className="text-muted-foreground">GMP-compliant deviation tracking and corrective actions</p>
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
          <h1 className="text-3xl font-bold text-foreground">Deviations & CAPA</h1>
          <p className="text-muted-foreground">
            GMP-compliant deviation tracking and corrective/preventive actions
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Import CSV
          </Button>
          <CreateDeviationDialog />
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Open Deviations</p>
                <p className="text-2xl font-bold text-destructive">
                  {filteredRecords.filter(r => r.status === 'open').length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {filteredRecords.filter(r => r.status === 'in_progress').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Critical Severity</p>
                <p className="text-2xl font-bold text-red-600">
                  {filteredRecords.filter(r => r.severity === 'high').length}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Closed This Month</p>
                <p className="text-2xl font-bold text-green-600">
                  {filteredRecords.filter(r => r.status === 'closed').length}
                </p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search deviations..."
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
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In Investigation</SelectItem>
                  <SelectItem value="resolved">Waiting Verification</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Severities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Environmental">Environmental</SelectItem>
                  <SelectItem value="Process">Process</SelectItem>
                  <SelectItem value="Equipment">Equipment</SelectItem>
                  <SelectItem value="Safety">Safety</SelectItem>
                  <SelectItem value="Personnel">Personnel</SelectItem>
                  <SelectItem value="Documentation">Documentation</SelectItem>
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
                  setSeverityFilter('');
                  setCategoryFilter('');
                }}
              >
                Clear All
              </Button>
            </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Deviations ({filteredRecords.length})</span>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertTriangle className="h-4 w-4" />
              {filteredRecords.filter(r => r.status === 'open').length} open
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredRecords.length === 0 ? (
            <div className="text-center py-8">
              <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No deviations found</h3>
              <p className="text-muted-foreground">
                {records.length === 0 
                  ? "No deviations have been created yet." 
                  : "Try adjusting your filters to see more results."
                }
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference #</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Batch • Stage</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Title & Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Age/Due Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => {
                  const ageStatus = getAgeStatus(record.created_at, record.due_date);
                  const SeverityIcon = getSeverityIcon(record.severity);
                  const StatusIcon = getStatusIcon(record.status);
                  
                   // Generate GMP reference number format
                   const refNumber = record.reference_number || `DEV-${format(new Date(record.created_at), 'yyyy')}-${record.id.slice(-4).toUpperCase()}`;
                  
                  return (
                    <TableRow key={record.id} className="hover:bg-muted/50">
                      <TableCell className="font-mono text-sm font-medium">
                        {refNumber}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">
                            {format(new Date(record.created_at), 'MMM dd, yyyy')}
                          </span>
                           <span className="text-xs text-muted-foreground">
                             {record.creator?.full_name || 'System'}
                           </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {record.batch ? (
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">{record.batch.name}</span>
                            <span className="text-xs text-muted-foreground">
                              {record.batch.strain} • {record.stage?.name || 'No stage'}
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">General QMS</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <SeverityIcon className="h-4 w-4" />
                          <Badge variant={getSeverityColor(record.severity) as any}>
                            {record.severity === 'critical' ? 'Critical' : 
                             record.severity === 'high' ? 'High' : 
                             record.severity === 'medium' ? 'Medium' : 'Low'}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col max-w-xs">
                          <span className="text-sm font-medium truncate">{record.title}</span>
                          {record.data?.category && (
                            <Badge variant="outline" className="text-xs w-fit mt-1">
                              {record.data.category}
                            </Badge>
                          )}
                          {record.description && (
                            <span className="text-xs text-muted-foreground truncate mt-1">
                              {record.description}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <StatusIcon className="h-4 w-4" />
                          <Badge variant={getStatusColor(record.status) as any}>
                            {record.status === 'in_progress' ? 'In Investigation' : 
                             record.status === 'resolved' ? 'Waiting Verification' :
                             record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                         <div className="flex items-center gap-2">
                           <Users className="h-4 w-4 text-muted-foreground" />
                           {record.assignee_profile?.full_name || (
                             <span className="text-muted-foreground">Unassigned</span>
                           )}
                         </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className={`text-sm font-medium ${ageStatus.color}`}>
                            {ageStatus.text}
                          </span>
                          {record.due_date && (
                            <span className="text-xs text-muted-foreground">
                              Due: {format(new Date(record.due_date), 'MMM dd')}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" title="View Details">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" title="Edit Deviation">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" title="Assign User">
                            <Users className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            title="Add CAPA"
                            onClick={() => handleCAPANavigation(record.id)}
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
        
        {/* Pagination */}
        <TablePagination pagination={pagination} />
      </Card>
    </div>
  );
};