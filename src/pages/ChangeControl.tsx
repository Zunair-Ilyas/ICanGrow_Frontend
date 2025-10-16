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
  Users,
  Calendar,
  FileText,
  Download,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  ArrowRight,
  FileCheck
} from 'lucide-react';

interface ChangeRecord {
  id: string;
  change_id: string;
  title: string;
  description: string;
  change_type: string;
  status: string;
  priority: string;
  owner: string;
  requested_by: string;
  date_requested: string;
  date_approved?: string;
  date_implemented?: string;
  effective_date?: string;
  impact_assessment: string;
  approval_workflow: string[];
  linked_sops: string[];
  linked_equipment: string[];
}

const getStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'approved': return 'secondary';
    case 'pending_review': return 'default';
    case 'rejected': return 'destructive';
    case 'implemented': return 'outline';
    case 'draft': return 'outline';
    default: return 'outline';
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority?.toLowerCase()) {
    case 'high': return 'destructive';
    case 'medium': return 'default';
    case 'low': return 'secondary';
    default: return 'outline';
  }
};

const ChangeControl = () => {
  const [records, setRecords] = useState<ChangeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('');

  // Mock data for now
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      const mockData: ChangeRecord[] = [
        {
          id: '1',
          change_id: 'CHG-2024-001',
          title: 'Update Environmental Monitoring SOP',
          description: 'Revision to include new CO2 monitoring requirements',
          change_type: 'SOP Update',
          status: 'pending_review',
          priority: 'medium',
          owner: 'Jane Doe',
          requested_by: 'John Smith',
          date_requested: '2024-01-15',
          impact_assessment: 'Medium - affects daily monitoring procedures',
          approval_workflow: ['QA Manager', 'Operations Manager', 'Site Director'],
          linked_sops: ['SOP-ENV-001'],
          linked_equipment: []
        },
        {
          id: '2',
          change_id: 'CHG-2024-002',
          title: 'New Packaging Equipment Installation',
          description: 'Installation of automated packaging line',
          change_type: 'Equipment',
          status: 'approved',
          priority: 'high',
          owner: 'Mike Wilson',
          requested_by: 'Sarah Johnson',
          date_requested: '2024-01-10',
          date_approved: '2024-01-18',
          effective_date: '2024-02-01',
          impact_assessment: 'High - major process change affecting packaging operations',
          approval_workflow: ['Engineering', 'QA Manager', 'Operations Manager'],
          linked_sops: ['SOP-PKG-001', 'SOP-PKG-002'],
          linked_equipment: ['PKG-LINE-01']
        },
        {
          id: '3',
          change_id: 'CHG-2024-003',
          title: 'Update Hygiene Checklist',
          description: 'Add new PPE requirements for processing area',
          change_type: 'Process',
          status: 'implemented',
          priority: 'low',
          owner: 'Lisa Chen',
          requested_by: 'Mike Wilson',
          date_requested: '2024-01-05',
          date_approved: '2024-01-12',
          date_implemented: '2024-01-20',
          effective_date: '2024-01-20',
          impact_assessment: 'Low - minor addition to existing checklist',
          approval_workflow: ['QA Manager'],
          linked_sops: ['SOP-HYG-001'],
          linked_equipment: []
        }
      ];
      setRecords(mockData);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredRecords = records.filter(record => {
    const matchesSearch = !searchTerm || 
      record.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.change_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || record.status === statusFilter;
    const matchesType = !typeFilter || record.change_type === typeFilter;
    const matchesPriority = !priorityFilter || record.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesType && matchesPriority;
  });

  const getChangeStats = () => {
    const pending = records.filter(r => r.status === 'pending_review').length;
    const approved = records.filter(r => r.status === 'approved').length;
    const implemented = records.filter(r => r.status === 'implemented').length;
    const rejected = records.filter(r => r.status === 'rejected').length;
    
    return { pending, approved, implemented, rejected, total: records.length };
  };

  const stats = getChangeStats();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Change Control</h1>
            <p className="text-muted-foreground">Manage changes to SOPs, equipment, and processes</p>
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
          <h1 className="text-3xl font-bold text-foreground">Change Control</h1>
          <p className="text-muted-foreground">
            Manage changes to SOPs, equipment, and processes with approval workflows
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Changes
          </Button>
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Change Report
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Propose Change
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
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
                <p className="text-sm font-medium text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Implemented</p>
                <p className="text-2xl font-bold text-blue-600">{stats.implemented}</p>
              </div>
              <FileCheck className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rejected</p>
                <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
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
                placeholder="Search changes..."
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
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="pending_review">Pending Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="implemented">Implemented</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="SOP Update">SOP Update</SelectItem>
                <SelectItem value="Equipment">Equipment</SelectItem>
                <SelectItem value="Process">Process</SelectItem>
                <SelectItem value="System">System</SelectItem>
                <SelectItem value="Policy">Policy</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Priorities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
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
                setTypeFilter('');
                setPriorityFilter('');
              }}
            >
              Clear All
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Change Control Records */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Change Requests ({filteredRecords.length})</span>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Settings className="h-4 w-4" />
              {stats.pending} pending review
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Change ID</TableHead>
                <TableHead>Title & Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Approval Progress</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.map((record) => (
                <TableRow key={record.id} className="hover:bg-muted/50">
                  <TableCell className="font-mono text-sm font-medium">
                    {record.change_id}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col max-w-xs">
                      <span className="text-sm font-medium truncate">{record.title}</span>
                      <Badge variant="outline" className="text-xs w-fit mt-1">
                        {record.change_type}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground max-w-md truncate block">
                      {record.description}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getPriorityColor(record.priority) as any}>
                      {record.priority.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(record.status) as any}>
                      {record.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{record.owner}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col text-xs">
                      <span>Requested: {format(new Date(record.date_requested), 'MMM dd')}</span>
                      {record.date_approved && (
                        <span className="text-green-600">Approved: {format(new Date(record.date_approved), 'MMM dd')}</span>
                      )}
                      {record.effective_date && (
                        <span className="text-blue-600">Effective: {format(new Date(record.effective_date), 'MMM dd')}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {record.approval_workflow.map((step, index) => (
                        <div key={index} className="flex items-center gap-1">
                          <div className={`w-2 h-2 rounded-full ${
                            record.status === 'implemented' ? 'bg-green-500' :
                            record.status === 'approved' && index < record.approval_workflow.length - 1 ? 'bg-green-500' :
                            record.status === 'pending_review' && index === 0 ? 'bg-yellow-500' :
                            'bg-gray-300'
                          }`} />
                          {index < record.approval_workflow.length - 1 && (
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                          )}
                        </div>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" title="View Details">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" title="Edit Change">
                        <Edit className="h-4 w-4" />
                      </Button>
                      {record.status === 'pending_review' && (
                        <Button variant="ghost" size="sm" title="Approve">
                          <CheckCircle2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ChangeControl;