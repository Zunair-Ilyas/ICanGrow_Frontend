import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { LogComplaintDialog } from '@/components/complaints/LogComplaintDialog';
import { ComplaintsList } from '@/components/complaints/ComplaintsList';
import { RecallsList } from '@/components/complaints/RecallsList';

const Complaints = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleComplaintLogged = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Complaint & Recall</h1>
          <p className="text-muted-foreground">Customer complaints and product recall management</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <LogComplaintDialog onComplaintLogged={handleComplaintLogged} />
        </div>
      </div>
      
      <div className="space-y-6">
        <ComplaintsList key={refreshKey} />
        <RecallsList />
      </div>
    </div>
  );
};

export default Complaints;