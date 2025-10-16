import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QMSService, ERPService } from '@/services';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Plus, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CreateCOADialogProps {
  trigger?: React.ReactNode;
}

export const CreateCOADialog = ({ trigger }: CreateCOADialogProps) => {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    batch_id: '',
    strain: '',
    lab_name: '',
    test_date: '',
    harvest_date: '',
    thc_percentage: '',
    cbd_percentage: '',
    terpenes_percentage: '',
    pesticides_result: 'pass',
    mold_result: 'pass',
    heavy_metals_result: 'pass',
    microbials_result: 'pass',
    notes: '',
    visibility: 'internal'
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const erpService = new ERPService();

  const { data: batches } = useQuery({
    queryKey: ['batches-for-coa'],
    queryFn: async () => {
      try {
        const response = await erpService.getBatches({
          stage: 'packaging,harvest',
          limit: 50
        });
        return response.data.map(batch => ({
          id: batch.id,
          name: batch.batch_number,
          strain: batch.strain_id,
          current_stage: batch.stage
        }));
      } catch (error) {
        console.error('Error fetching batches:', error);
        return [];
      }
    }
  });

  const qmsService = new QMSService();

  const createCOAMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const coaData = {
        batch_id: data.batch_id,
        strain: data.strain,
        lab_name: data.lab_name,
        test_date: data.test_date,
        harvest_date: data.harvest_date || undefined,
        thc_percentage: data.thc_percentage ? parseFloat(data.thc_percentage) : undefined,
        cbd_percentage: data.cbd_percentage ? parseFloat(data.cbd_percentage) : undefined,
        terpenes_percentage: data.terpenes_percentage ? parseFloat(data.terpenes_percentage) : undefined,
        pesticides_result: data.pesticides_result,
        mold_result: data.mold_result,
        heavy_metals_result: data.heavy_metals_result,
        microbials_result: data.microbials_result,
        notes: data.notes || undefined,
        visibility: data.visibility,
      };

      return await qmsService.createCOARecord(coaData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coa-records'] });
      queryClient.invalidateQueries({ queryKey: ['coa-stats'] });
      toast({
        title: 'COA Created',
        description: 'Certificate of Analysis has been created successfully.',
      });
      setOpen(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to create COA. Please try again.',
        variant: 'destructive',
      });
    }
  });

  const resetForm = () => {
    setFormData({
      batch_id: '',
      strain: '',
      lab_name: '',
      test_date: '',
      harvest_date: '',
      thc_percentage: '',
      cbd_percentage: '',
      terpenes_percentage: '',
      pesticides_result: 'pass',
      mold_result: 'pass',
      heavy_metals_result: 'pass',
      microbials_result: 'pass',
      notes: '',
      visibility: 'internal'
    });
  };

  const handleBatchSelect = (batchId: string) => {
    const selectedBatch = batches?.find(b => b.id === batchId);
    if (selectedBatch) {
      setFormData(prev => ({
        ...prev,
        batch_id: batchId,
        strain: selectedBatch.strain
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.batch_id || !formData.lab_name || !formData.test_date) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }
    createCOAMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New COA
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Certificate of Analysis</DialogTitle>
          <DialogDescription>
            Upload and record lab test results for a batch.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Batch & Lab Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Batch & Lab Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="batch">Batch *</Label>
                  <Select value={formData.batch_id} onValueChange={handleBatchSelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select batch" />
                    </SelectTrigger>
                    <SelectContent>
                      {batches?.map((batch) => (
                        <SelectItem key={batch.id} value={batch.id}>
                          {batch.name} - {batch.strain} ({batch.current_stage})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="strain">Strain</Label>
                  <Input
                    id="strain"
                    value={formData.strain}
                    onChange={(e) => setFormData(prev => ({ ...prev, strain: e.target.value }))}
                    placeholder="Auto-filled from batch"
                    disabled
                  />
                </div>

                <div>
                  <Label htmlFor="lab_name">Lab Name *</Label>
                  <Input
                    id="lab_name"
                    value={formData.lab_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, lab_name: e.target.value }))}
                    placeholder="e.g., Green Scientific Labs"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="test_date">Test Date *</Label>
                  <Input
                    id="test_date"
                    type="date"
                    value={formData.test_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, test_date: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="harvest_date">Harvest Date</Label>
                  <Input
                    id="harvest_date"
                    type="date"
                    value={formData.harvest_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, harvest_date: e.target.value }))}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Test Results */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Test Results</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="thc">THC %</Label>
                    <Input
                      id="thc"
                      type="number"
                      step="0.01"
                      value={formData.thc_percentage}
                      onChange={(e) => setFormData(prev => ({ ...prev, thc_percentage: e.target.value }))}
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cbd">CBD %</Label>
                    <Input
                      id="cbd"
                      type="number"
                      step="0.01"
                      value={formData.cbd_percentage}
                      onChange={(e) => setFormData(prev => ({ ...prev, cbd_percentage: e.target.value }))}
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="terpenes">Terpenes %</Label>
                  <Input
                    id="terpenes"
                    type="number"
                    step="0.01"
                    value={formData.terpenes_percentage}
                    onChange={(e) => setFormData(prev => ({ ...prev, terpenes_percentage: e.target.value }))}
                    placeholder="0.00"
                  />
                </div>

                <Separator />

                <div className="space-y-3">
                  <h4 className="font-medium">Safety Results</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="pesticides">Pesticides</Label>
                      <Select 
                        value={formData.pesticides_result} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, pesticides_result: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pass">Pass</SelectItem>
                          <SelectItem value="fail">Fail</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="mold">Mold/Yeast</Label>
                      <Select 
                        value={formData.mold_result} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, mold_result: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pass">Pass</SelectItem>
                          <SelectItem value="fail">Fail</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="heavy_metals">Heavy Metals</Label>
                      <Select 
                        value={formData.heavy_metals_result} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, heavy_metals_result: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pass">Pass</SelectItem>
                          <SelectItem value="fail">Fail</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="microbials">Microbials</Label>
                      <Select 
                        value={formData.microbials_result} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, microbials_result: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pass">Pass</SelectItem>
                          <SelectItem value="fail">Fail</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* File Upload & Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Document & Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>COA Document</Label>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Drag and drop your COA file here, or click to browse
                  </p>
                  <Button variant="outline" size="sm">
                    Choose File
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional notes or observations..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="visibility">Status</Label>
                <Select 
                  value={formData.visibility} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, visibility: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="internal">Pending Review</SelectItem>
                    <SelectItem value="public">Approved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createCOAMutation.isPending}>
              {createCOAMutation.isPending ? 'Creating...' : 'Create COA'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};