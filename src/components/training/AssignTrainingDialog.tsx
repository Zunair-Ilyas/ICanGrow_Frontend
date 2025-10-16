import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QMSService, Training } from '@/services';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AssignTrainingDialogProps {
  open: boolean;
  onClose: () => void;
}

export const AssignTrainingDialog = ({ open, onClose }: AssignTrainingDialogProps) => {
  const [formData, setFormData] = useState({
    employee_id: '',
    sop_id: '',
    trainer_id: '',
    due_date: undefined as Date | undefined,
    notes: ''
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock data - in real app, fetch from Supabase
  const employees = [
    { id: '1', name: 'John Smith' },
    { id: '2', name: 'Sarah Johnson' },
    { id: '3', name: 'Mike Wilson' }
  ];

  const sops = [
    { id: '1', title: 'SOP-001: Cultivation Safety Procedures' },
    { id: '2', title: 'SOP-002: Environmental Monitoring' },
    { id: '3', title: 'SOP-003: Hygiene Requirements' }
  ];

  const trainers = [
    { id: '1', name: 'Jane Doe (Cultivation Lead)' },
    { id: '2', name: 'Bob Smith (QA Manager)' }
  ];

  const qmsService = new QMSService();

  const assignTraining = useMutation({
    mutationFn: async (data: typeof formData) => {
      const trainingData: Partial<Training> = {
        user_id: data.employee_id,
        sop_id: data.sop_id,
        training_type: 'assigned',
        title: `Training Assignment - ${data.sop_id}`,
        trainer_id: data.trainer_id || undefined,
        expiry_date: data.due_date?.toISOString(),
        notes: data.notes || undefined,
        status: 'scheduled'
      };
      
      return await qmsService.createTraining(trainingData);
    },
    onSuccess: () => {
      toast({
        title: 'Success',
        description: 'Training assignment created successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['training-assignments'] });
      onClose();
      resetForm();
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to assign training',
        variant: 'destructive',
      });
    }
  });

  const resetForm = () => {
    setFormData({
      employee_id: '',
      sop_id: '',
      trainer_id: '',
      due_date: undefined,
      notes: ''
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.employee_id || !formData.sop_id) {
      toast({
        title: 'Validation Error',
        description: 'Please select employee and SOP',
        variant: 'destructive',
      });
      return;
    }

    assignTraining.mutate(formData);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Assign Training</DialogTitle>
          <DialogDescription>
            Assign SOP training to an employee
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="employee">Employee *</Label>
            <Select value={formData.employee_id} onValueChange={(value) => setFormData(prev => ({ ...prev, employee_id: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                {employees.map(emp => (
                  <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="sop">SOP / Training Document *</Label>
            <Select value={formData.sop_id} onValueChange={(value) => setFormData(prev => ({ ...prev, sop_id: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select SOP" />
              </SelectTrigger>
              <SelectContent>
                {sops.map(sop => (
                  <SelectItem key={sop.id} value={sop.id}>{sop.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="trainer">Trainer</Label>
            <Select value={formData.trainer_id} onValueChange={(value) => setFormData(prev => ({ ...prev, trainer_id: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select trainer (optional)" />
              </SelectTrigger>
              <SelectContent>
                {trainers.map(trainer => (
                  <SelectItem key={trainer.id} value={trainer.id}>{trainer.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Due Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !formData.due_date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formData.due_date ? format(formData.due_date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={formData.due_date}
                  onSelect={(date) => setFormData(prev => ({ ...prev, due_date: date }))}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional notes or instructions"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={assignTraining.isPending}>
              {assignTraining.isPending ? 'Assigning...' : 'Assign Training'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};