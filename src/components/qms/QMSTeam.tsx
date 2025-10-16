import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  UserCheck, 
  Shield, 
  Award, 
  Clock, 
  BarChart3,
  Plus,
  Settings
} from 'lucide-react';
import { QMSService } from '@/services';

interface TeamMember {
  id: string;
  user_id: string;
  qms_area: string;
  responsibility_level: string;
  specializations?: string[];
  workload_capacity: number;
  is_active: boolean;
  assigned_date: string;
  profile?: {
    full_name: string;
    role: string;
  };
}

interface QMSArea {
  name: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

export function QMSTeam() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  const qmsAreas: Record<string, QMSArea> = {
    quality_control: {
      name: 'Quality Control',
      icon: <Shield className="h-4 w-4" />,
      color: 'text-blue-600',
      description: 'Testing, inspection, and quality assurance'
    },
    auditing: {
      name: 'Auditing',
      icon: <BarChart3 className="h-4 w-4" />,
      color: 'text-green-600',
      description: 'Internal audits and compliance monitoring'
    },
    compliance: {
      name: 'Compliance',
      icon: <UserCheck className="h-4 w-4" />,
      color: 'text-purple-600',
      description: 'Regulatory compliance and documentation'
    },
    documentation: {
      name: 'Documentation',
      icon: <Award className="h-4 w-4" />,
      color: 'text-orange-600',
      description: 'SOP management and document control'
    },
    training: {
      name: 'Training',
      icon: <Users className="h-4 w-4" />,
      color: 'text-red-600',
      description: 'Staff training and competency management'
    }
  };

  const qmsService = new QMSService();

  const fetchTeamMembers = async () => {
    try {
      const teamData = await qmsService.getQMSTeam();
      
      // Add mock profile data since API might not include it
      const processedTeamMembers = teamData.map(member => ({
        ...member,
        profile: {
          full_name: `User ${member.user_id.slice(-4)}`,
          role: member.responsibility_level
        }
      }));

      setTeamMembers(processedTeamMembers);
    } catch (error) {
      console.error('Error fetching team members:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const getResponsibilityColor = (level: string) => {
    switch (level) {
      case 'lead': return 'default';
      case 'supervisor': return 'secondary';
      case 'team_member': return 'outline';
      case 'reviewer': return 'destructive';
      default: return 'outline';
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const teamMembersByArea = teamMembers.reduce((acc, member) => {
    if (!acc[member.qms_area]) {
      acc[member.qms_area] = [];
    }
    acc[member.qms_area].push(member);
    return acc;
  }, {} as Record<string, TeamMember[]>);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Team Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Team Members</p>
                <p className="text-2xl font-bold">
                  {teamMembers.length}
                </p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Area Leaders</p>
                <p className="text-2xl font-bold text-green-600">
                  {teamMembers.filter(m => m.responsibility_level === 'lead').length}
                </p>
              </div>
              <Shield className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Average Workload</p>
                <p className="text-2xl font-bold text-blue-600">
                  {Math.round(teamMembers.reduce((sum, m) => sum + m.workload_capacity, 0) / teamMembers.length || 0)}%
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">QMS Areas Covered</p>
                <p className="text-2xl font-bold text-purple-600">
                  {Object.keys(teamMembersByArea).length}
                </p>
              </div>
              <Award className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* QMS Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Object.entries(qmsAreas).map(([areaKey, area]) => {
          const areaMembers = teamMembersByArea[areaKey] || [];
          const areaLead = areaMembers.find(m => m.responsibility_level === 'lead');
          const averageWorkload = areaMembers.length > 0 
            ? Math.round(areaMembers.reduce((sum, m) => sum + m.workload_capacity, 0) / areaMembers.length)
            : 0;

          return (
            <Card key={areaKey}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={area.color}>
                      {area.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold">{area.name}</h3>
                      <p className="text-sm text-muted-foreground font-normal">
                        {area.description}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline">
                    {areaMembers.length} member{areaMembers.length !== 1 ? 's' : ''}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {areaMembers.length > 0 ? (
                  <div className="space-y-4">
                    {/* Area Lead */}
                    {areaLead && (
                      <div className="border-l-2 border-primary pl-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs">
                                {getInitials(areaLead.profile?.full_name || 'UN')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sm">
                                {areaLead.profile?.full_name || 'Unknown'}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Area Lead • {areaLead.profile?.role}
                              </p>
                            </div>
                          </div>
                          <Badge variant={getResponsibilityColor(areaLead.responsibility_level) as any} className="text-xs">
                            Lead
                          </Badge>
                        </div>
                        
                        {areaLead.specializations && areaLead.specializations.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-2">
                            {areaLead.specializations.map((spec, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {spec.replace(/_/g, ' ')}
                              </Badge>
                            ))}
                          </div>
                        )}
                        
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">Workload:</span>
                          <Progress value={areaLead.workload_capacity} className="flex-1 h-2" />
                          <span className="text-xs font-medium">{areaLead.workload_capacity}%</span>
                        </div>
                      </div>
                    )}

                    {/* Other Team Members */}
                    {areaMembers.filter(m => m.responsibility_level !== 'lead').map(member => (
                      <div key={member.id} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-xs">
                              {getInitials(member.profile?.full_name || 'UN')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">
                              {member.profile?.full_name || 'Unknown'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {member.responsibility_level.replace(/_/g, ' ')} • {member.profile?.role}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-12 h-2 bg-muted rounded">
                            <div 
                              className="h-full bg-primary rounded" 
                              style={{ width: `${member.workload_capacity}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground w-8">
                            {member.workload_capacity}%
                          </span>
                        </div>
                      </div>
                    ))}

                    {/* Area Statistics */}
                    <div className="pt-2 border-t">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Avg. Workload:</span>
                          <span className="ml-2 font-medium">{averageWorkload}%</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Members:</span>
                          <span className="ml-2 font-medium">{areaMembers.length}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <Users className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">No team members assigned to this area</p>
                    <Button variant="outline" size="sm" className="mt-2">
                      <Plus className="h-4 w-4 mr-2" />
                      Assign Member
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Team Management Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Team Management</span>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Team Member
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-auto flex-col gap-2 p-4">
              <Settings className="h-6 w-6" />
              <span>Manage Assignments</span>
              <span className="text-xs text-muted-foreground">
                Update roles and responsibilities
              </span>
            </Button>
            
            <Button variant="outline" className="h-auto flex-col gap-2 p-4">
              <BarChart3 className="h-6 w-6" />
              <span>Workload Analysis</span>
              <span className="text-xs text-muted-foreground">
                Review capacity and distribution
              </span>
            </Button>
            
            <Button variant="outline" className="h-auto flex-col gap-2 p-4">
              <Clock className="h-6 w-6" />
              <span>Training Schedule</span>
              <span className="text-xs text-muted-foreground">
                Plan competency development
              </span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
