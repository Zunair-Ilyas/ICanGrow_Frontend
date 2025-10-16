import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  CheckCircle, 
  BarChart3,
  Leaf,
  Calendar
} from 'lucide-react';
import { ERPService } from '@/services';

interface BatchYieldAnalysis {
  batch_id: string;
  batch_name: string;
  strain: string;
  initial_plant_count: number;
  current_plant_count: number;
  survival_rate_percent: number;
  avg_temperature: number;
  avg_humidity: number;
  total_log_count: number;
  missing_days_count: number;
}

interface DailyLogInsightsProps {
  className?: string;
}

export const DailyLogInsights: React.FC<DailyLogInsightsProps> = ({ className }) => {
  const [yieldAnalysis, setYieldAnalysis] = useState<BatchYieldAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState({
    totalBatches: 0,
    avgSurvivalRate: 0,
    complianceBatches: 0,
    atRiskBatches: 0,
    wellPerformingBatches: 0
  });

  useEffect(() => {
    fetchYieldAnalysis();
  }, []);

  const fetchYieldAnalysis = async () => {
    setLoading(true);
    try {
      const erpService = new ERPService();
      const response = await erpService.getBatchYieldAnalysis();
      
      if (response.success) {
        setYieldAnalysis(response.data || []);
        calculateInsights(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching yield analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateInsights = (data: BatchYieldAnalysis[]) => {
    const totalBatches = data.length;
    const avgSurvivalRate = totalBatches > 0 
      ? data.reduce((sum, batch) => sum + (batch.survival_rate_percent || 0), 0) / totalBatches 
      : 0;
    
    const complianceBatches = data.filter(batch => 
      (batch.missing_days_count || 0) <= 1
    ).length;
    
    const atRiskBatches = data.filter(batch => 
      (batch.missing_days_count || 0) > 1 && (batch.missing_days_count || 0) <= 3
    ).length;
    
    const wellPerformingBatches = data.filter(batch => 
      (batch.survival_rate_percent || 0) >= 95 && (batch.missing_days_count || 0) <= 1
    ).length;

    setInsights({
      totalBatches,
      avgSurvivalRate,
      complianceBatches,
      atRiskBatches,
      wellPerformingBatches
    });
  };

  const getPerformanceColor = (survivalRate: number, missingDays: number) => {
    if (survivalRate >= 95 && missingDays <= 1) return 'text-green-600';
    if (survivalRate >= 85 && missingDays <= 2) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPerformanceBadge = (survivalRate: number, missingDays: number) => {
    if (survivalRate >= 95 && missingDays <= 1) {
      return <Badge className="bg-green-100 text-green-800">Excellent</Badge>;
    }
    if (survivalRate >= 85 && missingDays <= 2) {
      return <Badge className="bg-yellow-100 text-yellow-800">Good</Badge>;
    }
    return <Badge variant="destructive">Needs Attention</Badge>;
  };

  if (loading) {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="animate-pulse bg-muted h-40 rounded-lg"></div>
        <div className="animate-pulse bg-muted h-64 rounded-lg"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Batches</p>
                <p className="text-2xl font-bold">{insights.totalBatches}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Survival Rate</p>
                <p className="text-2xl font-bold">{insights.avgSurvivalRate.toFixed(1)}%</p>
              </div>
              <Leaf className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Compliant Batches</p>
                <p className="text-2xl font-bold">{insights.complianceBatches}</p>
                <p className="text-xs text-muted-foreground">≤1 missing days</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">At Risk</p>
                <p className="text-2xl font-bold">{insights.atRiskBatches}</p>
                <p className="text-xs text-muted-foreground">Missing logs</p>
              </div>
              <AlertCircle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Batch Performance Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Batch Performance Analysis
          </CardTitle>
          <CardDescription>
            Real-time performance metrics powered by daily log data
          </CardDescription>
        </CardHeader>
        <CardContent>
          {yieldAnalysis.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No batch data available
            </div>
          ) : (
            <div className="space-y-4">
              {yieldAnalysis.map((batch) => (
                <div key={batch.batch_id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-medium">{batch.batch_name}</h4>
                      <p className="text-sm text-muted-foreground">{batch.strain}</p>
                    </div>
                    {getPerformanceBadge(
                      batch.survival_rate_percent || 0, 
                      batch.missing_days_count || 0
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Survival Rate */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Survival Rate</span>
                        <span className={`text-sm font-bold ${getPerformanceColor(
                          batch.survival_rate_percent || 0, 
                          batch.missing_days_count || 0
                        )}`}>
                          {(batch.survival_rate_percent || 0).toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={batch.survival_rate_percent || 0} className="h-2" />
                      <div className="text-xs text-muted-foreground">
                        {batch.current_plant_count || 0} of {batch.initial_plant_count || 0} plants
                      </div>
                    </div>

                    {/* Environmental Averages */}
                    <div className="space-y-2">
                      <span className="text-sm font-medium">Environment</span>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Avg Temperature:</span>
                          <span>{batch.avg_temperature ? `${batch.avg_temperature.toFixed(1)}°C` : 'N/A'}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span>Avg Humidity:</span>
                          <span>{batch.avg_humidity ? `${batch.avg_humidity.toFixed(1)}%` : 'N/A'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Logging Compliance */}
                    <div className="space-y-2">
                      <span className="text-sm font-medium">Logging Status</span>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Total Logs:</span>
                          <span>{batch.total_log_count || 0}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span>Missing Days:</span>
                          <span className={
                            (batch.missing_days_count || 0) > 3 ? 'text-red-600' :
                            (batch.missing_days_count || 0) > 1 ? 'text-yellow-600' : 
                            'text-green-600'
                          }>
                            {batch.missing_days_count || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Key Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Key Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-green-800">
                  {insights.wellPerformingBatches} batches performing excellently
                </p>
                <p className="text-xs text-green-600">
                  ≥95% survival rate with consistent daily monitoring
                </p>
              </div>
            </div>

            {insights.atRiskBatches > 0 && (
              <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg">
                <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-orange-800">
                    {insights.atRiskBatches} batches need attention
                  </p>
                  <p className="text-xs text-orange-600">
                    Missing daily logs may trigger compliance deviations
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
              <BarChart3 className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-800">
                  Daily logs now power yield predictions and compliance tracking
                </p>
                <p className="text-xs text-blue-600">
                  Environmental data feeds into automated quality assessments
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};