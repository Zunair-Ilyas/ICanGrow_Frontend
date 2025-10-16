import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import ValidationStats from '@/components/validation/ValidationStats';
import ValidationList from '@/components/validation/ValidationList';
import CreateValidationDialog from '@/components/validation/CreateValidationDialog';

const Validation = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Validation & Qualification</h1>
          <p className="text-muted-foreground">Process validation and equipment qualification</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Validations
          </Button>
          <CreateValidationDialog />
        </div>
      </div>
      
      <ValidationStats />
      <ValidationList />
    </div>
  );
};

export default Validation;