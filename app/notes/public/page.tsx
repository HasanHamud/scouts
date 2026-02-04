'use client';

import React from "react"

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import { CheckCircle, Copy, ExternalLink } from 'lucide-react';
import type { PublicNote, PublicNoteCategory, PublicNoteRole } from '@/lib/types';
import {
  addPublicNote,
  updatePublicNote,
  getPublicNoteByToken,
  generateId,
  generateEditToken,
} from '@/lib/storage';

const categories: { value: PublicNoteCategory; label: string }[] = [
  { value: 'اقتراح', label: 'اقتراح' },
  { value: 'شكوى', label: 'شكوى' },
  { value: 'ملاحظة', label: 'ملاحظة' },
];

const roles: { value: PublicNoteRole; label: string }[] = [
  { value: 'عنصر', label: 'عنصر' },
  { value: 'ولي أمر', label: 'ولي أمر' },
  { value: 'قائد', label: 'قائد' },
  { value: 'زائر', label: 'زائر' },
];

export default function PublicNotesPage() {
  const searchParams = useSearchParams();
  const editToken = searchParams.get('token');

  const [isEditMode, setIsEditMode] = useState(false);
  const [existingNote, setExistingNote] = useState<PublicNote | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submittedToken, setSubmittedToken] = useState('');
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    role: '' as PublicNoteRole | '',
    category: 'ملاحظة' as PublicNoteCategory,
    content: '',
  });

  useEffect(() => {
    if (editToken) {
      const note = getPublicNoteByToken(editToken);
      if (note) {
        setExistingNote(note);
        setIsEditMode(true);
        setFormData({
          name: note.name,
          role: note.role ?? '',
          category: note.category,
          content: note.content,
        });
      }
    }
  }, [editToken]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isEditMode && existingNote) {
      const updatedNote: PublicNote = {
        ...existingNote,
        name: formData.name,
        role: formData.role || undefined,
        category: formData.category,
        content: formData.content,
      };
      updatePublicNote(updatedNote);
      setSubmitted(true);
      setSubmittedToken(existingNote.editToken);
    } else {
      const token = generateEditToken();
      const newNote: PublicNote = {
        id: generateId(),
        name: formData.name,
        role: formData.role || undefined,
        category: formData.category,
        content: formData.content,
        timestamp: new Date().toISOString(),
        editToken: token,
      };
      addPublicNote(newNote);
      setSubmitted(true);
      setSubmittedToken(token);
    }
  };

  const handleCopyLink = () => {
    const editUrl = `${window.location.origin}/notes/public?token=${submittedToken}`;
    navigator.clipboard.writeText(editUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNewNote = () => {
    setSubmitted(false);
    setSubmittedToken('');
    setIsEditMode(false);
    setExistingNote(null);
    setFormData({
      name: '',
      role: '',
      category: 'ملاحظة',
      content: '',
    });
  };

  if (submitted) {
    const editUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/notes/public?token=${submittedToken}`;

    return (
      <AppShell>
        <div className="max-w-lg mx-auto">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle>
                    {isEditMode ? 'تم تحديث الملاحظة' : 'تم إرسال الملاحظة بنجاح'}
                  </CardTitle>
                  <CardDescription>
                    شكراً لمشاركتك
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <ExternalLink className="h-4 w-4" />
                <AlertTitle>رابط التعديل</AlertTitle>
                <AlertDescription className="mt-2">
                  <p className="mb-2 text-sm">
                    احتفظ بهذا الرابط لتتمكن من تعديل ملاحظتك لاحقاً:
                  </p>
                  <div className="flex items-center gap-2">
                    <Input
                      value={editUrl}
                      readOnly
                      className="text-xs"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleCopyLink}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  {copied && (
                    <p className="text-xs text-primary mt-1">تم النسخ!</p>
                  )}
                </AlertDescription>
              </Alert>
            </CardContent>
            <CardFooter>
              <Button onClick={handleNewNote} className="w-full">
                إرسال ملاحظة جديدة
              </Button>
            </CardFooter>
          </Card>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-lg mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>
              {isEditMode ? 'تعديل الملاحظة' : 'إرسال ملاحظة'}
            </CardTitle>
            <CardDescription>
              {isEditMode
                ? 'قم بتعديل ملاحظتك المرسلة مسبقاً'
                : 'شاركنا رأيك أو اقتراحك أو ملاحظتك'}
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">الاسم *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="أدخل اسمك"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">الصفة (اختياري)</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value: PublicNoteRole) => setFormData({ ...formData, role: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر صفتك" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map(role => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">التصنيف *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value: PublicNoteCategory) => setFormData({ ...formData, category: value })}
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
                <Label htmlFor="content">المحتوى *</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                  placeholder="اكتب ملاحظتك هنا..."
                  rows={5}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full">
                {isEditMode ? 'حفظ التغييرات' : 'إرسال'}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
