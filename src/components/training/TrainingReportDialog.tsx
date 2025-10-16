import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { format } from 'date-fns';
import { 
  GraduationCap, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Users,
  BookOpen,
  Award
} from 'lucide-react';

interface TrainingReportDialogProps {
  open: boolean;
  onClose: () => void;
}

export const TrainingReportDialog = ({ open, onClose }: TrainingReportDialogProps) => {
  // Mock training report data
  const reportData = {
    reportDate: new Date(),
    overallStats: {
      totalAssignments: 45,
      completed: 32,
      inProgress: 8,
      overdue: 5,
      completionRate: 71
    },
    departmentBreakdown: [
      { department: 'Cultivation', total: 20, completed: 15, rate: 75 },
      { department: 'Quality Control', total: 12, completed: 10, rate: 83 },
      { department: 'Processing', total: 8, completed: 5, rate: 63 },
      { department: 'Administration', total: 5, completed: 2, rate: 40 }
    ],
    topPerformers: [
      { name: 'John Smith', completed: 8, score: 95 },
      { name: 'Sarah Johnson', completed: 6, score: 92 },
      { name: 'Mike Wilson', completed: 5, score: 88 }
    ],
    recentActivity: [
      { employee: 'John Smith', sop: 'SOP-001: Safety Procedures', status: 'completed', date: '2024-01-20', score: 95 },
      { employee: 'Sarah Johnson', sop: 'SOP-002: Environmental Monitoring', status: 'completed', date: '2024-01-19', score: 92 },
      { employee: 'Mike Wilson', sop: 'SOP-003: Hygiene Requirements', status: 'overdue', date: '2024-01-15', score: null }
    ]
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'secondary';
      case 'in_progress': return 'default';
      case 'overdue': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Training & Competency Report
          </DialogTitle>
          <DialogDescription>
            Generated on {format(reportData.reportDate, 'PPP')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Overall Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Assignments</p>
                    <p className="text-2xl font-bold">{reportData.overallStats.totalAssignments}</p>
                  </div>
                  <BookOpen className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Completed</p>
                    <p className="text-2xl font-bold text-green-600">{reportData.overallStats.completed}</p>
                  </div>
                  <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                    <p className="text-2xl font-bold text-blue-600">{reportData.overallStats.inProgress}</p>
                  </div>
                  <Clock className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Overdue</p>
                    <p className="text-2xl font-bold text-red-600">{reportData.overallStats.overdue}</p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Completion Rate */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Overall Completion Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Progress value={reportData.overallStats.completionRate} className="flex-1" />
                <span className="text-2xl font-bold text-primary">
                  {reportData.overallStats.completionRate}%
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Department Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Department Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reportData.departmentBreakdown.map((dept) => (
                  <div key={dept.department} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">{dept.department}</span>
                        <span className="text-sm text-muted-foreground">
                          {dept.completed}/{dept.total} ({dept.rate}%)
                        </span>
                      </div>
                      <Progress value={dept.rate} className="h-2" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Performers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-4 w-4" />
                Top Performers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {reportData.topPerformers.map((performer, index) => (
                  <div key={performer.name} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{performer.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {performer.completed} trainings completed
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Avg Score:</span>
                      <Badge variant="secondary">{performer.score}%</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {reportData.recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{activity.employee}</p>
                      <p className="text-sm text-muted-foreground">{activity.sop}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(activity.date), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getStatusColor(activity.status) as any}>
                        {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
                      </Badge>
                      {activity.score && (
                        <span className="text-sm font-medium">{activity.score}%</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};