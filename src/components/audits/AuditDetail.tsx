import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Calendar,
  MapPin,
  User,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  ExternalLink,
  Upload,
  Link
} from 'lucide-react';
import { format } from 'date-fns';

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
}

interface Finding {
  id: string;
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'resolved';
  description: string;
  area: string;
  found_date: string;
  due_date?: string;
  assigned_to?: string;
}

interface AuditDetailProps {
  audit: Audit | null;
  open: boolean;
  onClose: () => void;
  onUploadReport?: () => void;
  onLinkCapa?: () => void;
  onEditAudit?: () => void;
}

const AuditDetail: React.FC<AuditDetailProps> = ({
  audit,
  open,
  onClose,
  onUploadReport,
  onLinkCapa,
  onEditAudit
}) => {
  if (!audit) return null;

  // Mock findings data - in real app this would come from props or API
  const findings: Finding[] = [
    {
      id: '1',
      title: 'Temperature monitoring gaps in Room A',
      severity: 'high',
      status: 'open',
      description: 'Temperature logs missing for 3-hour period on shift change',
      area: 'Environmental Controls',
      found_date: '2025-01-20',
      due_date: '2025-01-27',
      assigned_to: 'John Smith'
    },
    {
      id: '2',
      title: 'Hand washing station supplies low',
      severity: 'medium',
      status: 'resolved',
      description: 'Soap dispenser empty, paper towels low',
      area: 'Hygiene Station 3',
      found_date: '2025-01-20'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'in_progress':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'completed':
        return 'bg-green-500/10 text-green-700 border-green-200';
      case 'cancelled':
        return 'bg-red-500/10 text-red-700 border-red-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getTypeColor = (type: string) => {
    return type === 'internal' 
      ? 'bg-primary/10 text-primary border-primary/20'
      : 'bg-secondary/10 text-secondary-foreground border-secondary/20';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'high':
        return 'bg-orange-500/10 text-orange-700 border-orange-200';
      case 'medium':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'low':
        return 'bg-green-500/10 text-green-700 border-green-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getFindingStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'in_progress':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'resolved':
        return 'bg-green-500/10 text-green-700 border-green-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-xl">{audit.title}</DialogTitle>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-muted-foreground">{audit.audit_number}</span>
                <Badge className={getTypeColor(audit.type)}>
                  {audit.type}
                </Badge>
                <Badge className={getStatusColor(audit.status)}>
                  {audit.status.replace('_', ' ')}
                </Badge>
              </div>
            </div>
            
            <div className="flex gap-2">
              {audit.status !== 'completed' && onEditAudit && (
                <Button variant="outline" size="sm" onClick={onEditAudit}>
                  Edit Audit
                </Button>
              )}
              {onUploadReport && (
                <Button variant="outline" size="sm" onClick={onUploadReport}>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Report
                </Button>
              )}
              {onLinkCapa && (
                <Button variant="outline" size="sm" onClick={onLinkCapa}>
                  <Link className="h-4 w-4 mr-2" />
                  Link CAPA
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Audit Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Audit Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Scheduled</p>
                    <p className="font-medium">{format(new Date(audit.scheduled_date), 'MMM dd, yyyy')}</p>
                  </div>
                </div>

                {audit.completed_date && (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Completed</p>
                      <p className="font-medium">{format(new Date(audit.completed_date), 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="font-medium">{audit.location}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Auditor</p>
                    <p className="font-medium">{audit.auditor}</p>
                  </div>
                </div>
              </div>

              {audit.scope && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Scope</p>
                  <p className="text-foreground">{audit.scope}</p>
                </div>
              )}

              {audit.notes && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Notes</p>
                  <p className="text-foreground">{audit.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Findings Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                <span>Findings Summary</span>
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1">
                    <AlertTriangle className="h-4 w-4" />
                    {audit.findings_count} Total
                  </span>
                  {audit.open_findings > 0 && (
                    <span className="flex items-center gap-1 text-red-600">
                      <Clock className="h-4 w-4" />
                      {audit.open_findings} Open
                    </span>
                  )}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {findings.length > 0 ? (
                <div className="space-y-3">
                  {findings.map((finding) => (
                    <div key={finding.id} className="border border-border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-foreground">{finding.title}</h4>
                        <div className="flex gap-2">
                          <Badge className={getSeverityColor(finding.severity)}>
                            {finding.severity}
                          </Badge>
                          <Badge className={getFindingStatusColor(finding.status)}>
                            {finding.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-3">{finding.description}</p>
                      
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Area: {finding.area}</span>
                        <span>Found: {format(new Date(finding.found_date), 'MMM dd, yyyy')}</span>
                        {finding.due_date && (
                          <span>Due: {format(new Date(finding.due_date), 'MMM dd, yyyy')}</span>
                        )}
                        {finding.assigned_to && (
                          <span>Assigned: {finding.assigned_to}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                  <p>No findings recorded</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Linked Items */}
          {(audit.linked_deviation_ids?.length || audit.linked_capa_ids?.length) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Linked Items</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {audit.linked_capa_ids?.length && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Linked CAPAs</p>
                    <div className="flex flex-wrap gap-2">
                      {audit.linked_capa_ids.map(capaId => (
                        <Button key={capaId} variant="outline" size="sm">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          CAPA-{capaId.slice(-4)}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {audit.linked_deviation_ids?.length && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Linked Deviations</p>
                    <div className="flex flex-wrap gap-2">
                      {audit.linked_deviation_ids.map(devId => (
                        <Button key={devId} variant="outline" size="sm">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          DEV-{devId.slice(-4)}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Documents */}
          {audit.documents?.length && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Documents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {audit.documents.map((doc, index) => (
                    <Button key={index} variant="outline" className="justify-start w-full">
                      <FileText className="h-4 w-4 mr-2" />
                      {doc}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AuditDetail;