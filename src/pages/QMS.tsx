import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  CheckSquare, 
  ClipboardList, 
  AlertTriangle, 
  FileText,
  TrendingUp,
  Calendar,
  Users,
  Plus
} from 'lucide-react';
import { QMSRecordsList } from '@/components/qms/QMSRecordsList';
import { QMSMetrics } from '@/components/qms/QMSMetrics';
import { QMSSchedule } from '@/components/qms/QMSSchedule';
import { QMSTeam } from '@/components/qms/QMSTeam';
import { CreateQMSRecord } from '@/components/qms/CreateQMSRecord';

const QMS = () => {
  const [createRecordOpen, setCreateRecordOpen] = useState(false);
  const [selectedRecordType, setSelectedRecordType] = useState<string>('');

  const quickActions = [
    {
      title: 'New Inspection',
      description: 'Create inspection record for batch/stage',
      icon: CheckSquare,
      action: () => {
        setSelectedRecordType('inspection');
        setCreateRecordOpen(true);
      },
      variant: 'default' as const,
    },
    {
      title: 'New Checklist',
      description: 'Create compliance checklist',
      icon: ClipboardList,
      action: () => {
        setSelectedRecordType('checklist');
        setCreateRecordOpen(true);
      },
      variant: 'secondary' as const,
    },
    {
      title: 'Report Deviation',
      description: 'Document quality deviation',
      icon: AlertTriangle,
      action: () => {
        setSelectedRecordType('deviation');
        setCreateRecordOpen(true);
      },
      variant: 'destructive' as const,
    },
    {
      title: 'Corrective Action',
      description: 'Create corrective action plan',
      icon: FileText,
      action: () => {
        setSelectedRecordType('corrective_action');
        setCreateRecordOpen(true);
      },
      variant: 'outline' as const,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quality Management System</h1>
          <p className="text-muted-foreground">
            Manage quality records, inspections, deviations, and corrective actions
          </p>
        </div>
        <Button onClick={() => setCreateRecordOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          New QMS Record
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action, index) => (
          <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow" onClick={action.action}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <action.icon className="h-6 w-6 text-primary" />
                <Badge variant={action.variant}>{action.title}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{action.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="records" className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4" />
            QMS Records
          </TabsTrigger>
          <TabsTrigger value="schedule" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Schedule
          </TabsTrigger>
          <TabsTrigger value="team" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Team
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <QMSMetrics />
        </TabsContent>

        <TabsContent value="records">
          <QMSRecordsList />
        </TabsContent>

        <TabsContent value="schedule">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                QMS Schedule & Calendar
              </CardTitle>
              <CardDescription>
                Scheduled QMS activities, inspections, and reviews
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QMSSchedule />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                QMS Team Management
              </CardTitle>
              <CardDescription>
                Quality team assignments, responsibilities, and workload
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QMSTeam />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Record Dialog */}
      <CreateQMSRecord
        open={createRecordOpen}
        onOpenChange={setCreateRecordOpen}
        initialRecordType={selectedRecordType}
      />
    </div>
  );
};

export default QMS;