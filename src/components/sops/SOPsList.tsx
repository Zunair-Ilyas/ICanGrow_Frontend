import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { QMSService, SOP, DEFAULT_PAGE_LIMIT } from '@/services';
import { usePagination } from '@/hooks/usePagination';
import { TablePagination } from '@/components/ui/table-pagination';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Eye, 
  Edit, 
  Upload, 
  Archive, 
  FileText,
  Search 
} from 'lucide-react';
import { format } from 'date-fns';

export const SOPsList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const navigate = useNavigate();
  const qmsService = new QMSService();

  // Pagination hook
  const pagination = usePagination({
    initialPage: 1,
    initialLimit: 20,
    total: 0,
  });

  const { data: sopsData, isLoading } = useQuery({
    queryKey: ['sops', searchTerm, statusFilter, categoryFilter, pagination.pagination.page, pagination.pagination.limit],
    queryFn: async () => {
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
      
      if (categoryFilter && categoryFilter !== 'all') {
        filters.category = categoryFilter;
      }
      
      const response = await qmsService.getSOPs(filters);
      pagination.setTotal(response.total);
      return response.data;
    },
  });

  const sops = sopsData || [];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      draft: "secondary",
      review: "outline",
      approved: "default",
      active: "default",
      archived: "destructive"
    };
    return <Badge variant={variants[status] || "secondary"}>{status.toUpperCase()}</Badge>;
  };

  const handleAction = (action: string, sopId: string) => {
    switch (action) {
      case 'view':
        navigate(`/sops/${sopId}`);
        break;
      case 'edit':
        // TODO: Open edit dialog
        console.log(`Edit SOP: ${sopId}`);
        break;
      case 'upload':
        // TODO: Open file upload dialog
        console.log(`Upload new version for SOP: ${sopId}`);
        break;
      case 'archive':
        // TODO: Archive SOP
        console.log(`Archive SOP: ${sopId}`);
        break;
      default:
        console.log(`Unknown action: ${action} on SOP: ${sopId}`);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <div className="animate-spin h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground mt-2">Loading SOPs...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <FileText className="mr-2 h-5 w-5" />
          Document Control
        </CardTitle>
        <div className="flex gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search SOPs by title or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="review">Under Review</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="cultivation">Cultivation</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="quality">Quality Control</SelectItem>
              <SelectItem value="safety">Safety</SelectItem>
              <SelectItem value="environmental">Environmental</SelectItem>
              <SelectItem value="administrative">Administrative</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {!sops || sops.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No SOPs found</p>
            <p className="text-sm text-muted-foreground">Create your first SOP to get started</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Effective Date</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Review Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sops.map((sop) => (
                <TableRow key={sop.id}>
                  <TableCell className="font-medium">{sop.sop_number}</TableCell>
                  <TableCell>{sop.title}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {sop.category}
                    </Badge>
                  </TableCell>
                  <TableCell>{sop.version}</TableCell>
                  <TableCell>{getStatusBadge(sop.status)}</TableCell>
                  <TableCell>
                    {sop.effective_date ? format(new Date(sop.effective_date), 'MMM dd, yyyy') : '-'}
                  </TableCell>
                  <TableCell>
                    {/* TODO: Display owner name from profiles table */}
                    Owner Name
                  </TableCell>
                  <TableCell>
                    {sop.review_date ? format(new Date(sop.review_date), 'MMM dd, yyyy') : '-'}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleAction('view', sop.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleAction('edit', sop.id)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleAction('upload', sop.id)}
                      >
                        <Upload className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleAction('archive', sop.id)}
                      >
                        <Archive className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
      
      {/* Pagination */}
      <TablePagination pagination={pagination} />
    </Card>
  );
};