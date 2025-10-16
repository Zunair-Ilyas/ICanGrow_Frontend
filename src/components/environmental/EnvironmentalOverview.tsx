import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, Thermometer, Droplets, Wind, Activity } from 'lucide-react';
import { QMSService } from '@/services';
import { cn } from '@/lib/utils';

interface EnvironmentalReading {
  id: string;
  room_name: string;
  temperature: number | null;
  humidity: number | null;
  co2_level: number | null;
  ph_level: number | null;
  recorded_at: string;
  status: 'normal' | 'warning' | 'critical' | 'alert';
  batch_id: string | null;
}

interface Threshold {
  parameter: string;
  stage_name: string;
  min_value: number;
  max_value: number;
  target_value: number;
  is_critical: boolean;
}

const EnvironmentalOverview = () => {
  const [readings, setReadings] = useState<EnvironmentalReading[]>([]);
  const [thresholds, setThresholds] = useState<Threshold[]>([]);
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState<number>(0);

  useEffect(() => {
    fetchData();
  }, []);

  const qmsService = new QMSService();

  const fetchData = async () => {
    try {
      // Get environmental readings from QMS API
      const readingsResponse = await qmsService.getEnvironmentalReadings({
        limit: 100
      });
      const readingsData = readingsResponse.data;

      // Get environmental thresholds
      const thresholdsData = await qmsService.getEnvironmentalThresholds();

      // Process environmental readings data
      const combinedData = readingsData.map(reading => ({
        ...reading,
        room_name: reading.room_name || 'Unknown Room',
        status: reading.status || 'normal'
      }));

      if (combinedData.length > 0) {
        // Get latest reading per room
        const latestByRoom = combinedData.reduce((acc, reading) => {
          if (!acc[reading.room_name] || new Date(reading.recorded_at) > new Date(acc[reading.room_name].recorded_at)) {
            acc[reading.room_name] = reading;
          }
          return acc;
        }, {} as Record<string, any>);

        // Calculate status based on thresholds
        const latestReadings = Object.values(latestByRoom).map((reading: any) => {
          let calculatedStatus = 'normal';
          
          if (thresholdsData) {
            // Check each parameter against thresholds
            ['temperature', 'humidity', 'co2_level', 'ph_level'].forEach(param => {
              const value = reading[param];
              if (value) {
                const paramStatus = getParameterStatus(value, param, thresholdsData);
                if (paramStatus.status === 'critical') calculatedStatus = 'critical';
                else if (paramStatus.status === 'warning' && calculatedStatus === 'normal') calculatedStatus = 'warning';
              }
            });
          }

          return {
            ...reading,
            status: calculatedStatus as 'normal' | 'warning' | 'critical' | 'alert'
          };
        });

        setReadings(latestReadings);

        // Count alerts
        const alertCount = latestReadings.filter(r => r.status === 'alert' || r.status === 'critical').length;
        setAlerts(alertCount);
      }

      if (thresholdsData) {
        setThresholds(thresholdsData);
      }
    } catch (error) {
      console.error('Error fetching environmental data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getParameterStatus = (value: number | null, parameter: string, thresholds: Threshold[]) => {
    if (!value) return { status: 'normal', color: 'text-muted-foreground' };

    const threshold = thresholds.find(t => t.parameter === parameter && t.stage_name === 'general');
    if (!threshold) return { status: 'normal', color: 'text-foreground' };

    if (value < threshold.min_value || value > threshold.max_value) {
      return { 
        status: threshold.is_critical ? 'critical' : 'warning', 
        color: threshold.is_critical ? 'text-destructive' : 'text-orange-500' 
      };
    }

    return { status: 'normal', color: 'text-emerald-500' };
  };

  const formatLastUpdate = (timestamp: string) => {
    const now = new Date();
    const recorded = new Date(timestamp);
    const diffMinutes = Math.floor((now.getTime() - recorded.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return `${Math.floor(diffMinutes / 1440)}d ago`;
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-3">
              <div className="h-4 bg-muted rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="h-8 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const roomNames = [...new Set(readings.map(r => r.room_name))];

  return (
    <div className="space-y-6">
      {/* Alert Summary */}
      {alerts > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-destructive">
              <AlertTriangle className="mr-2 h-5 w-5" />
              Environmental Alerts ({alerts})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {alerts} room{alerts !== 1 ? 's' : ''} with environmental conditions outside acceptable ranges
            </p>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue={roomNames[0] || 'overview'} className="space-y-4">
        <TabsList className="grid grid-cols-2 lg:grid-cols-4 w-full">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          {roomNames.slice(0, 3).map((room) => (
            <TabsTrigger key={room} value={room}>
              {room}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {readings.map((reading) => (
              <Card key={reading.id} className={cn(
                "transition-colors",
                reading.status === 'critical' && "border-destructive/50 bg-destructive/5",
                reading.status === 'alert' && "border-destructive/50 bg-destructive/5",
                reading.status === 'warning' && "border-orange-500/50 bg-orange-500/5"
              )}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    {reading.room_name}
                    {(reading.status === 'critical' || reading.status === 'alert') && (
                      <Badge variant="destructive" className="text-xs">
                        Alert
                      </Badge>
                    )}
                    {reading.status === 'warning' && (
                      <Badge variant="secondary" className="text-xs bg-orange-500/10 text-orange-600 border-orange-500/20">
                        Warning
                      </Badge>
                    )}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Updated {formatLastUpdate(reading.recorded_at)}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  {reading.temperature && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Thermometer className="mr-2 h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">Temperature</span>
                      </div>
                      <span className={cn(
                        "font-medium",
                        getParameterStatus(reading.temperature, 'temperature', thresholds).color
                      )}>
                        {reading.temperature}°C
                      </span>
                    </div>
                  )}
                  
                  {reading.humidity && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Droplets className="mr-2 h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">Humidity</span>
                      </div>
                      <span className={cn(
                        "font-medium",
                        getParameterStatus(reading.humidity, 'humidity', thresholds).color
                      )}>
                        {reading.humidity}%
                      </span>
                    </div>
                  )}
                  
                  {reading.co2_level && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Wind className="mr-2 h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">CO₂</span>
                      </div>
                      <span className="font-medium text-foreground">
                        {reading.co2_level} ppm
                      </span>
                    </div>
                  )}
                  
                  {reading.ph_level && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Activity className="mr-2 h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">pH Level</span>
                      </div>
                      <span className="font-medium text-foreground">
                        {reading.ph_level}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {roomNames.map((roomName) => {
          const roomReadings = readings.filter(r => r.room_name === roomName);
          if (roomReadings.length === 0) return null;

          const reading = roomReadings[0];
          
          return (
            <TabsContent key={roomName} value={roomName} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {reading.temperature && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center">
                        <Thermometer className="mr-2 h-4 w-4" />
                        Temperature
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-foreground">{reading.temperature}°C</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Target: 18-26°C
                      </p>
                    </CardContent>
                  </Card>
                )}

                {reading.humidity && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center">
                        <Droplets className="mr-2 h-4 w-4" />
                        Humidity
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-foreground">{reading.humidity}%</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Target: 40-70%
                      </p>
                    </CardContent>
                  </Card>
                )}

                {reading.co2_level && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center">
                        <Wind className="mr-2 h-4 w-4" />
                        CO₂ Level
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-foreground">{reading.co2_level}</div>
                      <p className="text-xs text-muted-foreground mt-1">ppm</p>
                    </CardContent>
                  </Card>
                )}

                {reading.ph_level && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center">
                        <Activity className="mr-2 h-4 w-4" />
                        pH Level
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-foreground">{reading.ph_level}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Optimal: 5.5-6.5
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Environmental Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <Badge variant={reading.status === 'normal' ? 'secondary' : 'destructive'}>
                      {reading.status === 'normal' ? 'All Systems Normal' : 'Attention Required'}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Last updated {formatLastUpdate(reading.recorded_at)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
};

export default EnvironmentalOverview;