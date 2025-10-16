import { useState } from 'react';
import { COAList } from '@/components/coa/COAList';
import { COAStats } from '@/components/coa/COAStats';
import { CreateCOADialog } from '@/components/coa/CreateCOADialog';
import { COADetailDialog } from '@/components/coa/COADetailDialog';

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

const COARecords = () => {
  const [selectedCOA, setSelectedCOA] = useState<COARecord | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const handleViewCOA = (coa: COARecord) => {
    setSelectedCOA(coa);
    setDetailDialogOpen(true);
  };

  const handleEditCOA = (coa: COARecord) => {
    setSelectedCOA(coa);
    // TODO: Open COA edit form
    console.log('Edit COA:', coa);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Certificate of Analysis Records</h1>
          <p className="text-muted-foreground">
            Manage lab testing results and COA documentation
          </p>
        </div>
        <CreateCOADialog />
      </div>

      <COAStats />
      
      <COAList 
        onViewCOA={handleViewCOA}
        onEditCOA={handleEditCOA}
      />

      <COADetailDialog
        coa={selectedCOA}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
      />
    </div>
  );
};

export default COARecords;