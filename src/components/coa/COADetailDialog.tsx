import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  Calendar, 
  Building2, 
  Beaker, 
  CheckCircle, 
  Clock, 
  Download,
  Eye
} from 'lucide-react';
import { format } from 'date-fns';

interface COARecord {
  id: string;
  batch_id: string;
  strain: string;
  lab_name: string;
  test_date: string;
  visibility: string;
  notes?: string;
  uploaded_by: string;
  created_at: string;
  file_url?: string;
}

interface COADetailDialogProps {
  coa: COARecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const COADetailDialog = ({ coa, open, onOpenChange }: COADetailDialogProps) => {
  if (!coa) return null;

  const handleViewOriginal = () => {
    // For demo purposes, show a placeholder message
    alert('Demo Mode: Original COA file would open here. In production, this would open the uploaded PDF/document.');
  };

  const handleDownloadPDF = () => {
    // For demo purposes, show a placeholder message  
    alert('Demo Mode: COA file would download here. In production, this would download the PDF report.');
  };

  const getStatusBadge = (visibility: string) => {
    switch (visibility) {
      case 'public':
        return <Badge variant="default" className="flex items-center gap-1">
          <CheckCircle className="h-3 w-3" />
          Approved
        </Badge>;
      case 'internal':
        return <Badge variant="secondary" className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Pending Review
        </Badge>;
      default:
        return <Badge variant="outline">Draft</Badge>;
    }
  };

  // Mock test results for demonstration
  const mockTestResults = {
    cannabinoids: {
      thc: '18.5%',
      cbd: '0.8%',
      cbg: '1.2%',
      total: '20.5%'
    },
    terpenes: {
      myrcene: '0.85%',
      limonene: '0.62%',
      caryophyllene: '0.45%',
      total: '2.8%'
    },
    contaminants: {
      pesticides: 'Not Detected',
      heavy_metals: 'Pass',
      microbials: 'Pass',
      residual_solvents: 'Not Detected'
    },
    moisture: '11.2%',
    foreign_matter: '<1%'
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Certificate of Analysis - {coa.batch_id}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Batch ID</label>
                <p className="text-sm font-mono">{coa.batch_id}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Strain</label>
                <p className="text-sm">{coa.strain}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Status</label>
                <div className="mt-1">
                  {getStatusBadge(coa.visibility)}
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                  <Building2 className="h-4 w-4" />
                  Laboratory
                </label>
                <p className="text-sm">{coa.lab_name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Test Date
                </label>
                <p className="text-sm">{format(new Date(coa.test_date), 'MMMM dd, yyyy')}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Created</label>
                <p className="text-sm">{format(new Date(coa.created_at), 'MMMM dd, yyyy')}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Test Results */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Beaker className="h-5 w-5" />
              Test Results
            </h3>
            
            {/* Cannabinoids */}
            <div className="bg-muted/30 p-4 rounded-lg">
              <h4 className="font-medium mb-3">Cannabinoids</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground">THC</label>
                  <p className="text-lg font-semibold">{mockTestResults.cannabinoids.thc}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">CBD</label>
                  <p className="text-lg font-semibold">{mockTestResults.cannabinoids.cbd}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">CBG</label>
                  <p className="text-lg font-semibold">{mockTestResults.cannabinoids.cbg}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Total</label>
                  <p className="text-lg font-semibold">{mockTestResults.cannabinoids.total}</p>
                </div>
              </div>
            </div>

            {/* Terpenes */}
            <div className="bg-muted/30 p-4 rounded-lg">
              <h4 className="font-medium mb-3">Terpenes</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground">Myrcene</label>
                  <p className="text-sm font-medium">{mockTestResults.terpenes.myrcene}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Limonene</label>
                  <p className="text-sm font-medium">{mockTestResults.terpenes.limonene}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Caryophyllene</label>
                  <p className="text-sm font-medium">{mockTestResults.terpenes.caryophyllene}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Total</label>
                  <p className="text-sm font-medium">{mockTestResults.terpenes.total}</p>
                </div>
              </div>
            </div>

            {/* Safety Tests */}
            <div className="bg-muted/30 p-4 rounded-lg">
              <h4 className="font-medium mb-3">Contaminant Testing</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground">Pesticides</label>
                  <p className="text-sm font-medium text-green-600">{mockTestResults.contaminants.pesticides}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Heavy Metals</label>
                  <p className="text-sm font-medium text-green-600">{mockTestResults.contaminants.heavy_metals}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Microbials</label>
                  <p className="text-sm font-medium text-green-600">{mockTestResults.contaminants.microbials}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Residual Solvents</label>
                  <p className="text-sm font-medium text-green-600">{mockTestResults.contaminants.residual_solvents}</p>
                </div>
              </div>
            </div>

            {/* Physical Properties */}
            <div className="bg-muted/30 p-4 rounded-lg">
              <h4 className="font-medium mb-3">Physical Properties</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground">Moisture Content</label>
                  <p className="text-sm font-medium">{mockTestResults.moisture}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Foreign Matter</label>
                  <p className="text-sm font-medium">{mockTestResults.foreign_matter}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          {coa.notes && (
            <>
              <Separator />
              <div>
                <h4 className="font-medium mb-2">Notes</h4>
                <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded">
                  {coa.notes}
                </p>
              </div>
            </>
          )}

          {/* Actions */}
          <Separator />
          <div className="flex justify-between">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
              <Button variant="outline" size="sm" onClick={handleViewOriginal}>
                <Eye className="h-4 w-4 mr-2" />
                View Original
              </Button>
            </div>
            <Button onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};