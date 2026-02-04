'use client';

import { useState, useEffect } from 'react';
import { AppShell } from '@/components/app-shell';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  CalendarDays,
  Users,
  MessageSquare,
  FileText,
  AlertTriangle,
  Clock,
  Star,
  LogIn,
} from 'lucide-react';
import type { Activity, PublicNote, LeaderNote } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';
import { getActivities, getPublicNotes, getLeaderNotes } from '@/lib/storage';
import { LoginDialog } from '@/components/login-dialog';

export default function DashboardPage() {
  const { permissions, isAdmin } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [publicNotes, setPublicNotes] = useState<PublicNote[]>([]);
  const [leaderNotes, setLeaderNotes] = useState<LeaderNote[]>([]);

  useEffect(() => {
    setActivities(getActivities());
    setPublicNotes(getPublicNotes());
    setLeaderNotes(getLeaderNotes());
  }, []);

  if (!permissions.canViewDashboard) {
    return (
      <AppShell>
        <div className="text-center py-12 space-y-4">
          <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground" />
          <h2 className="text-xl font-semibold">غير مصرح</h2>
          <p className="text-muted-foreground">
            يجب تسجيل الدخول للوصول إلى لوحة التحكم
          </p>
          <LoginDialog 
            trigger={
              <button type="button" className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                <LogIn className="h-4 w-4" />
                تسجيل الدخول
              </button>
            }
          />
        </div>
      </AppShell>
    );
  }

  const upcomingActivities = activities
    .filter(a => a.status === 'planned' || a.status === 'ongoing')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const recentPublicNotes = publicNotes
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);

  const urgentLeaderNotes = leaderNotes
    .filter(n => n.priority === 'عاجل' || n.priority === 'مهم')
    .sort((a, b) => {
      if (a.priority === 'عاجل' && b.priority !== 'عاجل') return -1;
      if (b.priority === 'عاجل' && a.priority !== 'عاجل') return 1;
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    })
    .slice(0, 5);

  const totalParticipants = activities.reduce((sum, a) => sum + a.participants.length, 0);
  const completedActivities = activities.filter(a => a.status === 'completed').length;
  const totalHours = activities.reduce((sum, a) => {
    const [startH, startM] = a.startTime.split(':').map(Number);
    const [endH, endM] = a.endTime.split(':').map(Number);
    const duration = (endH * 60 + endM) - (startH * 60 + startM);
    return sum + (duration > 0 ? duration / 60 : 0);
  }, 0);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ar-SA', {
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('ar-SA', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">لوحة التحكم</h1>
          <p className="text-muted-foreground">نظرة عامة على أنشطة وملاحظات الفوج</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">الأنشطة</CardTitle>
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activities.length}</div>
              <p className="text-xs text-muted-foreground">
                {completedActivities} مكتمل
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">المشاركون</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalParticipants}</div>
              <p className="text-xs text-muted-foreground">
                في جميع الأنشطة
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">ساعات النشاط</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(totalHours)}</div>
              <p className="text-xs text-muted-foreground">
                ساعة إجمالية
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">الملاحظات</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isAdmin ? publicNotes.length : leaderNotes.length}
              </div>
              <p className="text-xs text-muted-foreground">
                {isAdmin ? 'ملاحظة عامة' : 'ملاحظة قيادة'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Activities */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                الأنشطة القادمة
              </CardTitle>
              <CardDescription>أقرب الأنشطة المخططة والجارية</CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingActivities.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  لا توجد أنشطة قادمة
                </p>
              ) : (
                <div className="space-y-3">
                  {upcomingActivities.map(activity => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        {activity.isFullGroupActivity && (
                          <Star className="h-4 w-4 text-accent fill-accent" />
                        )}
                        <div>
                          <p className="font-medium text-sm">{activity.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(activity.date)} | {activity.startTime}
                          </p>
                        </div>
                      </div>
                      <Badge variant={activity.status === 'ongoing' ? 'default' : 'secondary'}>
                        {activity.status === 'ongoing' ? 'جاري' : 'مخطط'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Urgent Leader Notes - Only for Admin and عميد الفوج */}
          {permissions.canViewLeaderNotes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  ملاحظات مهمة
                </CardTitle>
                <CardDescription>ملاحظات القيادة العاجلة والمهمة</CardDescription>
              </CardHeader>
              <CardContent>
                {urgentLeaderNotes.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    لا توجد ملاحظات عاجلة
                  </p>
                ) : (
                  <div className="space-y-3">
                    {urgentLeaderNotes.map(note => (
                      <div
                        key={note.id}
                        className="p-3 rounded-lg bg-muted/50 border-r-2 border-amber-500"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm">{note.leaderName}</span>
                          <Badge
                            className={
                              note.priority === 'عاجل'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }
                          >
                            {note.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {note.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Public Notes - Admin Only */}
        {isAdmin && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                الملاحظات العامة الأخيرة
              </CardTitle>
              <CardDescription>آخر الملاحظات المرسلة من الجمهور</CardDescription>
            </CardHeader>
            <CardContent>
              {recentPublicNotes.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  لا توجد ملاحظات عامة
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>الاسم</TableHead>
                      <TableHead>التصنيف</TableHead>
                      <TableHead>المحتوى</TableHead>
                      <TableHead>التاريخ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentPublicNotes.map(note => (
                      <TableRow key={note.id}>
                        <TableCell className="font-medium">
                          {note.name}
                          {note.role && (
                            <Badge variant="outline" className="mr-2 text-xs">
                              {note.role}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{note.category}</Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {note.content}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {formatTimestamp(note.timestamp)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
