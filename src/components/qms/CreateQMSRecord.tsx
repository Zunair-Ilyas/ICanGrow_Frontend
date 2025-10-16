import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { QMSService, ERPService } from '@/services';
import {
  CheckSquare,
  ClipboardList,
  AlertTriangle,
  FileText,
  Calendar
} from 'lucide-react';

interface CreateQMSRecordProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialRecordType?: string;
}

interface Batch {
  id: string;
  name: string;
}

interface Stage {
  id: string;
  display_name: string;
}

interface Profile {
  user_id: string;
  full_name: string;
  role: string;
}

export const CreateQMSRecord = ({ open, onOpenChange, initialRecordType = '' }: CreateQMSRecordProps) => {
  const [recordType, setRecordType] = useState(initialRecordType);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [batchId, setBatchId] = useState('');
  const [stageId, setStageId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const [batches, setBatches] = useState<Batch[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);

  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      fetchDropdownData();
      if (initialRecordType) {
        setRecordType(initialRecordType);
      }
    }
  }, [open, initialRecordType]);

  useEffect(() => {
    setRecordType(initialRecordType);
  }, [initialRecordType]);

  const qmsService = new QMSService();
  const erpService = new ERPService();

  const fetchDropdownData = async () => {
    try {
      // Fetch batches from ERP service
      const batchesResponse = await erpService.getBatches({ limit: 50 });
      const batchesData = batchesResponse.data.map(batch => ({
        id: batch.id,
        name: batch.batch_number
      }));

      // Mock stages data since we don't have a stages API yet
      const stagesData = [
        { id: '1', display_name: 'Cloning' },
        { id: '2', display_name: 'Vegetative' },
        { id: '3', display_name: 'Flowering' },
        { id: '4', display_name: 'Harvest' },
        { id: '5', display_name: 'Packaging' }
      ];

      // Mock profiles data since we don't have a profiles API yet
      const profilesData = [
        { user_id: '1', full_name: 'John Smith', role: 'QA Manager' },
        { user_id: '2', full_name: 'Sarah Johnson', role: 'Cultivation Lead' },
        { user_id: '3', full_name: 'Mike Wilson', role: 'Environmental Tech' }
      ];

      setBatches(batchesData);
      setStages(stagesData);
      setProfiles(profilesData);
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
    }
  };

  const recordTypeOptions = [
    { value: 'inspection', label: 'Inspection', icon: CheckSquare, description: 'Quality inspection record' },
    { value: 'checklist', label: 'Checklist', icon: ClipboardList, description: 'Compliance checklist' },
    { value: 'deviation', label: 'Deviation', icon: AlertTriangle, description: 'Quality deviation report' },
    { value: 'corrective_action', label: 'Corrective Action', icon: FileText, description: 'Corrective action plan' },
    { value: 'preventive_action', label: 'Preventive Action', icon: FileText, description: 'Preventive action plan' },
    { value: 'audit_finding', label: 'Audit Finding', icon: FileText, description: 'Audit finding record' },
  ];

  const renderDynamicFields = () => {
    switch (recordType) {
      case 'inspection':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Inspection Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="result">Inspection Result</Label>
                  <Select onValueChange={(value) => setData(prev => ({ ...prev, result: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select result" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pass">Pass</SelectItem>
                      <SelectItem value="fail">Fail</SelectItem>
                      <SelectItem value="conditional">Conditional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="inspector">Inspector</Label>
                  <Input
                    id="inspector"
                    value={data.inspector || ''}
                    onChange={(e) => setData(prev => ({ ...prev, inspector: e.target.value }))}
                    placeholder="Inspector name"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="findings">Findings</Label>
                <Textarea
                  id="findings"
                  value={data.findings || ''}
                  onChange={(e) => setData(prev => ({ ...prev, findings: e.target.value }))}
                  placeholder="Inspection findings and observations"
                />
              </div>
            </CardContent>
          </Card>
        );

      case 'checklist':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Checklist Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {['Tools sanitized', 'PPE worn correctly', 'Area cleaned', 'Documentation complete'].map((item, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Checkbox
                      id={`item-${index}`}
                      checked={data.checklist?.[index] || false}
                      onCheckedChange={(checked) => {
                        setData(prev => ({
                          ...prev,
                          checklist: { ...prev.checklist, [index]: checked }
                        }));
                      }}
                    />
                    <Label htmlFor={`item-${index}`}>{item}</Label>
                  </div>
                ))}
              </div>
              <div>
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  value={data.notes || ''}
                  onChange={(e) => setData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional checklist notes"
                />
              </div>
            </CardContent>
          </Card>
        );

      case 'deviation':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Deviation Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="root_cause">Root Cause Analysis</Label>
                <Textarea
                  id="root_cause"
                  value={data.root_cause || ''}
                  onChange={(e) => setData(prev => ({ ...prev, root_cause: e.target.value }))}
                  placeholder="Root cause analysis"
                />
              </div>
              <div>
                <Label htmlFor="immediate_action">Immediate Action Taken</Label>
                <Textarea
                  id="immediate_action"
                  value={data.immediate_action || ''}
                  onChange={(e) => setData(prev => ({ ...prev, immediate_action: e.target.value }))}
                  placeholder="Immediate corrective actions"
                />
              </div>
            </CardContent>
          </Card>
        );

      case 'corrective_action':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Corrective Action Plan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="action_plan">Action Plan</Label>
                <Textarea
                  id="action_plan"
                  value={data.action_plan || ''}
                  onChange={(e) => setData(prev => ({ ...prev, action_plan: e.target.value }))}
                  placeholder="Detailed corrective action plan"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="target_date">Target Completion Date</Label>
                  <Input
                    id="target_date"
                    type="date"
                    value={data.target_date || ''}
                    onChange={(e) => setData(prev => ({ ...prev, target_date: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="verification_method">Verification Method</Label>
                  <Input
                    id="verification_method"
                    value={data.verification_method || ''}
                    onChange={(e) => setData(prev => ({ ...prev, verification_method: e.target.value }))}
                    placeholder="How to verify completion"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  const handleSubmit = async () => {
    if (!recordType || !title) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const recordData = {
        record_type: recordType,
        title,
        description,
        batch_id: batchId || undefined,
        stage_id: stageId || undefined,
        assigned_to: assignedTo || undefined,
        severity: severity || undefined,
        due_date: dueDate || undefined,
        data: data || undefined,
      };

      await qmsService.createQMSRecord(recordData);

      toast({
        title: 'QMS Record Created',
        description: `${recordType.replace('_', ' ').toUpperCase()} record created successfully`,
      });

      // Reset form
      setRecordType('');
      setTitle('');
      setDescription('');
      setBatchId('');
      setStageId('');
      setAssignedTo('');
      setSeverity('medium');
      setDueDate('');
      setData({});
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error creating QMS record:', error);
      toast({
        title: 'Error',
        description: 'Failed to create QMS record. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create QMS Record</DialogTitle>
          <DialogDescription>
            Create a new quality management system record
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Record Type Selection */}
          <div>
            <Label>Record Type</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
              {recordTypeOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <Card
                    key={option.value}
                    className={`cursor-pointer transition-colors ${
                      recordType === option.value ? 'border-primary bg-primary/5' : ''
                    }`}
                    onClick={() => setRecordType(option.value)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center space-x-2">
                        <Icon className="h-4 w-4" />
                        <div>
                          <div className="font-medium text-sm">{option.label}</div>
                          <div className="text-xs text-muted-foreground">{option.description}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="QMS record title"
              />
            </div>
            <div>
              <Label htmlFor="severity">Severity</Label>
              <Select value={severity} onValueChange={setSeverity}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of the QMS record"
            />
          </div>

          {/* Context Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="batch">Related Batch</Label>
              <Select value={batchId} onValueChange={setBatchId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select batch (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {batches.map((batch) => (
                    <SelectItem key={batch.id} value={batch.id}>
                      {batch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="stage">Related Stage</Label>
              <Select value={stageId} onValueChange={setStageId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select stage (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {stages.map((stage) => (
                    <SelectItem key={stage.id} value={stage.id}>
                      {stage.display_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Assignment and Due Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="assigned_to">Assign To</Label>
              <Select value={assignedTo} onValueChange={setAssignedTo}>
                <SelectTrigger>
                  <SelectValue placeholder="Select assignee (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {profiles.map((profile) => (
                    <SelectItem key={profile.user_id} value={profile.user_id}>
                      {profile.full_name} ({profile.role})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="due_date">Due Date</Label>
              <Input
                id="due_date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          {/* Dynamic Fields based on Record Type */}
          {recordType && renderDynamicFields()}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Creating...' : 'Create Record'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};