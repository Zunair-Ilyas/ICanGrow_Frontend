import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { QMSService } from '@/services';  
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Eye, Download, CheckCircle, XCircle, MoreHorizontal, Search, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface COARecord {
  id: string;
  batch_id: string;
  strain: string;
  lab_name: string;
  test_date: string;
  visibility: string;
  notes?: string;
  uploaded_by: string;
  created_at: string;
  file_url?: string;
}

interface COAListProps {
  onViewCOA: (coa: COARecord) => void;
  onEditCOA: (coa: COARecord) => void;
}

export const COAList = ({ onViewCOA, onEditCOA }: COAListProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const qmsService = new QMSService();

  const { data: coaRecords, isLoading } = useQuery({
    queryKey: ['coa-records'],
    queryFn: async () => {
      try {
        const response = await qmsService.getCOARecords({
          limit: 50
        });
        return response.data;
      } catch (error) {
        console.error('Error fetching COA records:', error);
        return [];
      }
    }
  });

  const filteredRecords = coaRecords?.filter(record => {
    const matchesSearch = 
      record.batch_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.strain.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.lab_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || record.visibility === statusFilter;
    
    return matchesSearch && matchesStatus;
  }) || [];

  const getStatusBadge = (visibility: string) => {
    switch (visibility) {
      case 'public':
        return <Badge variant="default">Approved</Badge>;
      case 'internal':
        return <Badge variant="secondary">Pending</Badge>;
      default:
        return <Badge variant="outline">Draft</Badge>;
    }
  };

  const handleVerify = async (coaId: string, status: 'approved' | 'rejected') => {
    // This would update the COA status in the database
    console.log(`Verifying COA ${coaId} as ${status}`);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>COA Records</CardTitle>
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
    <Card>
      <CardHeader>
        <CardTitle>COA Records</CardTitle>
        <div className="flex gap-4 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search by batch, strain, or lab..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Status: {statusFilter === 'all' ? 'All' : statusFilter}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter('all')}>
                All Statuses
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter('public')}>
                Approved
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter('internal')}>
                Pending
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batch ID</TableHead>
                <TableHead>Strain</TableHead>
                <TableHead>Lab Name</TableHead>
                <TableHead>Test Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No COA records found
                  </TableCell>
                </TableRow>
              ) : (
                filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.batch_id}</TableCell>
                    <TableCell>{record.strain}</TableCell>
                    <TableCell>{record.lab_name}</TableCell>
                    <TableCell>
                      {new Date(record.test_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{getStatusBadge(record.visibility)}</TableCell>
                    <TableCell>
                      {new Date(record.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onViewCOA(record)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onEditCOA(record)}>
                            <Eye className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          {record.visibility === 'internal' && (
                            <>
                              <DropdownMenuItem 
                                onClick={() => handleVerify(record.id, 'approved')}
                                className="text-green-600"
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Approve
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleVerify(record.id, 'rejected')}
                                className="text-red-600"
                              >
                                <XCircle className="h-4 w-4 mr-2" />
                                Reject
                              </DropdownMenuItem>
                            </>
                          )}
                          <DropdownMenuItem>
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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