import { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, ChevronLeft, ChevronRight, Clock, Users, MapPin, AlertTriangle } from 'lucide-react';
import { QMSService } from '@/services';
import { cn } from '@/lib/utils';

interface ScheduleEvent {
  id: string;
  title: string;
  description?: string;
  schedule_type: string;
  start_date: string;
  due_date?: string;
  assigned_to?: string;
  status: string;
  priority: string;
  location?: string;
  estimated_duration_hours?: number;
  assignee_profile?: { full_name: string } | null;
}

export function QMSSchedule() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const qmsService = new QMSService();

  const fetchEvents = async () => {
    try {
      const startDate = startOfMonth(currentDate);
      const endDate = endOfMonth(currentDate);

      const filters = {
        date_from: format(startDate, 'yyyy-MM-dd'),
        date_to: format(endDate, 'yyyy-MM-dd'),
        limit: 100
      };

      const response = await qmsService.getQMSSchedule(filters);
      const scheduleData = response.data;

      // Add mock profile data
      const processedEvents = scheduleData.map(event => ({
        ...event,
        assignee_profile: event.assigned_to ? { full_name: `User ${event.assigned_to.slice(-4)}` } : null
      }));

      setEvents(processedEvents);
    } catch (error) {
      console.error('Error fetching schedule events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [currentDate]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getEventsForDate = (date: Date) => {
    return events.filter(event => 
      isSameDay(new Date(event.start_date), date) ||
      (event.due_date && isSameDay(new Date(event.due_date), date))
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'inspection': return '🔍';
      case 'audit': return '📋';
      case 'review': return '📊';
      case 'training': return '🎓';
      default: return '📅';
    }
  };

  const selectedDateEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-muted animate-pulse rounded" />
        <div className="h-96 bg-muted animate-pulse rounded" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h3 className="text-xl font-semibold">
            {format(currentDate, 'MMMM yyyy')}
          </h3>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          {events.length} events this month
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">QMS Schedule Calendar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 mb-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
                  {day}
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-7 gap-1">
              {monthDays.map(day => {
                const dayEvents = getEventsForDate(day);
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                const isToday = isSameDay(day, new Date());
                
                return (
                  <button
                    key={day.toString()}
                    onClick={() => setSelectedDate(day)}
                    className={cn(
                      "min-h-20 p-1 text-left border rounded-md hover:bg-muted/50 transition-colors",
                      !isSameMonth(day, currentDate) && "text-muted-foreground bg-muted/20",
                      isSelected && "ring-2 ring-primary",
                      isToday && "bg-primary/10 border-primary"
                    )}
                  >
                    <div className="text-sm font-medium mb-1">
                      {format(day, 'd')}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, 2).map(event => (
                        <div
                          key={event.id}
                          className="text-xs p-1 rounded bg-primary/10 text-primary truncate"
                          title={event.title}
                        >
                          {getTypeIcon(event.schedule_type)} {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-xs text-muted-foreground">
                          +{dayEvents.length - 2} more
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Event Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {selectedDate 
                ? format(selectedDate, 'MMMM d, yyyy')
                : 'Select a date'
              }
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedDate ? (
              selectedDateEvents.length > 0 ? (
                <div className="space-y-4">
                  {selectedDateEvents.map(event => (
                    <div key={event.id} className="border rounded-lg p-3">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-sm">{event.title}</h4>
                        <Badge variant={getPriorityColor(event.priority) as any} className="text-xs">
                          {event.priority}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3 w-3" />
                          <span>
                            {event.estimated_duration_hours 
                              ? `${event.estimated_duration_hours}h estimated`
                              : 'Duration TBD'
                            }
                          </span>
                        </div>
                        
                        {event.location && (
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3 w-3" />
                            <span>{event.location}</span>
                          </div>
                        )}
                        
                        {event.assignee_profile && (
                          <div className="flex items-center gap-2">
                            <Users className="h-3 w-3" />
                            <span>{event.assignee_profile.full_name}</span>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {event.schedule_type}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {event.status}
                          </Badge>
                        </div>
                        
                        {event.description && (
                          <p className="text-xs mt-2 p-2 bg-muted rounded">
                            {event.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <Calendar className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm">No events scheduled for this date</p>
                </div>
              )
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <Calendar className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">Click on a date to view scheduled events</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Events Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Upcoming & Overdue Events
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {events
              .filter(event => {
                const eventDate = new Date(event.due_date || event.start_date);
                const now = new Date();
                const daysDiff = Math.floor((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                return daysDiff <= 7; // Next 7 days or overdue
              })
              .sort((a, b) => {
                const dateA = new Date(a.due_date || a.start_date);
                const dateB = new Date(b.due_date || b.start_date);
                return dateA.getTime() - dateB.getTime();
              })
              .map(event => {
                const eventDate = new Date(event.due_date || event.start_date);
                const now = new Date();
                const daysDiff = Math.floor((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                const isOverdue = daysDiff < 0;
                
                return (
                  <div key={event.id} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{getTypeIcon(event.schedule_type)}</span>
                      <div>
                        <p className="font-medium text-sm">{event.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(eventDate, 'MMM d')} • {event.assignee_profile?.full_name || 'Unassigned'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={isOverdue ? 'destructive' : daysDiff === 0 ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {isOverdue 
                          ? `${Math.abs(daysDiff)}d overdue`
                          : daysDiff === 0 
                          ? 'Due today'
                          : `In ${daysDiff}d`
                        }
                      </Badge>
                      <Badge variant={getPriorityColor(event.priority) as any} className="text-xs">
                        {event.priority}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            
            {events.filter(event => {
              const eventDate = new Date(event.due_date || event.start_date);
              const now = new Date();
              const daysDiff = Math.floor((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              return daysDiff <= 7;
            }).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No upcoming events in the next 7 days
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}