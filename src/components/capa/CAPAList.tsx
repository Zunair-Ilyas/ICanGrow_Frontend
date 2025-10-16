import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Search, 
  Filter, 
  Eye, 
  Edit,
  User,
  Calendar,
  FileText,
  Target,
  Settings
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface CAPARecord {
  id: string;
  capa_number: string;
  capa_type: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  assigned_to?: string;
  created_by: string;
  target_completion_date?: string;
  actual_completion_date?: string;
  created_at: string;
  updated_at: string;
  corrective_action?: string;
  preventive_action?: string;
  effectiveness_check?: string;
  linked_deviation_id?: string;
  // Computed fields
  assignee?: { full_name: string };
  creator?: { full_name: string };
  linked_deviation?: { title: string; reference_number: string };
}

const getStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'open': return 'destructive';
    case 'in_progress': return 'default';
    case 'pending_verification': return 'secondary';
    case 'completed': return 'outline';
    case 'closed': return 'secondary';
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

const getTypeIcon = (type: string) => {
  switch (type?.toLowerCase()) {
    case 'corrective': return Target;
    case 'preventive': return Settings;
    default: return FileText;
  }
};

export const CAPAList = () => {
  const [records, setRecords] = useState<CAPARecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // Dummy CAPA data for demonstration
  const dummyCAPARecords: CAPARecord[] = [
    {
      id: '1',
      capa_number: 'CAPA-2024-001',
      capa_type: 'corrective',
      title: 'Temperature Control System Upgrade',
      description: 'Install backup cooling system to prevent temperature deviations in flowering rooms.',
      status: 'in_progress',
      priority: 'high',
      assigned_to: 'maintenance-lead-001',
      created_by: 'qa-manager-001',
      target_completion_date: '2024-02-15',
      created_at: '2024-01-15T10:30:00Z',
      updated_at: '2024-01-18T14:20:00Z',
      corrective_action: 'Install redundant HVAC system with automatic failover capability.',
      preventive_action: 'Implement daily HVAC system checks and monthly maintenance schedule.',
      linked_deviation_id: 'dev-001',
      assignee: { full_name: 'Mike Johnson' },
      creator: { full_name: 'Lisa Chen' },
      linked_deviation: { title: 'Temperature Deviation in Flowering Room', reference_number: 'DEV-2024-001A' }
    },
    {
      id: '2',
      capa_number: 'CAPA-2024-002',
      capa_type: 'preventive',
      title: 'Enhanced Staff Training Program',
      description: 'Develop comprehensive training program to prevent hygiene protocol violations.',
      status: 'open',
      priority: 'medium',
      assigned_to: 'hr-manager-001',
      created_by: 'packaging-lead-001',
      target_completion_date: '2024-03-01',
      created_at: '2024-01-14T16:45:00Z',
      updated_at: '2024-01-14T16:45:00Z',
      preventive_action: 'Create interactive training modules with regular competency assessments.',
      linked_deviation_id: 'dev-004',
      assignee: { full_name: 'Jennifer Lee' },
      creator: { full_name: 'Mark Davis' },
      linked_deviation: { title: 'Hygiene Protocol Violation', reference_number: 'DEV-2024-004D' }
    },
    {
      id: '3',
      capa_number: 'CAPA-2024-003',
      capa_type: 'corrective',
      title: 'Irrigation System Reliability Improvement',
      description: 'Upgrade irrigation control system to prevent equipment failures.',
      status: 'completed',
      priority: 'high',
      assigned_to: 'maintenance-001',
      created_by: 'grower-003',
      target_completion_date: '2024-01-20',
      actual_completion_date: '2024-01-19',
      created_at: '2024-01-08T17:00:00Z',
      updated_at: '2024-01-19T11:30:00Z',
      corrective_action: 'Replaced aging solenoid valves and installed monitoring sensors.',
      preventive_action: 'Establish predictive maintenance schedule based on sensor data.',
      effectiveness_check: 'System monitored for 7 days post-implementation. No failures detected.',
      linked_deviation_id: 'dev-003',
      assignee: { full_name: 'Dave Martinez' },
      creator: { full_name: 'Tom Brown' },
      linked_deviation: { title: 'Equipment Malfunction - Irrigation System', reference_number: 'DEV-2024-003C' }
    },
    {
      id: '4',
      capa_number: 'CAPA-2024-004',
      capa_type: 'preventive',
      title: 'CO2 Monitoring Enhancement',
      description: 'Install additional CO2 sensors and automated alerts to prevent deficiencies.',
      status: 'pending_verification',
      priority: 'low',
      assigned_to: 'env-tech-002',
      created_by: 'grower-001',
      target_completion_date: '2024-01-25',
      actual_completion_date: '2024-01-23',
      created_at: '2024-01-05T14:15:00Z',
      updated_at: '2024-01-23T09:45:00Z',
      corrective_action: 'Installed 4 additional CO2 sensors in growing areas.',
      preventive_action: 'Configure automated alerts when CO2 drops below 300ppm.',
      effectiveness_check: 'Pending 30-day monitoring period to verify alert system effectiveness.',
      linked_deviation_id: 'dev-005',
      assignee: { full_name: 'Alex Rodriguez' },
      creator: { full_name: 'John Smith' },
      linked_deviation: { title: 'CO2 Levels Below Threshold', reference_number: 'DEV-2024-005E' }
    }
  ];

  useEffect(() => {
    // Simulate loading and use dummy data
    setLoading(true);
    setTimeout(() => {
      setRecords(dummyCAPARecords);
      setLoading(false);
    }, 800);
  }, []);

  const filteredRecords = records.filter(record => {
    const matchesSearch = !searchTerm || 
      record.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.capa_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || record.priority === priorityFilter;
    const matchesType = typeFilter === 'all' || record.capa_type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesPriority && matchesType;
  });

  const getStatusStats = () => {
    const open = records.filter(r => r.status === 'open').length;
    const inProgress = records.filter(r => r.status === 'in_progress').length;
    const completed = records.filter(r => r.status === 'completed').length;
    const overdue = records.filter(r => 
      r.target_completion_date && 
      new Date(r.target_completion_date) < new Date() && 
      !r.actual_completion_date
    ).length;
    
    return { open, inProgress, completed, overdue, total: records.length };
  };

  const stats = getStatusStats();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>CAPA Records</CardTitle>
          <CardDescription>Corrective and Preventive Actions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Open CAPAs</p>
                <p className="text-2xl font-bold text-destructive">{stats.open}</p>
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
                <p className="text-2xl font-bold text-yellow-600">{stats.inProgress}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Overdue</p>
                <p className="text-2xl font-bold text-red-600">{stats.overdue}</p>
              </div>
              <Calendar className="h-8 w-8 text-red-600" />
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search CAPAs..."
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
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="pending_verification">Pending Verification</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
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

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="corrective">Corrective</SelectItem>
                <SelectItem value="preventive">Preventive</SelectItem>
              </SelectContent>
            </Select>

            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('');
                setPriorityFilter('');
                setTypeFilter('');
              }}
            >
              Clear All
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* CAPA Records Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>CAPA Records ({filteredRecords.length})</span>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertTriangle className="h-4 w-4" />
              {stats.open} open
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredRecords.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No CAPA records found</h3>
              <p className="text-muted-foreground">
                {records.length === 0 
                  ? "No CAPA records have been created yet." 
                  : "Try adjusting your filters to see more results."
                }
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>CAPA #</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Linked Deviation</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => {
                  const TypeIcon = getTypeIcon(record.capa_type);
                  const isOverdue = record.target_completion_date && 
                    new Date(record.target_completion_date) < new Date() && 
                    !record.actual_completion_date;
                  
                  return (
                    <TableRow key={record.id} className="hover:bg-muted/50">
                      <TableCell className="font-mono text-sm font-medium">
                        {record.capa_number}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <TypeIcon className="h-4 w-4" />
                          <Badge variant="outline">
                            {record.capa_type.charAt(0).toUpperCase() + record.capa_type.slice(1)}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          <span className="text-sm font-medium line-clamp-2">{record.title}</span>
                        </div>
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
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{record.assignee?.full_name || 'Unassigned'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {record.target_completion_date ? (
                          <div className="flex flex-col">
                            <span className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : ''}`}>
                              {format(new Date(record.target_completion_date), 'MMM dd, yyyy')}
                            </span>
                            {isOverdue && (
                              <span className="text-xs text-red-600">Overdue</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">No deadline</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {record.linked_deviation ? (
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">{record.linked_deviation.reference_number}</span>
                            <span className="text-xs text-muted-foreground truncate max-w-32">
                              {record.linked_deviation.title}
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">None</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" title="View Details">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" title="Edit CAPA">
                            <Edit className="h-4 w-4" />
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
      </Card>
    </div>
  );
};