import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { QMSService } from '@/services';
import { format, subDays, parseISO } from 'date-fns';

interface ChartData {
  date: string;
  temperature?: number;
  humidity?: number;
  co2_level?: number;
  ph_level?: number;
}

const EnvironmentalChart = () => {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [room, setRoom] = useState<string>('Grow Room 1');
  const [parameter, setParameter] = useState<string>('temperature');
  const [timeRange, setTimeRange] = useState<string>('7d');

  useEffect(() => {
    fetchChartData();
  }, [room, timeRange]);

  const qmsService = new QMSService();

  const fetchChartData = async () => {
    setLoading(true);
    try {
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 1;
      const startDate = subDays(new Date(), days);

      // Get environmental readings from QMS API
      const readingsResponse = await qmsService.getEnvironmentalReadings({
        room_name: room,
        date_from: startDate.toISOString().split('T')[0],
        limit: 100
      });
      const readingsData = readingsResponse.data;

      // Process chart data
      if (readingsData && readingsData.length > 0) {
        const chartData = readingsData.map(reading => ({
          date: format(parseISO(reading.recorded_at), 'MMM dd'),
          temperature: reading.temperature,
          humidity: reading.humidity,
          co2_level: reading.co2_level,
          ph_level: reading.ph_level
        }));

        setData(chartData);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error('Error fetching chart data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getParameterConfig = (param: string) => {
    switch (param) {
      case 'temperature':
        return {
          color: '#ef4444',
          label: 'Temperature (°C)',
          unit: '°C'
        };
      case 'humidity':
        return {
          color: '#3b82f6',
          label: 'Humidity (%)',
          unit: '%'
        };
      case 'co2_level':
        return {
          color: '#10b981',
          label: 'CO₂ (ppm)',
          unit: 'ppm'
        };
      case 'ph_level':
        return {
          color: '#f59e0b',
          label: 'pH Level',
          unit: ''
        };
      default:
        return {
          color: '#6b7280',
          label: 'Value',
          unit: ''
        };
    }
  };

  const config = getParameterConfig(parameter);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Environmental Trends</CardTitle>
          <div className="flex space-x-2">
            <Select value={room} onValueChange={setRoom}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Grow Room 1">Grow Room 1</SelectItem>
                <SelectItem value="Grow Room 2">Grow Room 2</SelectItem>
                <SelectItem value="Grow Room 3">Grow Room 3</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={parameter} onValueChange={setParameter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="temperature">Temperature</SelectItem>
                <SelectItem value="humidity">Humidity</SelectItem>
                <SelectItem value="co2_level">CO₂ Level</SelectItem>
                <SelectItem value="ph_level">pH Level</SelectItem>
              </SelectContent>
            </Select>

            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1d">1 Day</SelectItem>
                <SelectItem value="7d">7 Days</SelectItem>
                <SelectItem value="30d">30 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-[300px] flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Loading chart data...</div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="date" 
                className="text-xs fill-muted-foreground"
              />
              <YAxis 
                className="text-xs fill-muted-foreground"
              />
              <Tooltip 
                contentStyle={{
                  background: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  color: 'hsl(var(--card-foreground))'
                }}
                formatter={(value: any) => [`${value}${config.unit}`, config.label]}
              />
              <Line
                type="monotone"
                dataKey={parameter}
                stroke={config.color}
                strokeWidth={2}
                dot={{ fill: config.color, strokeWidth: 2 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default EnvironmentalChart;