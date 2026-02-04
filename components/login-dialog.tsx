'use client';

import React from "react"

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LogIn, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

type LoginRole = 'Admin' | 'عميد الفوج' | 'قادة';

const roleLabels: Record<LoginRole, string> = {
  'Admin': 'مدير النظام',
  'عميد الفوج': 'عميد الفوج',
  'قادة': 'قادة',
};

interface LoginDialogProps {
  trigger?: React.ReactNode;
}

export function LoginDialog({ trigger }: LoginDialogProps) {
  const { login, isAuthenticated, currentRole, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<LoginRole>('قادة');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Login function now returns a Promise<boolean>
      const success = await login(selectedRole, password);
      
      if (success) {
        setOpen(false);
        setPassword('');
        setError('');
      } else {
        setError('كلمة المرور غير صحيحة');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('حدث خطأ أثناء تسجيل الدخول');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    setOpen(false);
  };

  const getRoleLabel = (role: string): string => {
    const labels: Record<string, string> = {
      'Admin': 'مدير النظام',
      'عميد الفوج': 'عميد الفوج',
      'قادة': 'قادة',
      'public': 'زائر',
    };
    return labels[role] || role;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-2 bg-transparent">
            <LogIn className="h-4 w-4" />
            <span className="hidden sm:inline">
              {isAuthenticated ? getRoleLabel(currentRole) : 'تسجيل الدخول'}
            </span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isAuthenticated ? 'إدارة الحساب' : 'تسجيل الدخول'}
          </DialogTitle>
          <DialogDescription>
            {isAuthenticated 
              ? `مرحباً، أنت مسجل كـ ${getRoleLabel(currentRole)}`
              : 'أدخل كلمة المرور للوصول إلى صلاحيات القادة'
            }
          </DialogDescription>
        </DialogHeader>

        {isAuthenticated ? (
          <div className="space-y-4 pt-4">
            <div className="p-4 rounded-lg bg-secondary/50 text-center">
              <p className="text-sm text-muted-foreground mb-1">الصلاحية الحالية</p>
              <p className="font-semibold text-lg">{getRoleLabel(currentRole)}</p>
            </div>
            <Button 
              variant="destructive" 
              className="w-full"
              onClick={handleLogout}
            >
              تسجيل الخروج
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="role">الصلاحية</Label>
              <Select 
                value={selectedRole} 
                onValueChange={(value) => setSelectedRole(value as LoginRole)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر الصلاحية" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="قادة">{roleLabels['قادة']}</SelectItem>
                  <SelectItem value="عميد الفوج">{roleLabels['عميد الفوج']}</SelectItem>
                  <SelectItem value="Admin">{roleLabels['Admin']}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="أدخل كلمة المرور"
                required
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'جاري التحقق...' : 'تسجيل الدخول'}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              كلمات المرور الافتراضية موجودة في الوثائق المرفقة
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
