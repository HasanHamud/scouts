'use client';

import React from "react"

import { useState, useEffect } from 'react';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
import { Plus, Search, Filter, Trash2, AlertTriangle, Clock, LogIn } from 'lucide-react';
import type {
  LeaderNote,
  LeaderNoteCategory,
  LeaderNotePriority,
  LeaderRole,
  Activity,
} from '@/lib/types';
import { useAuth } from '@/lib/auth-context';
import {
  getLeaderNotes,
  addLeaderNote,
  deleteLeaderNote,
  getActivities,
  generateId,
} from '@/lib/storage';
import { LoginDialog } from '@/components/login-dialog';

const categories: { value: LeaderNoteCategory; label: string }[] = [
  { value: 'تنظيم', label: 'تنظيم' },
  { value: 'سلوك', label: 'سلوك' },
  { value: 'تقييم نشاط', label: 'تقييم نشاط' },
  { value: 'ملاحظة داخلية', label: 'ملاحظة داخلية' },
];

const priorities: { value: LeaderNotePriority; label: string; color: string }[] = [
  { value: 'عادي', label: 'عادي', color: 'bg-muted text-muted-foreground' },
  { value: 'مهم', label: 'مهم', color: 'bg-amber-100 text-amber-800' },
  { value: 'عاجل', label: 'عاجل', color: 'bg-red-100 text-red-800' },
];

const leaderRoles: { value: LeaderRole; label: string }[] = [
  { value: 'قائد', label: 'قائد' },
  { value: 'مساعد', label: 'مساعد' },
  { value: 'عميد', label: 'عميد' },
];

export default function LeadersNotesPage() {
  const { permissions, isAdmin } = useAuth();
  const [notes, setNotes] = useState<LeaderNote[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<LeaderNotePriority | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<LeaderNoteCategory | 'all'>('all');

  const [formData, setFormData] = useState({
    leaderName: '',
    leaderRole: 'قائد' as LeaderRole,
    category: 'ملاحظة داخلية' as LeaderNoteCategory,
    priority: 'عادي' as LeaderNotePriority,
    relatedActivityId: 'defaultActivityId', // Updated default value
    content: '',
  });

  useEffect(() => {
    setNotes(getLeaderNotes());
    setActivities(getActivities());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newNote: LeaderNote = {
      id: generateId(),
      leaderName: formData.leaderName,
      leaderRole: formData.leaderRole,
      category: formData.category,
      priority: formData.priority,
      relatedActivityId: formData.relatedActivityId || undefined,
      content: formData.content,
      timestamp: new Date().toISOString(),
    };

    addLeaderNote(newNote);
    setNotes(getLeaderNotes());
    setIsDialogOpen(false);
    setFormData({
      leaderName: '',
      leaderRole: 'قائد',
      category: 'ملاحظة داخلية',
      priority: 'عادي',
      relatedActivityId: 'defaultActivityId', // Updated default value
      content: '',
    });
  };

  const handleDelete = (id: string) => {
    deleteLeaderNote(id);
    setNotes(getLeaderNotes());
  };

  const getActivityTitle = (activityId?: string) => {
    if (!activityId) return null;
    const activity = activities.find(a => a.id === activityId);
    return activity?.title;
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredNotes = notes
    .filter(note => {
      const matchesSearch =
        note.leaderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPriority = priorityFilter === 'all' || note.priority === priorityFilter;
      const matchesCategory = categoryFilter === 'all' || note.category === categoryFilter;
      return matchesSearch && matchesPriority && matchesCategory;
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  if (!permissions.canViewLeaderNotes) {
    return (
      <AppShell>
        <div className="text-center py-12 space-y-4">
          <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground" />
          <h2 className="text-xl font-semibold">غير مصرح</h2>
          <p className="text-muted-foreground">
            يجب تسجيل الدخول للوصول إلى ملاحظات القادة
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

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">ملاحظات القادة</h1>
            <p className="text-muted-foreground">ملاحظات داخلية وسرية للقيادة</p>
          </div>
          {permissions.canAddLeaderNotes && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  ملاحظة جديدة
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <form onSubmit={handleSubmit}>
                  <DialogHeader>
                    <DialogTitle>إضافة ملاحظة جديدة</DialogTitle>
                    <DialogDescription>
                      أضف ملاحظة داخلية للقيادة
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="leaderName">اسم القائد</Label>
                        <Input
                          id="leaderName"
                          value={formData.leaderName}
                          onChange={(e) => setFormData({ ...formData, leaderName: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="leaderRole">الصفة</Label>
                        <Select
                          value={formData.leaderRole}
                          onValueChange={(value: LeaderRole) =>
                            setFormData({ ...formData, leaderRole: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {leaderRoles.map(role => (
                              <SelectItem key={role.value} value={role.value}>
                                {role.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="category">التصنيف</Label>
                        <Select
                          value={formData.category}
                          onValueChange={(value: LeaderNoteCategory) =>
                            setFormData({ ...formData, category: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map(cat => (
                              <SelectItem key={cat.value} value={cat.value}>
                                {cat.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="priority">الأولوية</Label>
                        <Select
                          value={formData.priority}
                          onValueChange={(value: LeaderNotePriority) =>
                            setFormData({ ...formData, priority: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {priorities.map(p => (
                              <SelectItem key={p.value} value={p.value}>
                                {p.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="relatedActivity">نشاط مرتبط (اختياري)</Label>
                      <Select
                        value={formData.relatedActivityId}
                        onValueChange={(value) =>
                          setFormData({ ...formData, relatedActivityId: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر نشاط" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="defaultActivityId">بدون نشاط</SelectItem> {/* Updated value */}
                          {activities.map(activity => (
                            <SelectItem key={activity.id} value={activity.id}>
                              {activity.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="content">المحتوى</Label>
                      <Textarea
                        id="content"
                        value={formData.content}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                        required
                        rows={4}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      إلغاء
                    </Button>
                    <Button type="submit">إضافة</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="البحث في الملاحظات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <Select
            value={priorityFilter}
            onValueChange={(value) => setPriorityFilter(value as LeaderNotePriority | 'all')}
          >
            <SelectTrigger className="w-full sm:w-36">
              <SelectValue placeholder="الأولوية" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الأولويات</SelectItem>
              {priorities.map(p => (
                <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={categoryFilter}
            onValueChange={(value) => setCategoryFilter(value as LeaderNoteCategory | 'all')}
          >
            <SelectTrigger className="w-full sm:w-36">
              <Filter className="h-4 w-4 ml-2" />
              <SelectValue placeholder="التصنيف" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل التصنيفات</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {filteredNotes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              {notes.length === 0
                ? 'لا توجد ملاحظات حتى الآن'
                : 'لا توجد ملاحظات تطابق البحث'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredNotes.map(note => {
              const priorityConfig = priorities.find(p => p.value === note.priority);
              const activityTitle = getActivityTitle(note.relatedActivityId);

              return (
                <Card key={note.id} className="relative">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-base">
                          {note.leaderName}
                          <Badge variant="outline" className="mr-2 text-xs">
                            {note.leaderRole}
                          </Badge>
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3" />
                          {formatTimestamp(note.timestamp)}
                        </CardDescription>
                      </div>
                      <Badge className={priorityConfig?.color}>
                        {note.priority}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pb-2">
                    <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <Badge variant="secondary">{note.category}</Badge>
                      {activityTitle && (
                        <Badge variant="outline">نشاط: {activityTitle}</Badge>
                      )}
                    </div>
                  </CardContent>
                  {isAdmin && (
                    <CardFooter className="pt-2 border-t">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4 ml-1" />
                            حذف
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                            <AlertDialogDescription>
                              سيتم حذف هذه الملاحظة نهائياً.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="flex-row-reverse gap-2">
                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(note.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              حذف
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </CardFooter>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
