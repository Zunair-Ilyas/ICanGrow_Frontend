import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf, LogIn } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-2xl text-center space-y-8">
        <div className="flex items-center justify-center mb-8">
          <div className="p-4 bg-primary rounded-full">
            <Leaf className="h-12 w-12 text-primary-foreground" />
          </div>
        </div>
        
        <div>
          <h1 className="text-4xl font-bold mb-4 text-foreground">ICANNGROW</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Comprehensive Cannabis Cultivation Management System
          </p>
        </div>

        <Card className="text-left">
          <CardHeader>
            <CardTitle>Complete ERP Solution for Cannabis Operations</CardTitle>
            <CardDescription>
              Manage your entire cultivation workflow with integrated modules
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-semibold text-foreground mb-2">ERP - Cultivation</h4>
                <ul className="text-muted-foreground space-y-1">
                  <li>• Growth Cycle Management</li>
                  <li>• Batch Tracking</li>
                  <li>• Environmental Monitoring</li>
                  <li>• Daily Activity Logs</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">QMS - Quality</h4>
                <ul className="text-muted-foreground space-y-1">
                  <li>• Standard Operating Procedures</li>
                  <li>• Deviation Management</li>
                  <li>• Audit Management</li>
                  <li>• COA Record Keeping</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">Sales & CRM</h4>
                <ul className="text-muted-foreground space-y-1">
                  <li>• Client Management</li>
                  <li>• Dispatch Operations</li>
                  <li>• Inventory Tracking</li>
                  <li>• Order Management</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">Procurement</h4>
                <ul className="text-muted-foreground space-y-1">
                  <li>• Supplier Management</li>
                  <li>• Purchase Orders</li>
                  <li>• Goods Received</li>
                  <li>• PPE Inventory</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button 
          onClick={() => navigate('/auth')} 
          size="lg" 
          className="text-lg px-8 py-3"
        >
          <LogIn className="mr-2 h-5 w-5" />
          Get Started
        </Button>
      </div>
    </div>
  );
};

export default Index;
