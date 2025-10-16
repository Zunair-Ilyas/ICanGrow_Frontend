import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, AlertTriangle } from 'lucide-react';
import { QMSService, Deviation } from '@/services';
import { useToast } from '@/hooks/use-toast';

export function CreateDeviationDialog() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    severity: 'medium' as 'low' | 'medium' | 'high',
    assignee: '',
    root_cause: '',
    corrective_action: '',
    preventive_action: '',
  });
  
  const { toast } = useToast();
  const qmsService = new QMSService();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const deviationData: Partial<Deviation> = {
        title: formData.title,
        description: formData.description,
        severity: formData.severity as 'low' | 'medium' | 'high' | 'critical',
        status: 'open',
        assignee: formData.assignee || undefined,
        corrective_action: formData.corrective_action || undefined,
        preventive_action: formData.preventive_action || undefined,
        occurred_at: new Date().toISOString(),
      };

      await qmsService.createDeviation(deviationData);

      toast({
        title: 'Deviation Created',
        description: 'The deviation has been successfully reported.',
      });

      setOpen(false);
      setFormData({
        title: '',
        description: '',
        severity: 'medium',
        assignee: '',
        root_cause: '',
        corrective_action: '',
        preventive_action: '',
      });
      
      // Refresh the page to show new deviation
      window.location.reload();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create deviation. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Report Deviation
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Report New Deviation
          </DialogTitle>
          <DialogDescription>
            Report a deviation from standard procedures, specifications, or quality requirements.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Brief description of the deviation"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="severity">Severity *</Label>
              <Select
                value={formData.severity}
                onValueChange={(value) => setFormData(prev => ({ ...prev, severity: value as 'low' | 'medium' | 'high' }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Detailed description of what occurred, when, where, and who was involved"
              rows={3}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assignee">Assign To</Label>
            <Input
              id="assignee"
              value={formData.assignee}
              onChange={(e) => setFormData(prev => ({ ...prev, assignee: e.target.value }))}
              placeholder="User ID or leave blank to assign later"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="root_cause">Root Cause Analysis</Label>
            <Textarea
              id="root_cause"
              value={formData.root_cause}
              onChange={(e) => setFormData(prev => ({ ...prev, root_cause: e.target.value }))}
              placeholder="Analysis of the underlying cause (can be completed later)"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="corrective_action">Corrective Action</Label>
              <Textarea
                id="corrective_action"
                value={formData.corrective_action}
                onChange={(e) => setFormData(prev => ({ ...prev, corrective_action: e.target.value }))}
                placeholder="Immediate actions to address the issue"
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="preventive_action">Preventive Action</Label>
              <Textarea
                id="preventive_action"
                value={formData.preventive_action}
                onChange={(e) => setFormData(prev => ({ ...prev, preventive_action: e.target.value }))}
                placeholder="Actions to prevent recurrence"
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Report Deviation'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}