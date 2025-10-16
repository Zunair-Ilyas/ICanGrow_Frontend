import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { QMSService, DEFAULT_PAGE_LIMIT } from '@/services';
import { AlertTriangle, Mail, Phone, User, Eye } from 'lucide-react';
import { format } from 'date-fns';

interface Complaint {
  id: string;
  complaint_number: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  product_name: string | null;
  complaint_type: string;
  severity: string;
  description: string;
  date_received: string;
  status: string;
  created_at: string;
}

export const ComplaintsList = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');

  const qmsService = new QMSService();

  const fetchComplaints = async () => {
    try {
      const filters = {
        q: searchTerm || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        priority: severityFilter !== 'all' ? severityFilter : undefined,
        limit: DEFAULT_PAGE_LIMIT
      };

      const response = await qmsService.getComplaints(filters);
      const complaints = response.data;

      // Add computed fields
      const processedComplaints = complaints.map(complaint => ({
        ...complaint,
        complaint_number: `COMP-${format(new Date(complaint.date_received), 'yyyy')}-${complaint.id.slice(-4).toUpperCase()}`,
      }));

      setComplaints(processedComplaints);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const getStatusBadge = (status: string) => {
    const statusMap = {
      open: { variant: 'destructive' as const, label: 'Open' },
      investigating: { variant: 'secondary' as const, label: 'Investigating' },
      resolved: { variant: 'default' as const, label: 'Resolved' },
      closed: { variant: 'outline' as const, label: 'Closed' }
    };
    
    const statusInfo = statusMap[status as keyof typeof statusMap] || statusMap.open;
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  const getSeverityBadge = (severity: string) => {
    const severityMap = {
      low: { variant: 'outline' as const, label: 'Low', icon: null },
      medium: { variant: 'secondary' as const, label: 'Medium', icon: null },
      high: { variant: 'destructive' as const, label: 'High', icon: AlertTriangle }
    };
    
    const severityInfo = severityMap[severity as keyof typeof severityMap] || severityMap.low;
    const IconComponent = severityInfo.icon;
    
    return (
      <Badge variant={severityInfo.variant} className="gap-1">
        {IconComponent && <IconComponent className="h-3 w-3" />}
        {severityInfo.label}
      </Badge>
    );
  };

  const getComplaintTypeLabel = (type: string) => {
    const typeMap: { [key: string]: string } = {
      quality: 'Quality Issue',
      packaging: 'Packaging',
      potency: 'Potency',
      contamination: 'Contamination',
      labeling: 'Labeling Error',
      other: 'Other'
    };
    return typeMap[type] || type;
  };

  const filteredComplaints = complaints.filter(complaint => {
    const matchesSearch = 
      complaint.complaint_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      complaint.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (complaint.product_name && complaint.product_name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || complaint.status === statusFilter;
    const matchesSeverity = severityFilter === 'all' || complaint.severity === severityFilter;
    
    return matchesSearch && matchesStatus && matchesSeverity;
  });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Complaints</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
          <div className="space-y-2">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          Complaints ({filteredComplaints.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <Input
            placeholder="Search complaints..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="investigating">Investigating</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severity</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Complaint #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredComplaints.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No complaints found
                  </TableCell>
                </TableRow>
              ) : (
                filteredComplaints.map((complaint) => (
                  <TableRow key={complaint.id}>
                    <TableCell className="font-mono text-sm">
                      {complaint.complaint_number}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium">{complaint.customer_name}</div>
                          <div className="text-sm text-muted-foreground flex items-center gap-2">
                            {complaint.customer_email && (
                              <span className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {complaint.customer_email}
                              </span>
                            )}
                            {complaint.customer_phone && (
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {complaint.customer_phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {complaint.product_name || 'Not specified'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {getComplaintTypeLabel(complaint.complaint_type)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {getSeverityBadge(complaint.severity)}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(complaint.status)}
                    </TableCell>
                    <TableCell>
                      {format(new Date(complaint.date_received), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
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