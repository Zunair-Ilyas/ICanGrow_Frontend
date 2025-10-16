import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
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
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { QMSService } from '@/services';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

const CreateValidationDialog = () => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dueDate, setDueDate] = useState<Date>();
  const [formData, setFormData] = useState({
    validation_type: '',
    title: '',
    scope: '',
    validation_protocol: '',
    acceptance_criteria: ''
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.validation_type || !formData.title) {
      toast({
        title: "Validation Error",
        description: "Please fill in required fields.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const qmsService = new QMSService();

      const validationData = {
        validation_type: formData.validation_type,
        title: formData.title,
        scope: formData.scope || undefined,
        validation_protocol: formData.validation_protocol || undefined,
        acceptance_criteria: formData.acceptance_criteria || undefined,
        next_due_date: dueDate?.toISOString().split('T')[0] || undefined,
        status: 'planned',
      };

      await qmsService.createValidationRecord(validationData);

      toast({
        title: "Success",
        description: "Validation record created successfully."
      });

      // Reset form
      setFormData({
        validation_type: '',
        title: '',
        scope: '',
        validation_protocol: '',
        acceptance_criteria: ''
      });
      setDueDate(undefined);
      setOpen(false);
      
      // Refresh data
      queryClient.invalidateQueries({ queryKey: ['validations'] });
      queryClient.invalidateQueries({ queryKey: ['validation-stats'] });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create validation record.",
        variant: "destructive"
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
          New Validation
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create New Validation</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="validation_type">Validation Type *</Label>
              <Select 
                value={formData.validation_type}
                onValueChange={(value) => setFormData({...formData, validation_type: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="process">Process Validation</SelectItem>
                  <SelectItem value="equipment">Equipment Qualification</SelectItem>
                  <SelectItem value="cleaning">Cleaning Validation</SelectItem>
                  <SelectItem value="analytical">Analytical Method</SelectItem>
                  <SelectItem value="computer_system">Computer System</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="due_date">Next Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dueDate ? format(dueDate, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div>
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              placeholder="Enter validation title"
              required
            />
          </div>

          <div>
            <Label htmlFor="scope">Scope</Label>
            <Textarea
              id="scope"
              value={formData.scope}
              onChange={(e) => setFormData({...formData, scope: e.target.value})}
              placeholder="Define the scope of validation"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="validation_protocol">Validation Protocol</Label>
            <Textarea
              id="validation_protocol"
              value={formData.validation_protocol}
              onChange={(e) => setFormData({...formData, validation_protocol: e.target.value})}
              placeholder="Describe the validation protocol"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="acceptance_criteria">Acceptance Criteria</Label>
            <Textarea
              id="acceptance_criteria"
              value={formData.acceptance_criteria}
              onChange={(e) => setFormData({...formData, acceptance_criteria: e.target.value})}
              placeholder="Define acceptance criteria"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Validation"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateValidationDialog;