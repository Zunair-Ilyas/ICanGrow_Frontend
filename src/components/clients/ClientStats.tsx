import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, UserCheck, UserPlus, AlertTriangle } from 'lucide-react';
import { ClientsService, ClientStats } from '@/services';

export const ClientStats = () => {
  const [stats, setStats] = useState<ClientStats | null>(null);
  const [loading, setLoading] = useState(true);
  const clientsService = new ClientsService();

  const fetchStats = async () => {
    try {
      setLoading(true);

      // Get client statistics from API
      const statsData = await clientsService.getClientStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching client stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardContent className="flex items-center justify-center py-8">
              <div className="text-muted-foreground">Loading...</div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const statCards = [
    {
      title: 'Total Clients',
      value: stats.total_clients,
      icon: Users,
      description: 'All registered clients',
      className: 'text-primary',
    },
    {
      title: 'Active Clients',
      value: stats.active_clients,
      icon: UserCheck,
      description: 'Ready for business',
      className: 'text-green-600',
    },
    {
      title: 'Prospects',
      value: stats.prospect_clients,
      icon: UserPlus,
      description: 'Potential customers',
      className: 'text-blue-600',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <Icon className={`h-4 w-4 ${stat.className}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
              
              {/* Additional context */}
              {stat.title === 'Active Clients' && stats.archived_clients > 0 && (
                <div className="mt-2">
                  <Badge variant="outline" className="text-xs">
                    {stats.archived_clients} archived
                  </Badge>
                </div>
              )}
              
              {stat.title === 'Prospects' && stats.prospect_clients > 0 && (
                <div className="mt-2">
                  <Badge variant="secondary" className="text-xs">
                    Conversion opportunity
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
      
      {/* Summary insights */}
      <Card className="md:col-span-3">
        <CardHeader>
          <CardTitle className="text-base">Client Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="text-center">
              <div className="text-lg font-semibold">
                {stats.total_clients > 0 
                  ? Math.round((stats.active_clients / stats.total_clients) * 100)
                  : 0}%
              </div>
              <div className="text-sm text-muted-foreground">Active Rate</div>
            </div>
            
            <div className="text-center">
              <div className="text-lg font-semibold">
                {stats.total_clients > 0 
                  ? Math.round((stats.prospect_clients / stats.total_clients) * 100)
                  : 0}%
              </div>
              <div className="text-sm text-muted-foreground">Prospect Rate</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};