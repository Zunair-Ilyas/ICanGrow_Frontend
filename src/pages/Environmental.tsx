import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Activity, BarChart3, Settings } from 'lucide-react';
import EnvironmentalOverview from '@/components/environmental/EnvironmentalOverview';
import EnvironmentalChart from '@/components/environmental/EnvironmentalChart';
import EnvironmentalThresholds from '@/components/environmental/EnvironmentalThresholds';

const Environmental = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Environmental Monitoring</h1>
          <p className="text-muted-foreground">
            Monitor and control environmental conditions across all grow rooms
          </p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview" className="flex items-center">
            <Activity className="mr-2 h-4 w-4" />
            Live Monitoring
          </TabsTrigger>
          <TabsTrigger value="trends" className="flex items-center">
            <BarChart3 className="mr-2 h-4 w-4" />
            Historical Trends
          </TabsTrigger>
          <TabsTrigger value="thresholds" className="flex items-center">
            <Settings className="mr-2 h-4 w-4" />
            Thresholds
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <EnvironmentalOverview />
        </TabsContent>

        <TabsContent value="trends">
          <EnvironmentalChart />
        </TabsContent>

        <TabsContent value="thresholds">
          <EnvironmentalThresholds />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Environmental;