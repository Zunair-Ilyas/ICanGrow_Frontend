import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { QMSService, DEFAULT_PAGE_LIMIT } from '@/services';
import { AlertTriangle, Users, Package, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

interface Recall {
  id: string;
  recall_number: string;
  product_names: string[];
  recall_type: string;
  severity: string;
  reason: string;
  description: string;
  date_initiated: string;
  status: string;
  affected_customers: number;
  units_recalled: number;
  units_recovered: number;
}

export const RecallsList = () => {
  const [recalls, setRecalls] = useState<Recall[]>([]);
  const [loading, setLoading] = useState(true);

  const qmsService = new QMSService();

  const fetchRecalls = async () => {
    try {
      const filters = {
        limit: DEFAULT_PAGE_LIMIT
      };

      const response = await qmsService.getRecalls(filters);
      const recalls = response.data;

      // Add computed fields
      const processedRecalls = recalls.map(recall => ({
        ...recall,
        recall_number: `REC-${format(new Date(recall.date_initiated), 'yyyy')}-${recall.id.slice(-4).toUpperCase()}`,
        product_names: recall.product_names || [],
        affected_customers: recall.affected_customers || 0,
        units_recalled: recall.units_recalled || 0,
        units_recovered: recall.units_recovered || 0,
      }));

      setRecalls(processedRecalls);
    } catch (error) {
      console.error('Error fetching recalls:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecalls();
  }, []);

  const getStatusBadge = (status: string) => {
    const statusMap = {
      active: { variant: 'destructive' as const, label: 'Active' },
      completed: { variant: 'default' as const, label: 'Completed' },
      cancelled: { variant: 'outline' as const, label: 'Cancelled' }
    };
    
    const statusInfo = statusMap[status as keyof typeof statusMap] || statusMap.active;
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  const getSeverityBadge = (severity: string) => {
    const severityMap = {
      low: { variant: 'outline' as const, label: 'Low' },
      medium: { variant: 'secondary' as const, label: 'Medium' },
      high: { variant: 'destructive' as const, label: 'High' }
    };
    
    const severityInfo = severityMap[severity as keyof typeof severityMap] || severityMap.medium;
    return <Badge variant={severityInfo.variant}>{severityInfo.label}</Badge>;
  };

  const getRecallTypeLabel = (type: string) => {
    const typeMap: { [key: string]: string } = {
      voluntary: 'Voluntary',
      regulatory: 'Regulatory',
      market_withdrawal: 'Market Withdrawal'
    };
    return typeMap[type] || type;
  };

  const getRecoveryPercentage = (recovered: number, recalled: number) => {
    if (recalled === 0) return 0;
    return Math.round((recovered / recalled) * 100);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Product Recalls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[1, 2].map(i => (
            <Skeleton key={i} className="h-20" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Product Recalls ({recalls.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Recall #</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Customers</TableHead>
                <TableHead>Recovery</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recalls.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No recalls recorded
                  </TableCell>
                </TableRow>
              ) : (
                recalls.map((recall) => {
                  const recoveryPercentage = getRecoveryPercentage(recall.units_recovered, recall.units_recalled);
                  
                  return (
                    <TableRow key={recall.id}>
                      <TableCell className="font-mono text-sm">
                        {recall.recall_number}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{recall.product_names.join(', ')}</div>
                          <div className="text-sm text-muted-foreground">{recall.reason}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {getRecallTypeLabel(recall.recall_type)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {getSeverityBadge(recall.severity)}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(recall.status)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>{recall.affected_customers}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {recall.units_recovered}/{recall.units_recalled} ({recoveryPercentage}%)
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {format(new Date(recall.date_initiated), 'MMM d, yyyy')}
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