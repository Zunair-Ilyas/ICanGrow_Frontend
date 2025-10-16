import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings as SettingsIcon } from 'lucide-react';

const Settings = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">
            System configuration and application settings
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <SettingsIcon className="mr-2 h-5 w-5" />
            System Settings
          </CardTitle>
          <CardDescription>
            Application configuration and settings management coming soon
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-8">
          <SettingsIcon className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Settings management features will be available here</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;