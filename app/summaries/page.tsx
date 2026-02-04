'use client';

import { useState, useEffect, useMemo } from 'react';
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
import { Label } from '@/components/ui/label';
import {
  AlertTriangle,
  CalendarDays,
  Clock,
  Users,
  Star,
  LogIn,
} from 'lucide-react';
import type { Activity } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';
import { getActivities } from '@/lib/storage';
import { LoginDialog } from '@/components/login-dialog';

const arabicMonths = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
];

const arabicDays = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function getWeeksInMonth(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const weeks: { start: Date; end: Date; label: string }[] = [];

  let currentStart = new Date(firstDay);
  let weekNum = 1;

  while (currentStart <= lastDay) {
    const currentEnd = new Date(currentStart);
    currentEnd.setDate(currentEnd.getDate() + 6);

    if (currentEnd > lastDay) {
      currentEnd.setTime(lastDay.getTime());
    }

    weeks.push({
      start: new Date(currentStart),
      end: new Date(currentEnd),
      label: `الأسبوع ${weekNum} (${currentStart.getDate()} - ${currentEnd.getDate()})`,
    });

    currentStart.setDate(currentStart.getDate() + 7);
    weekNum++;
  }

  return weeks;
}

export default function SummariesPage() {
  const { permissions } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedWeek, setSelectedWeek] = useState<number | 'all'>('all');

  useEffect(() => {
    setActivities(getActivities());
  }, []);

  const weeks = useMemo(
    () => getWeeksInMonth(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );

  const filteredActivities = useMemo(() => {
    return activities.filter(activity => {
      const activityDate = new Date(activity.date);
      const activityMonth = activityDate.getMonth();
      const activityYear = activityDate.getFullYear();

      if (activityYear !== selectedYear || activityMonth !== selectedMonth) {
        return false;
      }

      if (selectedWeek !== 'all') {
        const week = weeks[selectedWeek];
        return activityDate >= week.start && activityDate <= week.end;
      }

      return true;
    });
  }, [activities, selectedYear, selectedMonth, selectedWeek, weeks]);

  const stats = useMemo(() => {
    const totalActivities = filteredActivities.length;
    const totalParticipants = filteredActivities.reduce(
      (sum, a) => sum + a.participants.length,
      0
    );
    const confirmedParticipants = filteredActivities.reduce(
      (sum, a) => sum + a.participants.filter(p => p.confirmed).length,
      0
    );
    const totalHours = filteredActivities.reduce((sum, a) => {
      const [startH, startM] = a.startTime.split(':').map(Number);
      const [endH, endM] = a.endTime.split(':').map(Number);
      const duration = (endH * 60 + endM) - (startH * 60 + startM);
      return sum + (duration > 0 ? duration / 60 : 0);
    }, 0);

    const byDay: Record<number, Activity[]> = {};
    for (const activity of filteredActivities) {
      const day = new Date(activity.date).getDay();
      if (!byDay[day]) byDay[day] = [];
      byDay[day].push(activity);
    }

    const fullGroupActivities = filteredActivities.filter(a => a.isFullGroupActivity).length;

    return {
      totalActivities,
      totalParticipants,
      confirmedParticipants,
      totalHours: Math.round(totalHours * 10) / 10,
      byDay,
      fullGroupActivities,
    };
  }, [filteredActivities]);

  if (!permissions.canViewSummaries) {
    return (
      <AppShell>
        <div className="text-center py-12 space-y-4">
          <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground" />
          <h2 className="text-xl font-semibold">غير مصرح</h2>
          <p className="text-muted-foreground">
            يجب تسجيل الدخول للوصول إلى التقارير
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

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ar-SA', {
      weekday: 'short',
      day: 'numeric',
    });
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">التقارير والملخصات</h1>
          <p className="text-muted-foreground">ملخص أسبوعي وشهري للأنشطة</p>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">تصفية الفترة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>السنة</Label>
                <Select
                  value={selectedYear.toString()}
                  onValueChange={(v) => setSelectedYear(Number(v))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map(year => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>الشهر</Label>
                <Select
                  value={selectedMonth.toString()}
                  onValueChange={(v) => {
                    setSelectedMonth(Number(v));
                    setSelectedWeek('all');
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {arabicMonths.map((month, index) => (
                      <SelectItem key={index} value={index.toString()}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>الأسبوع</Label>
                <Select
                  value={selectedWeek.toString()}
                  onValueChange={(v) => setSelectedWeek(v === 'all' ? 'all' : Number(v))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">الشهر كامل</SelectItem>
                    {weeks.map((week, index) => (
                      <SelectItem key={index} value={index.toString()}>
                        {week.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">عدد الأنشطة</CardTitle>
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalActivities}</div>
              {stats.fullGroupActivities > 0 && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Star className="h-3 w-3 text-accent fill-accent" />
                  {stats.fullGroupActivities} نشاط فوج شامل
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">المشاركون</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalParticipants}</div>
              <p className="text-xs text-muted-foreground">
                {stats.confirmedParticipants} مؤكد
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">إجمالي الساعات</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalHours}</div>
              <p className="text-xs text-muted-foreground">ساعة نشاط</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">معدل المشاركة</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalActivities > 0
                  ? Math.round(stats.totalParticipants / stats.totalActivities)
                  : 0}
              </div>
              <p className="text-xs text-muted-foreground">مشارك / نشاط</p>
            </CardContent>
          </Card>
        </div>

        {/* Activities by Day */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">الأنشطة حسب اليوم</CardTitle>
            <CardDescription>
              توزيع الأنشطة على أيام الأسبوع
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {arabicDays.map((day, index) => {
                const dayActivities = stats.byDay[index] ?? [];
                return (
                  <div
                    key={day}
                    className="text-center p-3 rounded-lg bg-muted/50"
                  >
                    <div className="text-xs text-muted-foreground mb-1">{day}</div>
                    <div className="text-xl font-bold">{dayActivities.length}</div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Activities List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">قائمة الأنشطة</CardTitle>
            <CardDescription>
              {selectedWeek === 'all'
                ? `أنشطة شهر ${arabicMonths[selectedMonth]} ${selectedYear}`
                : `أنشطة ${weeks[selectedWeek]?.label}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredActivities.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">
                لا توجد أنشطة في هذه الفترة
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>النشاط</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead>الوقت</TableHead>
                    <TableHead className="text-center">المشاركون</TableHead>
                    <TableHead className="text-center">قادة</TableHead>
                    <TableHead className="text-center">عناصر</TableHead>
                    <TableHead>الحالة</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredActivities
                    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                    .map(activity => {
                      const leadersCount = activity.participants.filter(p => p.role === 'قادة').length;
                      const membersCount = activity.participants.length - leadersCount;

                      return (
                        <TableRow key={activity.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              {activity.isFullGroupActivity && (
                                <Star className="h-4 w-4 text-accent fill-accent" />
                              )}
                              {activity.title}
                            </div>
                          </TableCell>
                          <TableCell>{formatDate(activity.date)}</TableCell>
                          <TableCell>
                            {activity.startTime} - {activity.endTime}
                          </TableCell>
                          <TableCell className="text-center">
                            {activity.participants.length}
                          </TableCell>
                          <TableCell className="text-center">{leadersCount}</TableCell>
                          <TableCell className="text-center">{membersCount}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {activity.status === 'planned' && 'مخطط'}
                              {activity.status === 'ongoing' && 'جاري'}
                              {activity.status === 'completed' && 'مكتمل'}
                              {activity.status === 'canceled' && 'ملغي'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
