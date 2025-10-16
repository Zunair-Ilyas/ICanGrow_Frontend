import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Shield, 
  Calendar, 
  List, 
  BarChart3, 
  Plus,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { auditsApi } from '@/services/auditsApi';
import AuditCalendar from '@/components/audits/AuditCalendar';
import AuditList from '@/components/audits/AuditList';
import AuditDetail from '@/components/audits/AuditDetail';
import ScheduleAuditDialog from '@/components/audits/ScheduleAuditDialog';

type DatabaseAudit = {
  id: string;
  audit_number: string;
  title: string;
  type: string;
  scheduled_date: string | null;
  completed_date: string | null;
  status: string;
  location: string | null;
  auditor: string;
  findings_count: number | null;
  open_findings: number | null;
  scope: string | null;
  notes: string | null;
  documents: string[] | null;
  linked_deviation_ids: string[] | null;
  linked_capa_ids: string[] | null;
  created_at: string;
  created_by: string;
};

interface Audit {
  id: string;
  audit_number: string;
  title: string;
  type: 'internal' | 'external';
  scheduled_date: string;
  completed_date?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  location: string;
  auditor: string;
  findings_count: number;
  open_findings: number;
  scope?: string;
  notes?: string;
  documents?: string[];
  linked_deviation_ids?: string[];
  linked_capa_ids?: string[];
  created_at: string;
  created_by: string;
}

const Audits = () => {
  const [audits, setAudits] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAudit, setSelectedAudit] = useState<Audit | null>(null);
  const [auditDetailOpen, setAuditDetailOpen] = useState(false);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const { toast } = useToast();

  useEffect(() => {
    fetchAudits();
  }, []);

  const fetchAudits = async () => {
    try {
      const response = await auditsApi.getAudits();
      setAudits(response.data || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch audits',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleAudit = async (formData: any) => {
    try {
      const response = await auditsApi.createAudit({
        title: formData.title,
        type: formData.type,
        scheduled_date: formData.scheduled_date.toISOString().split('T')[0],
        auditor: formData.auditor,
        description: formData.notes || undefined,
        scope: formData.scope || undefined,
      });

      setAudits(prev => [response.data, ...prev]);
      setScheduleDialogOpen(false);
      
      toast({
        title: 'Success',
        description: 'Audit scheduled successfully',
      });
    } catch (error) {
      console.error('Audit creation error:', error);
      toast({
        title: 'Error',
        description: 'Failed to schedule audit',
        variant: 'destructive',
      });
    }
  };

  const handleAuditClick = (audit: Audit) => {
    setSelectedAudit(audit);
    setAuditDetailOpen(true);
  };

  // Calculate metrics
  const totalAudits = audits.length;
  const scheduledAudits = audits.filter(a => a.status === 'scheduled').length;
  const completedAudits = audits.filter(a => a.status === 'completed').length;
  const openFindings = audits.reduce((sum, audit) => sum + audit.open_findings, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Audits & Inspections</h1>
          <p className="text-muted-foreground">
            Internal and external audit scheduling, execution, and compliance tracking
          </p>
        </div>
        <Button onClick={() => setScheduleDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Schedule Audit
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="calendar" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Calendar
          </TabsTrigger>
          <TabsTrigger value="list" className="flex items-center gap-2">
            <List className="h-4 w-4" />
            Audit List
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Audits</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalAudits}</div>
                <p className="text-xs text-muted-foreground">
                  All time audit records
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
                <Clock className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{scheduledAudits}</div>
                <p className="text-xs text-muted-foreground">
                  Upcoming audits
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedAudits}</div>
                <p className="text-xs text-muted-foreground">
                  Finished audits
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Open Findings</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{openFindings}</div>
                <p className="text-xs text-muted-foreground">
                  Requiring action
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Audits</CardTitle>
              </CardHeader>
              <CardContent>
                {audits.slice(0, 5).map(audit => (
                  <div key={audit.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="font-medium">{audit.title}</p>
                      <p className="text-sm text-muted-foreground">{audit.audit_number}</p>
                    </div>
                    <Badge className={
                      audit.status === 'completed' 
                        ? 'bg-green-500/10 text-green-700'
                        : audit.status === 'in_progress'
                        ? 'bg-yellow-500/10 text-yellow-700'
                        : 'bg-blue-500/10 text-blue-700'
                    }>
                      {audit.status.replace('_', ' ')}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Audit Types Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Internal Audits</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full"
                          style={{ 
                            width: `${(audits.filter(a => a.type === 'internal').length / totalAudits) * 100}%` 
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium">
                        {audits.filter(a => a.type === 'internal').length}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">External Audits</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-secondary rounded-full"
                          style={{ 
                            width: `${(audits.filter(a => a.type === 'external').length / totalAudits) * 100}%` 
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium">
                        {audits.filter(a => a.type === 'external').length}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="calendar">
          <AuditCalendar
            audits={audits}
            onScheduleAudit={() => setScheduleDialogOpen(true)}
            onAuditClick={handleAuditClick}
          />
        </TabsContent>

        <TabsContent value="list">
          <AuditList
            audits={audits}
            onAuditClick={handleAuditClick}
            onScheduleAudit={() => setScheduleDialogOpen(true)}
          />
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Audit Analytics</CardTitle>
              <CardDescription>
                Comprehensive audit performance and compliance metrics
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center py-8">
              <TrendingUp className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Advanced analytics coming soon</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <AuditDetail
        audit={selectedAudit}
        open={auditDetailOpen}
        onClose={() => setAuditDetailOpen(false)}
        onUploadReport={() => {
          toast({
            title: 'Info',
            description: 'Report upload functionality coming soon',
          });
        }}
        onLinkCapa={() => {
          toast({
            title: 'Info', 
            description: 'CAPA linking functionality coming soon',
          });
        }}
      />

      <ScheduleAuditDialog
        open={scheduleDialogOpen}
        onClose={() => setScheduleDialogOpen(false)}
        onSubmit={handleScheduleAudit}
      />
    </div>
  );
};

export default Audits;