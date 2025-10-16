import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Droplets, Plus, Download } from 'lucide-react';

const Cleaning = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Cleaning & Sanitation</h1>
          <p className="text-muted-foreground">GMP cleaning and sanitation logs</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Logs
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Record
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Cleaning & Sanitation Records</CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <Droplets className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Cleaning management system coming soon</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Cleaning;