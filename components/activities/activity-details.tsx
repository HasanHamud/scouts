'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Calendar, Clock, MapPin, Users, Star, ArrowRight, UserPlus, MessageSquare } from 'lucide-react';
import type { Activity, ActivityStatus, Participant, UserRole } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';
import { generateId } from '@/lib/storage';

const statusLabels: Record<ActivityStatus, string> = {
  planned: 'مخطط',
  ongoing: 'جاري',
  completed: 'مكتمل',
  canceled: 'ملغي',
};

const participantRoles: UserRole[] = ['براعم', 'أشبال', 'برية', 'جوالة', 'قادة'];

interface ActivityDetailsProps {
  activity: Activity;
  onBack: () => void;
  onUpdate: (activity: Activity) => void;
}

export function ActivityDetails({ activity, onBack, onUpdate }: ActivityDetailsProps) {
  const { permissions } = useAuth();
  const [newParticipant, setNewParticipant] = useState({ name: '', role: 'أشبال' as UserRole });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ar-SA', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const calculateDuration = () => {
    const [startH, startM] = activity.startTime.split(':').map(Number);
    const [endH, endM] = activity.endTime.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    const duration = endMinutes - startMinutes;
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    return `${hours} ساعة${minutes > 0 ? ` و ${minutes} دقيقة` : ''}`;
  };

  const handleAddParticipant = () => {
    if (!newParticipant.name.trim()) return;

    const participant: Participant = {
      id: generateId(),
      name: newParticipant.name.trim(),
      role: newParticipant.role,
      confirmed: false,
      attended: false,
    };

    onUpdate({
      ...activity,
      participants: [...activity.participants, participant],
      updatedAt: new Date().toISOString(),
    });

    setNewParticipant({ name: '', role: 'أشبال' });
  };

  const handleToggleConfirmed = (participantId: string) => {
    onUpdate({
      ...activity,
      participants: activity.participants.map(p =>
        p.id === participantId ? { ...p, confirmed: !p.confirmed } : p
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleToggleAttended = (participantId: string) => {
    onUpdate({
      ...activity,
      participants: activity.participants.map(p =>
        p.id === participantId ? { ...p, attended: !p.attended } : p
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleRemoveParticipant = (participantId: string) => {
    onUpdate({
      ...activity,
      participants: activity.participants.filter(p => p.id !== participantId),
      updatedAt: new Date().toISOString(),
    });
  };

  const leadersCount = activity.participants.filter(p => p.role === 'قادة').length;
  const membersCount = activity.participants.length - leadersCount;
  const confirmedCount = activity.participants.filter(p => p.confirmed).length;
  const attendedCount = activity.participants.filter(p => p.attended).length;

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack} className="gap-2">
        <ArrowRight className="h-4 w-4" />
        العودة للقائمة
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                {activity.title}
                {activity.isFullGroupActivity && (
                  <Star className="h-5 w-5 text-accent fill-accent" />
                )}
              </CardTitle>
              <CardDescription className="mt-2">{activity.description}</CardDescription>
            </div>
            <Badge variant="outline">{statusLabels[activity.status]}</Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>{formatDate(activity.date)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>{activity.startTime} - {activity.endTime} ({calculateDuration()})</span>
            </div>
            {activity.location && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{activity.location}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>{activity.participants.length} مشارك</span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium">الفئات المستهدفة</h4>
            <div className="flex flex-wrap gap-2">
              {activity.targetRoles.map(role => (
                <Badge key={role} variant="secondary">{role}</Badge>
              ))}
            </div>
          </div>

          {activity.requiresApproval && (
            <div className="space-y-3">
              <Badge 
                variant="outline" 
                className={activity.isApproved ? 'bg-green-100 text-green-800 border-green-300' : 'bg-amber-100 text-amber-800 border-amber-300'}
              >
                {activity.isApproved ? 'تمت الموافقة' : 'بانتظار الموافقة'}
              </Badge>
              
              {/* Approval Note from Leadership */}
              {activity.approvalNote && (
                <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                  <div className="flex items-start gap-2">
                    <MessageSquare className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-blue-800 mb-1">ملاحظة من القيادة:</p>
                      <p className="text-sm text-blue-700">{activity.approvalNote}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
            <div className="text-center">
              <div className="text-2xl font-bold">{activity.participants.length}</div>
              <div className="text-sm text-muted-foreground">إجمالي المشاركين</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{confirmedCount}</div>
              <div className="text-sm text-muted-foreground">مؤكد</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{leadersCount}</div>
              <div className="text-sm text-muted-foreground">قادة</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{membersCount}</div>
              <div className="text-sm text-muted-foreground">عناصر</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">المشاركون</CardTitle>
          <CardDescription>إدارة قائمة المشاركين في النشاط</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {permissions.canManageActivities && (
            <div className="flex flex-col sm:flex-row gap-3 p-4 bg-muted/50 rounded-lg">
              <div className="flex-1">
                <Label htmlFor="participantName" className="sr-only">اسم المشارك</Label>
                <Input
                  id="participantName"
                  placeholder="اسم المشارك"
                  value={newParticipant.name}
                  onChange={(e) => setNewParticipant({ ...newParticipant, name: e.target.value })}
                />
              </div>
              <div className="w-full sm:w-32">
                <Label htmlFor="participantRole" className="sr-only">الفئة</Label>
                <Select
                  value={newParticipant.role}
                  onValueChange={(value: UserRole) => setNewParticipant({ ...newParticipant, role: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {participantRoles.map(role => (
                      <SelectItem key={role} value={role}>{role}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAddParticipant} className="gap-2">
                <UserPlus className="h-4 w-4" />
                إضافة
              </Button>
            </div>
          )}

          {activity.participants.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              لا يوجد مشاركون حتى الآن
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الاسم</TableHead>
                    <TableHead>الفئة</TableHead>
                    <TableHead className="text-center">تأكيد</TableHead>
                    <TableHead className="text-center">حضور</TableHead>
                    {permissions.canManageActivities && (
                      <TableHead className="text-center">إجراءات</TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activity.participants.map(participant => (
                    <TableRow key={participant.id}>
                      <TableCell className="font-medium">{participant.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{participant.role}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={participant.confirmed}
                          onCheckedChange={() => handleToggleConfirmed(participant.id)}
                          disabled={!permissions.canManageActivities}
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={participant.attended}
                          onCheckedChange={() => handleToggleAttended(participant.id)}
                          disabled={!permissions.canManageActivities}
                        />
                      </TableCell>
                      {permissions.canManageActivities && (
                        <TableCell className="text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleRemoveParticipant(participant.id)}
                          >
                            حذف
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {activity.participants.length > 0 && (
            <div className="flex justify-between items-center pt-4 border-t text-sm text-muted-foreground">
              <span>الحضور: {attendedCount} من {activity.participants.length}</span>
              <span>نسبة الحضور: {Math.round((attendedCount / activity.participants.length) * 100)}%</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
