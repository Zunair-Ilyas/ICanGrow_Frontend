import React, { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarIcon, MapPin, Plus } from 'lucide-react';
import { format } from 'date-fns';

interface Audit {
  id: string;
  audit_number: string;
  title: string;
  type: 'internal' | 'external';
  scheduled_date: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  location: string;
  auditor: string;
}

interface AuditCalendarProps {
  audits: Audit[];
  onScheduleAudit: () => void;
  onAuditClick: (audit: Audit) => void;
}

const AuditCalendar: React.FC<AuditCalendarProps> = ({
  audits,
  onScheduleAudit,
  onAuditClick
}) => {
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedFacility, setSelectedFacility] = useState<string>('all');

  // Get unique facilities from audits
  const facilities = Array.from(new Set(audits.map(audit => audit.location))).filter(Boolean);

  // Filter audits by selected facility
  const filteredAudits = selectedFacility === 'all' 
    ? audits 
    : audits.filter(audit => audit.location === selectedFacility);

  // Get audits for selected date
  const selectedDateAudits = selectedDate
    ? filteredAudits.filter(audit => {
        const auditDate = new Date(audit.scheduled_date);
        return auditDate.toDateString() === selectedDate.toDateString();
      })
    : [];

  // Get dates that have audits for calendar highlighting
  const auditDates = filteredAudits
    .map(audit => new Date(audit.scheduled_date))
    .filter(date => !isNaN(date.getTime()));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'in_progress':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'completed':
        return 'bg-green-500/10 text-green-700 border-green-200';
      case 'cancelled':
        return 'bg-red-500/10 text-red-700 border-red-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getTypeColor = (type: string) => {
    return type === 'internal' 
      ? 'bg-primary/10 text-primary border-primary/20'
      : 'bg-secondary/10 text-secondary-foreground border-secondary/20';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Calendar View */}
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Audit Calendar
            </CardTitle>
            <Button onClick={onScheduleAudit} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Schedule
            </Button>
          </div>
          
          <Select value={selectedFacility} onValueChange={setSelectedFacility}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Filter by facility" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Facilities</SelectItem>
              {facilities.map(facility => (
                <SelectItem key={facility} value={facility}>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {facility}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>

        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            modifiers={{
              audit: auditDates
            }}
            modifiersClassNames={{
              audit: "bg-primary/20 text-primary-foreground font-medium"
            }}
            className="rounded-md border"
          />
        </CardContent>
      </Card>

      {/* Audit Details for Selected Date */}
      <Card>
        <CardHeader>
          <CardTitle>
            {selectedDate 
              ? `Audits on ${format(selectedDate, 'PPP')}`
              : 'Select a date to view audits'
            }
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {selectedDate ? (
            selectedDateAudits.length > 0 ? (
              selectedDateAudits.map(audit => (
                <div
                  key={audit.id}
                  className="p-4 border border-border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => onAuditClick(audit)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-medium text-foreground">{audit.title}</h4>
                      <p className="text-sm text-muted-foreground">{audit.audit_number}</p>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={getTypeColor(audit.type)}>
                        {audit.type}
                      </Badge>
                      <Badge className={getStatusColor(audit.status)}>
                        {audit.status}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {audit.location}
                    </div>
                    <span>Auditor: {audit.auditor}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No audits scheduled for this date</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-4"
                  onClick={onScheduleAudit}
                >
                  Schedule Audit
                </Button>
              </div>
            )
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Click on a date to view scheduled audits</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AuditCalendar;