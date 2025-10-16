import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  AlertTriangle, 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Users,
  FileText,
  Download,
  TrendingUp,
  Grid3x3,
  Target,
  Shield
} from 'lucide-react';

interface RiskRecord {
  id: string;
  risk_id: string;
  description: string;
  category: string;
  likelihood: number;
  impact: number;
  risk_score: number;
  risk_level: string;
  mitigation: string;
  owner: string;
  status: string;
  review_date: string;
  linked_sops: string[];
  linked_capas: string[];
}

const getRiskColor = (level: string) => {
  switch (level?.toLowerCase()) {
    case 'critical': return 'destructive';
    case 'high': return 'destructive';
    case 'medium': return 'default';
    case 'low': return 'secondary';
    default: return 'outline';
  }
};

const calculateRiskLevel = (likelihood: number, impact: number) => {
  const score = likelihood * impact;
  if (score >= 20) return 'critical';
  if (score >= 15) return 'high';
  if (score >= 10) return 'medium';
  return 'low';
};

const RiskManagement = () => {
  const [records, setRecords] = useState<RiskRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [riskLevelFilter, setRiskLevelFilter] = useState<string>('');

  // Mock data for now
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      const mockData: RiskRecord[] = [
        {
          id: '1',
          risk_id: 'RISK-001',
          description: 'Power failure during critical cultivation phase',
          category: 'Environmental',
          likelihood: 3,
          impact: 5,
          risk_score: 15,
          risk_level: 'high',
          mitigation: 'Backup generator system, UPS for critical equipment',
          owner: 'John Smith',
          status: 'active',
          review_date: '2024-03-01',
          linked_sops: ['SOP-EMG-001'],
          linked_capas: []
        },
        {
          id: '2',
          risk_id: 'RISK-002',
          description: 'Cross-contamination between cultivation batches',
          category: 'Quality',
          likelihood: 2,
          impact: 4,
          risk_score: 8,
          risk_level: 'medium',
          mitigation: 'Strict hygiene protocols, batch segregation procedures',
          owner: 'Sarah Johnson',
          status: 'active',
          review_date: '2024-02-15',
          linked_sops: ['SOP-HYG-001', 'SOP-BAT-001'],
          linked_capas: ['CAPA-2024-003']
        },
        {
          id: '3',
          risk_id: 'RISK-003',
          description: 'Pest infestation in cultivation areas',
          category: 'Biological',
          likelihood: 4,
          impact: 4,
          risk_score: 16,
          risk_level: 'high',
          mitigation: 'Regular IPM inspections, quarantine procedures',
          owner: 'Mike Wilson',
          status: 'active',
          review_date: '2024-02-28',
          linked_sops: ['SOP-IPM-001'],
          linked_capas: []
        },
        {
          id: '4',
          risk_id: 'RISK-004',
          description: 'Equipment calibration drift',
          category: 'Technical',
          likelihood: 2,
          impact: 3,
          risk_score: 6,
          risk_level: 'low',
          mitigation: 'Scheduled calibration program, preventive maintenance',
          owner: 'Lisa Chen',
          status: 'active',
          review_date: '2024-04-01',
          linked_sops: ['SOP-CAL-001'],
          linked_capas: []
        }
      ];
      setRecords(mockData);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredRecords = records.filter(record => {
    const matchesSearch = !searchTerm || 
      record.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.risk_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.mitigation.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = !categoryFilter || record.category === categoryFilter;
    const matchesRiskLevel = !riskLevelFilter || record.risk_level === riskLevelFilter;
    
    return matchesSearch && matchesCategory && matchesRiskLevel;
  });

  const getRiskStats = () => {
    const critical = records.filter(r => r.risk_level === 'critical').length;
    const high = records.filter(r => r.risk_level === 'high').length;
    const medium = records.filter(r => r.risk_level === 'medium').length;
    const low = records.filter(r => r.risk_level === 'low').length;
    
    return { critical, high, medium, low, total: records.length };
  };

  const stats = getRiskStats();

  // Risk matrix data for heatmap
  const createRiskMatrix = () => {
    const matrix = [];
    for (let impact = 5; impact >= 1; impact--) {
      const row = [];
      for (let likelihood = 1; likelihood <= 5; likelihood++) {
        const risksInCell = records.filter(r => r.likelihood === likelihood && r.impact === impact);
        const riskLevel = calculateRiskLevel(likelihood, impact);
        row.push({
          likelihood,
          impact,
          count: risksInCell.length,
          riskLevel,
          risks: risksInCell
        });
      }
      matrix.push(row);
    }
    return matrix;
  };

  const riskMatrix = createRiskMatrix();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Risk Management</h1>
            <p className="text-muted-foreground">Risk register and FMEA/HACCP analysis</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="h-16 bg-muted animate-pulse rounded" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Risk Management</h1>
          <p className="text-muted-foreground">
            Risk register with FMEA/HACCP analysis and mitigation tracking
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Risk Register
          </Button>
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            FMEA Report
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Risk
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Critical Risks</p>
                <p className="text-2xl font-bold text-red-600">{stats.critical}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">High Risks</p>
                <p className="text-2xl font-bold text-orange-600">{stats.high}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Medium Risks</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.medium}</p>
              </div>
              <Target className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Low Risks</p>
                <p className="text-2xl font-bold text-green-600">{stats.low}</p>
              </div>
              <Shield className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="matrix" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="matrix" className="flex items-center gap-2">
            <Grid3x3 className="h-4 w-4" />
            Risk Matrix
          </TabsTrigger>
          <TabsTrigger value="register" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Risk Register
          </TabsTrigger>
          <TabsTrigger value="analysis" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Risk Analysis
          </TabsTrigger>
        </TabsList>

        <TabsContent value="matrix" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Grid3x3 className="h-4 w-4" />
                Risk Matrix (Likelihood vs Impact)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-6 gap-2">
                {/* Header row */}
                <div className="text-center font-medium text-sm">Impact →</div>
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="text-center font-medium text-sm">{i}</div>
                ))}
                
                {/* Matrix rows */}
                {riskMatrix.map((row, rowIndex) => (
                  <>
                    {/* Likelihood label */}
                    <div className="text-center font-medium text-sm flex items-center justify-center">
                      {5 - rowIndex}
                    </div>
                    {/* Matrix cells */}
                    {row.map((cell, cellIndex) => (
                      <div
                        key={cellIndex}
                        className={`
                          h-16 border rounded flex items-center justify-center text-sm font-medium cursor-pointer
                          ${cell.riskLevel === 'critical' ? 'bg-red-500 text-white' :
                            cell.riskLevel === 'high' ? 'bg-orange-400 text-white' :
                            cell.riskLevel === 'medium' ? 'bg-yellow-400 text-black' :
                            'bg-green-400 text-white'
                          }
                          ${cell.count > 0 ? 'ring-2 ring-primary' : ''}
                        `}
                        title={`Risks: ${cell.count}`}
                      >
                        {cell.count > 0 && (
                          <div className="text-center">
                            <div className="font-bold">{cell.count}</div>
                            <div className="text-xs">risk{cell.count !== 1 ? 's' : ''}</div>
                          </div>
                        )}
                      </div>
                    ))}
                  </>
                ))}
              </div>
              
              <div className="mt-4 flex justify-center">
                <div className="text-sm font-medium">← Likelihood</div>
              </div>

              <div className="mt-6 flex justify-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-500 rounded" />
                  <span className="text-sm">Critical (20-25)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-orange-400 rounded" />
                  <span className="text-sm">High (15-19)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-400 rounded" />
                  <span className="text-sm">Medium (10-14)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-400 rounded" />
                  <span className="text-sm">Low (1-9)</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="register" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filters & Search
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search risks..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="Environmental">Environmental</SelectItem>
                    <SelectItem value="Quality">Quality</SelectItem>
                    <SelectItem value="Biological">Biological</SelectItem>
                    <SelectItem value="Technical">Technical</SelectItem>
                    <SelectItem value="Operational">Operational</SelectItem>
                    <SelectItem value="Regulatory">Regulatory</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={riskLevelFilter} onValueChange={setRiskLevelFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Risk Levels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Risk Levels</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>

                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setCategoryFilter('');
                    setRiskLevelFilter('');
                  }}
                >
                  Clear All
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Risk Register Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Risk Register ({filteredRecords.length})</span>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <AlertTriangle className="h-4 w-4" />
                  {stats.critical + stats.high} high/critical risks
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Risk ID</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>L × I = Score</TableHead>
                    <TableHead>Risk Level</TableHead>
                    <TableHead>Mitigation</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.map((record) => (
                    <TableRow key={record.id} className="hover:bg-muted/50">
                      <TableCell className="font-mono text-sm font-medium">
                        {record.risk_id}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm max-w-md truncate block">
                          {record.description}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{record.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm">
                          <span>{record.likelihood}</span>
                          <span>×</span>
                          <span>{record.impact}</span>
                          <span>=</span>
                          <span className="font-medium">{record.risk_score}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getRiskColor(record.risk_level) as any}>
                          {record.risk_level.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm max-w-xs truncate block">
                          {record.mitigation}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{record.owner}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" title="View Details">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" title="Edit Risk">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analysis">
          <Card>
            <CardHeader>
              <CardTitle>Risk Analysis & Trends</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-8">
              <TrendingUp className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Risk analysis dashboard coming soon</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RiskManagement;