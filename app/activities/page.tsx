'use client';

import { useState, useEffect } from 'react';
import { AppShell } from '@/components/app-shell';
import { ActivityForm } from '@/components/activities/activity-form';
import { ActivityCard } from '@/components/activities/activity-card';
import { ActivityDetails } from '@/components/activities/activity-details';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Search, Filter } from 'lucide-react';
import type { Activity, ActivityStatus } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';
import {
  getActivities,
  addActivity,
  updateActivity,
  deleteActivity,
} from '@/lib/storage';

type ViewState = 'list' | 'form' | 'details';

export default function ActivitiesPage() {
  const { permissions } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [viewState, setViewState] = useState<ViewState>('list');
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ActivityStatus | 'all'>('all');

  useEffect(() => {
    setActivities(getActivities());
  }, []);

  const handleAddActivity = (activity: Activity) => {
    addActivity(activity);
    setActivities(getActivities());
    setViewState('list');
  };

  const handleUpdateActivity = (activity: Activity) => {
    updateActivity(activity);
    setActivities(getActivities());
    if (selectedActivity?.id === activity.id) {
      setSelectedActivity(activity);
    }
  };

  const handleDeleteActivity = (id: string) => {
    deleteActivity(id);
    setActivities(getActivities());
  };

  const handleEdit = (activity: Activity) => {
    setSelectedActivity(activity);
    setViewState('form');
  };

  const handleViewDetails = (activity: Activity) => {
    setSelectedActivity(activity);
    setViewState('details');
  };

  const handleFormSubmit = (activity: Activity) => {
    if (selectedActivity) {
      handleUpdateActivity(activity);
    } else {
      handleAddActivity(activity);
    }
    setSelectedActivity(null);
    setViewState('list');
  };

  const filteredActivities = activities
    .filter(activity => {
      const matchesSearch = activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || activity.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (viewState === 'form') {
    return (
      <AppShell>
        <div className="max-w-2xl mx-auto">
          <ActivityForm
            activity={selectedActivity ?? undefined}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setSelectedActivity(null);
              setViewState('list');
            }}
          />
        </div>
      </AppShell>
    );
  }

  if (viewState === 'details' && selectedActivity) {
    return (
      <AppShell>
        <ActivityDetails
          activity={selectedActivity}
          onBack={() => {
            setSelectedActivity(null);
            setViewState('list');
          }}
          onUpdate={handleUpdateActivity}
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">الأنشطة</h1>
            <p className="text-muted-foreground">إدارة أنشطة الفوج الكشفي</p>
          </div>
          {permissions.canManageActivities && (
            <Button onClick={() => setViewState('form')} className="gap-2">
              <Plus className="h-4 w-4" />
              نشاط جديد
            </Button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="البحث في الأنشطة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as ActivityStatus | 'all')}
          >
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="h-4 w-4 ml-2" />
              <SelectValue placeholder="الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="planned">مخطط</SelectItem>
              <SelectItem value="ongoing">جاري</SelectItem>
              <SelectItem value="completed">مكتمل</SelectItem>
              <SelectItem value="canceled">ملغي</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredActivities.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              {activities.length === 0
                ? 'لا توجد أنشطة حتى الآن'
                : 'لا توجد أنشطة تطابق البحث'}
            </p>
            {permissions.canManageActivities && activities.length === 0 && (
              <Button
                variant="outline"
                className="mt-4 bg-transparent"
                onClick={() => setViewState('form')}
              >
                إضافة أول نشاط
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredActivities.map(activity => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                onEdit={handleEdit}
                onDelete={handleDeleteActivity}
                onViewDetails={handleViewDetails}
                onUpdate={handleUpdateActivity}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
