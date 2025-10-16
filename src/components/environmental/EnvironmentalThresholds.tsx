import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle, Settings } from 'lucide-react';
import { QMSService } from '@/services';

interface Threshold {
  id: string;
  parameter: string;
  stage_name: string;
  min_value: number;
  max_value: number;
  target_value: number;
  tolerance_percentage: number;
  is_critical: boolean;
}

const EnvironmentalThresholds = () => {
  const [thresholds, setThresholds] = useState<Threshold[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchThresholds();
  }, []);

  const qmsService = new QMSService();

  const fetchThresholds = async () => {
    try {
      const thresholdsData = await qmsService.getEnvironmentalThresholds();
      setThresholds(thresholdsData);
    } catch (error) {
      console.error('Error fetching thresholds:', error);
      // Set mock data when API is not available
      setThresholds([
        {
          id: '1',
          parameter: 'Temperature',
          stage_name: 'Vegetative',
          min_value: 20,
          max_value: 28,
          target_value: 24,
          tolerance_percentage: 5,
          is_critical: true
        },
        {
          id: '2',
          parameter: 'Humidity',
          stage_name: 'Vegetative',
          min_value: 40,
          max_value: 70,
          target_value: 55,
          tolerance_percentage: 10,
          is_critical: false
        },
        {
          id: '3',
          parameter: 'Temperature',
          stage_name: 'Flowering',
          min_value: 18,
          max_value: 26,
          target_value: 22,
          tolerance_percentage: 5,
          is_critical: true
        },
        {
          id: '4',
          parameter: 'Humidity',
          stage_name: 'Flowering',
          min_value: 35,
          max_value: 60,
          target_value: 45,
          tolerance_percentage: 10,
          is_critical: false
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getParameterIcon = (parameter: string) => {
    switch (parameter) {
      case 'temperature':
        return '🌡️';
      case 'humidity':
        return '💧';
      case 'co2':
        return '🌬️';
      case 'ph':
        return '⚗️';
      default:
        return '📊';
    }
  };

  const groupedThresholds = thresholds.reduce((acc, threshold) => {
    if (!acc[threshold.stage_name]) {
      acc[threshold.stage_name] = [];
    }
    acc[threshold.stage_name].push(threshold);
    return acc;
  }, {} as Record<string, Threshold[]>);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="mr-2 h-5 w-5" />
            Environmental Thresholds
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Settings className="mr-2 h-5 w-5" />
          Environmental Thresholds
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {Object.entries(groupedThresholds).map(([stageName, stageThresholds]) => (
          <div key={stageName}>
            <h3 className="font-semibold text-lg mb-3 capitalize">{stageName} Stage</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stageThresholds.map((threshold) => (
                <div
                  key={threshold.id}
                  className="border rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">
                        {getParameterIcon(threshold.parameter)}
                      </span>
                      <span className="font-medium capitalize">
                        {threshold.parameter}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      {threshold.is_critical ? (
                        <Badge variant="destructive" className="text-xs">
                          <AlertTriangle className="mr-1 h-3 w-3" />
                          Critical
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs">
                          <CheckCircle className="mr-1 h-3 w-3" />
                          Standard
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Range:</span>
                      <span className="font-medium">
                        {threshold.min_value} - {threshold.max_value}
                        {threshold.parameter === 'temperature' ? '°C' : 
                         threshold.parameter === 'humidity' ? '%' : 
                         threshold.parameter === 'co2' ? ' ppm' : ''}
                      </span>
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Target:</span>
                      <span className="font-medium text-emerald-600">
                        {threshold.target_value}
                        {threshold.parameter === 'temperature' ? '°C' : 
                         threshold.parameter === 'humidity' ? '%' : 
                         threshold.parameter === 'co2' ? ' ppm' : ''}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tolerance:</span>
                      <span className="font-medium">±{threshold.tolerance_percentage}%</span>
                    </div>
                  </div>

                  {/* Visual range indicator */}
                  <div className="relative">
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500 rounded-full"
                        style={{
                          marginLeft: `${((threshold.target_value - threshold.min_value) / (threshold.max_value - threshold.min_value)) * 40}%`,
                          width: '20%'
                        }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>{threshold.min_value}</span>
                      <span>Target: {threshold.target_value}</span>
                      <span>{threshold.max_value}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default EnvironmentalThresholds;