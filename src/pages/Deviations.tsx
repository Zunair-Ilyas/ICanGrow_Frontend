import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DeviationsList } from '@/components/deviations/DeviationsList';
import { CAPAList } from '@/components/capa/CAPAList';

const Deviations = () => {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('deviations');

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'capa') {
      setActiveTab('capa');
    } else {
      setActiveTab('deviations');
    }
  }, [searchParams]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Deviations & CAPA</h1>
          <p className="text-muted-foreground">
            GMP-compliant deviation tracking and corrective/preventive actions
          </p>
        </div>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="deviations">Deviations</TabsTrigger>
          <TabsTrigger value="capa">CAPA Records</TabsTrigger>
        </TabsList>
        
        <TabsContent value="deviations">
          <DeviationsList />
        </TabsContent>
        
        <TabsContent value="capa">
          <CAPAList />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Deviations;