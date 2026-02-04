'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Calendar, Clock, MapPin, Users, Edit, Trash2, Star, CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import type { Activity, ActivityStatus } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';

const statusColors: Record<ActivityStatus, string> = {
  planned: 'bg-blue-100 text-blue-800',
  ongoing: 'bg-green-100 text-green-800',
  completed: 'bg-muted text-muted-foreground',
  canceled: 'bg-red-100 text-red-800',
};

const statusLabels: Record<ActivityStatus, string> = {
  planned: 'مخطط',
  ongoing: 'جاري',
  completed: 'مكتمل',
  canceled: 'ملغي',
};

interface ActivityCardProps {
  activity: Activity;
  onEdit: (activity: Activity) => void;
  onDelete: (id: string) => void;
  onViewDetails: (activity: Activity) => void;
  onUpdate: (activity: Activity) => void;
}

export function ActivityCard({ activity, onEdit, onDelete, onViewDetails, onUpdate }: ActivityCardProps) {
  const { permissions } = useAuth();
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
  const [approvalNote, setApprovalNote] = useState(activity.approvalNote || '');
  
  const participantCount = activity.participants.length;
  const confirmedCount = activity.participants.filter(p => p.confirmed).length;
  const leadersCount = activity.participants.filter(p => p.role === 'قادة').length;
  const membersCount = participantCount - leadersCount;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ar-SA', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Card className="relative overflow-hidden">
      {activity.isFullGroupActivity && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-accent" />
      )}
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg flex items-center gap-2">
              {activity.title}
              {activity.isFullGroupActivity && (
                <Star className="h-4 w-4 text-accent fill-accent" />
              )}
            </CardTitle>
            <CardDescription className="mt-1 line-clamp-2">
              {activity.description}
            </CardDescription>
          </div>
          <Badge className={statusColors[activity.status]}>
            {statusLabels[activity.status]}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pb-3">
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(activity.date)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{activity.startTime} - {activity.endTime}</span>
          </div>
          {activity.location && (
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              <span>{activity.location}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1">
          {activity.targetRoles.map(role => (
            <Badge key={role} variant="secondary" className="text-xs">
              {role}
            </Badge>
          ))}
        </div>

        {participantCount > 0 && (
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>{confirmedCount}/{participantCount} مؤكد</span>
            </div>
            <span className="text-muted-foreground">
              قادة: {leadersCount} | عناصر: {membersCount}
            </span>
          </div>
        )}

        {/* Approval Note from Leadership */}
        {activity.approvalNote && (
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
            <div className="flex items-start gap-2">
              <MessageSquare className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-blue-800 mb-1">ملاحظة من القيادة:</p>
                <p className="text-sm text-blue-700">{activity.approvalNote}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>

      {/* Approval Section - Outside card content for easy access */}
      {activity.requiresApproval && (
        <div className={`px-6 py-3 border-t ${activity.isApproved ? 'bg-green-50' : 'bg-amber-50'}`}>
          <div className="flex items-center justify-between gap-3">
            <Badge 
              variant="outline" 
              className={`${activity.isApproved ? 'bg-green-100 text-green-800 border-green-300' : 'bg-amber-100 text-amber-800 border-amber-300'}`}
            >
              {activity.isApproved ? 'تمت الموافقة' : 'بانتظار الموافقة'}
            </Badge>
            
            {permissions.canApproveActivities && (
              <Dialog open={approvalDialogOpen} onOpenChange={setApprovalDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant={activity.isApproved ? "outline" : "default"}
                    size="sm"
                    className={`gap-2 ${activity.isApproved ? 'bg-transparent' : ''}`}
                  >
                    {activity.isApproved ? (
                      <>
                        <XCircle className="h-4 w-4" />
                        إلغاء الموافقة
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4" />
                        الموافقة
                      </>
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>
                      {activity.isApproved ? 'إلغاء الموافقة على النشاط' : 'الموافقة على النشاط'}
                    </DialogTitle>
                    <DialogDescription>
                      {activity.isApproved 
                        ? 'هل تريد إلغاء الموافقة على هذا النشاط؟ يمكنك إضافة ملاحظة للقادة.'
                        : 'هل تريد الموافقة على هذا النشاط؟ يمكنك إضافة ملاحظة للقادة.'
                      }
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-2">
                    <Label htmlFor="approvalNote">ملاحظة للقادة (اختياري)</Label>
                    <Textarea
                      id="approvalNote"
                      placeholder="أضف ملاحظة أو تعليمات للقادة..."
                      value={approvalNote}
                      onChange={(e) => setApprovalNote(e.target.value)}
                      rows={3}
                    />
                  </div>
                  
                  <DialogFooter className="gap-2 sm:gap-0">
                    <Button
                      variant="outline"
                      onClick={() => setApprovalDialogOpen(false)}
                      className="bg-transparent"
                    >
                      إلغاء
                    </Button>
                    <Button
                      onClick={() => {
                        onUpdate({
                          ...activity,
                          isApproved: !activity.isApproved,
                          approvalNote: approvalNote || undefined,
                          updatedAt: new Date().toISOString(),
                        });
                        setApprovalDialogOpen(false);
                      }}
                      className={activity.isApproved ? 'bg-amber-600 hover:bg-amber-700' : ''}
                    >
                      {activity.isApproved ? 'إلغاء الموافقة' : 'تأكيد الموافقة'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      )}

      <CardFooter className="flex justify-between gap-2 pt-3 border-t">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onViewDetails(activity)}
        >
          عرض التفاصيل
        </Button>
        
        {permissions.canManageActivities && (
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(activity)}
            >
              <Edit className="h-4 w-4" />
              <span className="sr-only">تعديل</span>
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">حذف</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
                  <AlertDialogDescription>
                    سيتم حذف النشاط "{activity.title}" نهائياً. لا يمكن التراجع عن هذا الإجراء.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex-row-reverse gap-2">
                  <AlertDialogCancel>إلغاء</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(activity.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    حذف
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
