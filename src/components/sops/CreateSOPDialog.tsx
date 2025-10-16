import { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QMSService, SOP } from '@/services';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Upload, Eye } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface CreateSOPDialogProps {
  open: boolean;
  onClose: () => void;
}

export const CreateSOPDialog = ({ open, onClose }: CreateSOPDialogProps) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    sop_number: '',
    content: '',
    version: '1.0'
  });
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [showSampleSOP, setShowSampleSOP] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const qmsService = new QMSService();

  const createSOP = useMutation({
    mutationFn: async (data: typeof formData) => {
      const sopData: Partial<SOP> = {
        ...data,
        status: 'draft'
      };
      
      return await qmsService.createSOP(sopData);
    },
    onSuccess: () => {
      toast({
        title: 'Success',
        description: 'SOP created successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['sops'] });
      onClose();
      resetForm();
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  });

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: '',
      sop_number: '',
      content: '',
      version: '1.0'
    });
    setCsvFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setCsvFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        const csv = e.target?.result as string;
        const lines = csv.split('\n');
        if (lines.length > 1) {
          const headers = lines[0].split(',');
          const data = lines[1].split(',');
          
          // Map CSV data to form fields
          setFormData(prev => ({
            ...prev,
            title: data[headers.indexOf('title')] || prev.title,
            description: data[headers.indexOf('description')] || prev.description,
            category: data[headers.indexOf('category')] || prev.category,
            sop_number: data[headers.indexOf('sop_number')] || prev.sop_number,
            content: data[headers.indexOf('content')] || prev.content,
          }));
        }
      };
      reader.readAsText(file);
    } else {
      toast({
        title: 'Invalid File',
        description: 'Please select a CSV file',
        variant: 'destructive',
      });
    }
  };

  const sampleSOP = {
    sop_number: 'SOP-001',
    title: 'Cultivation Safety Procedures',
    description: 'Standard operating procedures for maintaining safety during cultivation operations',
    category: 'safety',
    content: `1. PURPOSE
This SOP outlines the essential safety procedures that must be followed during all cultivation activities.

2. SCOPE
Applies to all personnel entering cultivation areas.

3. PROCEDURE
3.1 Personal Protective Equipment (PPE)
- All staff must wear safety glasses
- Protective gloves are mandatory
- Clean protective clothing required
- Hair nets/caps must be worn

3.2 Emergency Procedures
- Emergency exits clearly marked
- First aid stations accessible
- Emergency contact numbers posted
- All staff trained on emergency response

4. RESPONSIBILITIES
- Cultivation Lead: Ensure compliance
- Staff: Follow all safety procedures
- QA Manager: Regular safety audits`,
    version: '1.0'
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.category || !formData.sop_number) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    createSOP.mutate(formData);
  };

  const handleClose = () => {
    resetForm();
    setShowSampleSOP(false);
    onClose();
  };

  if (showSampleSOP) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Sample SOP - {sampleSOP.title}</DialogTitle>
            <DialogDescription>
              Example of a well-structured Standard Operating Procedure
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>SOP Number</Label>
                <p className="text-sm font-medium">{sampleSOP.sop_number}</p>
              </div>
              <div>
                <Label>Version</Label>
                <p className="text-sm font-medium">{sampleSOP.version}</p>
              </div>
            </div>
            
            <div>
              <Label>Category</Label>
              <p className="text-sm font-medium capitalize">{sampleSOP.category}</p>
            </div>
            
            <div>
              <Label>Description</Label>
              <p className="text-sm">{sampleSOP.description}</p>
            </div>
            
            <div>
              <Label>Content</Label>
              <div className="bg-muted p-4 rounded-md">
                <pre className="text-sm whitespace-pre-wrap">{sampleSOP.content}</pre>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSampleSOP(false)}>
              Back
            </Button>
            <Button onClick={() => {
              setFormData(sampleSOP);
              setShowSampleSOP(false);
            }}>
              Use as Template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New SOP</DialogTitle>
          <DialogDescription>
            Create a new Standard Operating Procedure document
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="manual" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manual">Manual Entry</TabsTrigger>
            <TabsTrigger value="csv">CSV Upload</TabsTrigger>
          </TabsList>
          
          <TabsContent value="manual">
            <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sop_number">SOP Number *</Label>
              <Input
                id="sop_number"
                placeholder="SOP-001"
                value={formData.sop_number}
                onChange={(e) => setFormData(prev => ({ ...prev, sop_number: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="version">Version</Label>
              <Input
                id="version"
                placeholder="1.0"
                value={formData.version}
                onChange={(e) => setFormData(prev => ({ ...prev, version: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              placeholder="Enter SOP title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              required
            />
          </div>

          <div>
            <Label htmlFor="category">Category *</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cultivation">Cultivation</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="quality">Quality Control</SelectItem>
                <SelectItem value="safety">Safety</SelectItem>
                <SelectItem value="environmental">Environmental</SelectItem>
                <SelectItem value="administrative">Administrative</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description of the SOP"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              placeholder="SOP content and procedures"
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              rows={6}
            />
          </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowSampleSOP(true)}>
                  <Eye className="h-4 w-4 mr-2" />
                  View Sample
                </Button>
                <Button type="submit" disabled={createSOP.isPending}>
                  {createSOP.isPending ? 'Creating...' : 'Create SOP'}
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>
          
          <TabsContent value="csv" className="space-y-4">
            <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                <div className="mt-4">
                  <Label htmlFor="csv-upload" className="cursor-pointer">
                    <span className="text-sm font-medium">Upload CSV file</span>
                    <Input
                      id="csv-upload"
                      type="file"
                      accept=".csv"
                      className="hidden"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                    />
                  </Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    CSV should contain: sop_number, title, description, category, content
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-4"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Choose File
                </Button>
                {csvFile && (
                  <p className="text-sm text-green-600 mt-2">
                    File selected: {csvFile.name}
                  </p>
                )}
              </div>
            </div>
            
            {csvFile && (
              <div className="space-y-4">
                <h4 className="font-medium">Preview from CSV:</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>SOP Number</Label>
                    <Input value={formData.sop_number} readOnly />
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Input value={formData.category} readOnly />
                  </div>
                </div>
                <div>
                  <Label>Title</Label>
                  <Input value={formData.title} readOnly />
                </div>
                <div>
                  <Label>Content Preview</Label>
                  <Textarea 
                    value={formData.content.substring(0, 200) + '...'} 
                    readOnly 
                    rows={3}
                  />
                </div>
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={handleClose}>
                    Cancel
                  </Button>
                  <Button onClick={(e) => handleSubmit(e as any)} disabled={createSOP.isPending}>
                    {createSOP.isPending ? 'Creating...' : 'Create SOP from CSV'}
                  </Button>
                </DialogFooter>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};