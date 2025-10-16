import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { EBRExportService } from '@/services/ebrExportService';
import { Download, FileText, FileSpreadsheet, Clock, Shield, AlertTriangle, CheckCircle } from 'lucide-react';

interface EBRExportDialogProps {
  ebrId: string;
  ebrNumber: string;
  batchName: string;
  complianceStatus: string;
  isOpen: boolean;
  onClose: () => void;
}

export const EBRExportDialog = ({
  ebrId,
  ebrNumber,
  batchName,
  complianceStatus,
  isOpen,
  onClose
}: EBRExportDialogProps) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState<'pdf' | 'excel' | null>(null);
  const { toast } = useToast();

  const handleExport = async (type: 'pdf' | 'excel') => {
    if (complianceStatus !== 'approved') {
      toast({
        title: "Export Restricted",
        description: "Only approved eBR records can be exported",
        variant: "destructive"
      });
      return;
    }

    setIsExporting(true);
    setExportType(type);

    try {
      if (type === 'pdf') {
        await EBRExportService.exportToPDF(ebrId);
        toast({
          title: "PDF Export Successful",
          description: `eBR ${ebrNumber} has been exported as PDF`,
        });
      } else {
        await EBRExportService.exportToExcel(ebrId);
        toast({
          title: "Excel Export Successful", 
          description: `eBR ${ebrNumber} has been exported as Excel`,
        });
      }
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Export Failed",
        description: "Failed to generate export. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsExporting(false);
      setExportType(null);
    }
  };

  const getStatusIcon = () => {
    switch (complianceStatus) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'conditional':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'rejected':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-blue-600" />;
    }
  };

  const getStatusColor = () => {
    switch (complianceStatus) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'conditional': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Electronic Batch Record
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* eBR Information */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">eBR Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-medium">eBR Number:</span>
                <span className="text-muted-foreground">{ebrNumber}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium">Batch:</span>
                <span className="text-muted-foreground">{batchName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium">Status:</span>
                <Badge variant="outline" className={getStatusColor()}>
                  {getStatusIcon()}
                  {complianceStatus.toUpperCase()}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Export Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* PDF Export */}
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="h-5 w-5 text-red-600" />
                  PDF Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-muted-foreground space-y-2">
                  <div>• Regulatory compliance format</div>
                  <div>• Complete audit trail</div>
                  <div>• Ready for inspection</div>
                  <div>• Immutable format</div>
                </div>
                <Button
                  onClick={() => handleExport('pdf')}
                  disabled={isExporting || complianceStatus !== 'approved'}
                  className="w-full"
                  variant="outline"
                >
                  {isExporting && exportType === 'pdf' ? (
                    "Generating PDF..."
                  ) : (
                    <>
                      <FileText className="h-4 w-4 mr-2" />
                      Export PDF
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Excel Export */}
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileSpreadsheet className="h-5 w-5 text-green-600" />
                  Excel Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-muted-foreground space-y-2">
                  <div>• Data analysis format</div>
                  <div>• Multiple worksheets</div>
                  <div>• Filterable data</div>
                  <div>• Calculations & charts</div>
                </div>
                <Button
                  onClick={() => handleExport('excel')}
                  disabled={isExporting || complianceStatus !== 'approved'}
                  className="w-full"
                  variant="outline"
                >
                  {isExporting && exportType === 'excel' ? (
                    "Generating Excel..."
                  ) : (
                    <>
                      <FileSpreadsheet className="h-4 w-4 mr-2" />
                      Export Excel
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Export Information */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="space-y-2">
                  <h4 className="font-medium text-blue-900">Export Security & Audit</h4>
                  <div className="text-sm text-blue-700 space-y-1">
                    <div>• All exports are logged in audit trail (21 CFR Part 11)</div>
                    <div>• Export timestamp and user identity recorded</div>
                    <div>• Only QA-approved records can be exported</div>
                    <div>• Generated files include version control metadata</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Data Source Mapping */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Export Contents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="font-medium">Included Data:</div>
                  <div className="text-muted-foreground space-y-1">
                    <div>• Batch overview & timeline</div>
                    <div>• Growth stages progression</div>
                    <div>• Daily logs & environmental data</div>
                    <div>• Deviations & CAPAs</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="font-medium">Quality Records:</div>
                  <div className="text-muted-foreground space-y-1">
                    <div>• COA results & lab reports</div>
                    <div>• Packaging & dispatch records</div>
                    <div>• QA signatures & approvals</div>
                    <div>• Compliance scoring</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {complianceStatus !== 'approved' && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2 text-red-800">
                <AlertTriangle className="h-4 w-4" />
                <span className="font-medium">Export Restricted</span>
              </div>
              <p className="text-sm text-red-700 mt-1">
                This eBR must be approved by QA before it can be exported. Current status: {complianceStatus}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};