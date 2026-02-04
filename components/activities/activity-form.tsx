'use client';

import React from "react"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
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
import type { Activity, ActivityStatus, UserRole } from '@/lib/types';
import { generateId } from '@/lib/storage';
import { useAuth } from '@/lib/auth-context';

const targetRoles: UserRole[] = ['براعم', 'أشبال', 'برية', 'جوالة', 'قادة'];

const statusOptions: { value: ActivityStatus; label: string }[] = [
  { value: 'planned', label: 'مخطط' },
  { value: 'ongoing', label: 'جاري' },
  { value: 'completed', label: 'مكتمل' },
  { value: 'canceled', label: 'ملغي' },
];

interface ActivityFormProps {
  activity?: Activity;
  onSubmit: (activity: Activity) => void;
  onCancel: () => void;
}

export function ActivityForm({ activity, onSubmit, onCancel }: ActivityFormProps) {
  const { permissions } = useAuth();
  const isEditing = !!activity;
  
  const [formData, setFormData] = useState({
    title: activity?.title ?? '',
    description: activity?.description ?? '',
    date: activity?.date ?? '',
    startTime: activity?.startTime ?? '',
    endTime: activity?.endTime ?? '',
    location: activity?.location ?? '',
    targetRoles: activity?.targetRoles ?? [],
    requiresApproval: activity?.requiresApproval ?? false,
    isApproved: activity?.isApproved ?? false,
    status: activity?.status ?? 'planned' as ActivityStatus,
    isFullGroupActivity: activity?.isFullGroupActivity ?? false,
  });

  const handleRoleToggle = (role: UserRole) => {
    setFormData(prev => ({
      ...prev,
      targetRoles: prev.targetRoles.includes(role)
        ? prev.targetRoles.filter(r => r !== role)
        : [...prev.targetRoles, role],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const now = new Date().toISOString();
    const newActivity: Activity = {
      id: activity?.id ?? generateId(),
      ...formData,
      participants: activity?.participants ?? [],
      createdAt: activity?.createdAt ?? now,
      updatedAt: now,
    };
    
    onSubmit(newActivity);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? 'تعديل النشاط' : 'إضافة نشاط جديد'}</CardTitle>
        <CardDescription>
          {isEditing ? 'قم بتعديل بيانات النشاط' : 'أدخل بيانات النشاط الجديد'}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">عنوان النشاط</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              placeholder="أدخل عنوان النشاط"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">الوصف</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="أدخل وصف النشاط"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">التاريخ</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="startTime">وقت البدء</Label>
              <Input
                id="startTime"
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">وقت الانتهاء</Label>
              <Input
                id="endTime"
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">المكان</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="أدخل مكان النشاط"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">الحالة</Label>
            <Select
              value={formData.status}
              onValueChange={(value: ActivityStatus) => setFormData({ ...formData, status: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر الحالة" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label>الفئات المستهدفة</Label>
            <div className="flex flex-wrap gap-4">
              {targetRoles.map(role => (
                <div key={role} className="flex items-center gap-2">
                  <Checkbox
                    id={`role-${role}`}
                    checked={formData.targetRoles.includes(role)}
                    onCheckedChange={() => handleRoleToggle(role)}
                  />
                  <Label htmlFor={`role-${role}`} className="font-normal cursor-pointer">
                    {role}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {permissions.canApproveActivities && (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="requiresApproval"
                  checked={formData.requiresApproval}
                  onCheckedChange={(checked) => 
                    setFormData({ ...formData, requiresApproval: checked === true, isApproved: checked === true ? formData.isApproved : false })
                  }
                />
                <Label htmlFor="requiresApproval" className="font-normal cursor-pointer">
                  يتطلب موافقة
                </Label>
              </div>
            )}

            {permissions.canApproveActivities && formData.requiresApproval && (
              <div className="flex items-center gap-2 mr-6">
                <Checkbox
                  id="isApproved"
                  checked={formData.isApproved}
                  onCheckedChange={(checked) => 
                    setFormData({ ...formData, isApproved: checked === true })
                  }
                />
                <Label htmlFor="isApproved" className="font-normal cursor-pointer">
                  تمت الموافقة
                </Label>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Checkbox
                id="isFullGroupActivity"
                checked={formData.isFullGroupActivity}
                onCheckedChange={(checked) => 
                  setFormData({ ...formData, isFullGroupActivity: checked === true })
                }
              />
              <Label htmlFor="isFullGroupActivity" className="font-normal cursor-pointer">
                نشاط فوج شامل
              </Label>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            إلغاء
          </Button>
          <Button type="submit">
            {isEditing ? 'حفظ التغييرات' : 'إضافة النشاط'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
