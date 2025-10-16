import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  FileText,
  ClipboardList,
  Search,
  Filter,
  Eye,
  Edit,
  Download
} from 'lucide-react';
import { QMSService, DEFAULT_PAGE_LIMIT } from '@/services';
import { format } from 'date-fns';

interface QMSRecord {
  id: string;
  record_type: string;
  title: string;
  status: string;
  severity?: string;
  batch_id?: string;
  stage_id?: string;
  created_by: string;
  assigned_to?: string;
  created_at: string;
  due_date?: string;
  reference_number: string;
  batches?: { name: string } | null;
  stages?: { display_name: string } | null;
  creator_profile?: { full_name: string } | null;
  assignee_profile?: { full_name: string } | null;
}

export const QMSRecordsList = () => {
  const [records, setRecords] = useState<QMSRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    fetchRecords();
  }, []);

  const qmsService = new QMSService();

  const fetchRecords = async () => {
    try {
      const filters = {
        q: searchTerm || undefined,
        record_type: typeFilter !== 'all' ? typeFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        limit: DEFAULT_PAGE_LIMIT
      };

      const response = await qmsService.getQMSRecords(filters);
      const records = response.data;

      // Add computed fields
      const processedRecords = records.map(record => ({
        ...record,
        reference_number: `QMS-${format(new Date(record.created_at), 'yyyy')}-${record.id.slice(-4).toUpperCase()}`,
        batches: record.batch_id ? { name: `Batch ${record.batch_id}` } : null,
        stages: record.stage_id ? { display_name: `Stage ${record.stage_id}` } : null,
        creator_profile: record.created_by ? { full_name: 'System User' } : null,
        assignee_profile: record.assigned_to ? { full_name: 'Assigned User' } : null,
      }));

      setRecords(processedRecords);
    } catch (error) {
      console.error('Error fetching QMS records:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRecordTypeIcon = (type: string) => {
    switch (type) {
      case 'inspection': return CheckCircle;
      case 'checklist': return ClipboardList;
      case 'deviation': return AlertTriangle;
      case 'corrective_action': return FileText;
      case 'preventive_action': return FileText;
      case 'audit_finding': return FileText;
      default: return ClipboardList;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      'open': 'destructive',
      'in_progress': 'secondary',
      'pending_review': 'outline',
      'approved': 'default',
      'completed': 'default',
      'closed': 'secondary',
      'rejected': 'destructive',
    };

    const colors: Record<string, string> = {
      'open': 'text-red-600',
      'in_progress': 'text-orange-600',
      'pending_review': 'text-blue-600',
      'approved': 'text-green-600',
      'completed': 'text-green-600',
      'closed': 'text-gray-600',
      'rejected': 'text-red-600',
    };

    return (
      <Badge variant={variants[status] || 'secondary'} className={colors[status]}>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getSeverityBadge = (severity?: string) => {
    if (!severity) return null;

    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      'low': 'secondary',
      'medium': 'outline',
      'high': 'destructive',
      'critical': 'destructive',
    };

    return (
      <Badge variant={variants[severity]} className="ml-2">
        {severity.toUpperCase()}
      </Badge>
    );
  };

  const filteredRecords = records.filter((record) => {
    const matchesSearch = searchTerm === '' || 
      record.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.reference_number.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
    const matchesType = typeFilter === 'all' || record.record_type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>QMS Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          QMS Records
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </CardTitle>
        <CardDescription>
          Manage all quality management system records
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search records..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="pending_review">Pending Review</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="inspection">Inspection</SelectItem>
              <SelectItem value="checklist">Checklist</SelectItem>
              <SelectItem value="deviation">Deviation</SelectItem>
              <SelectItem value="corrective_action">Corrective Action</SelectItem>
              <SelectItem value="preventive_action">Preventive Action</SelectItem>
              <SelectItem value="audit_finding">Audit Finding</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Records Table */}
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Batch/Stage</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    <div className="flex flex-col items-center gap-2">
                      <ClipboardList className="h-8 w-8 text-muted-foreground" />
                      <p className="text-muted-foreground">No QMS records found</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredRecords.map((record) => {
                  const TypeIcon = getRecordTypeIcon(record.record_type);
                  return (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">
                        {record.reference_number}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <TypeIcon className="h-4 w-4 text-primary" />
                          <span className="capitalize">
                            {record.record_type.replace('_', ' ')}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{record.title}</div>
                          {record.severity && getSeverityBadge(record.severity)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {record.batches?.name && (
                            <div>Batch: {record.batches.name}</div>
                          )}
                          {record.stages?.display_name && (
                            <div>Stage: {record.stages.display_name}</div>
                          )}
                          {!record.batches?.name && !record.stages?.display_name && (
                            <span className="text-muted-foreground">General</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(record.status)}
                      </TableCell>
                      <TableCell>
                        {record.assignee_profile?.full_name || (
                          <span className="text-muted-foreground">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{format(new Date(record.created_at), 'MMM dd, yyyy')}</div>
                          <div className="text-muted-foreground">
                            {record.creator_profile?.full_name}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {record.due_date ? (
                          <div className={`text-sm ${
                            new Date(record.due_date) < new Date() && record.status !== 'completed' 
                              ? 'text-red-600' : ''
                          }`}>
                            {format(new Date(record.due_date), 'MMM dd, yyyy')}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">No due date</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};