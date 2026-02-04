'use client';

import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  CalendarDays,
  MessageSquare,
  LayoutDashboard,
  FileText,
  Shield,
  Users,
  Clock,
  Star,
  LogIn,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { LoginDialog } from '@/components/login-dialog';

export default function HomePage() {
  const { permissions, currentRole, isAdmin, isLeader, isAuthenticated } = useAuth();

  const features = [
    {
      icon: CalendarDays,
      title: 'إدارة الأنشطة',
      description: 'إنشاء وتعديل وتتبع أنشطة الفوج الكشفي',
      href: '/activities',
      show: true,
    },
    {
      icon: MessageSquare,
      title: 'إرسال ملاحظة',
      description: 'شارك اقتراحاتك وملاحظاتك مع الإدارة',
      href: '/notes/public',
      show: permissions.canSubmitPublicNotes,
    },
    {
      icon: FileText,
      title: 'ملاحظات القادة',
      description: 'ملاحظات داخلية وسرية للقيادة',
      href: '/notes/leaders',
      show: permissions.canViewLeaderNotes,
    },
    {
      icon: LayoutDashboard,
      title: 'لوحة التحكم',
      description: 'نظرة عامة على جميع البيانات',
      href: '/dashboard',
      show: permissions.canViewDashboard,
    },
    {
      icon: Clock,
      title: 'التقارير',
      description: 'ملخصات أسبوعية وشهرية للأنشطة',
      href: '/summaries',
      show: permissions.canViewSummaries,
    },
  ];

  const visibleFeatures = features.filter(f => f.show);

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-4 py-8">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-primary/10">
              <Shield className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-balance">
            نظام إدارة الفوج الكشفي
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto text-pretty">
            منصة متكاملة لإدارة الأنشطة والملاحظات والتقارير الخاصة بالفوج الكشفي
          </p>
          {isAuthenticated ? (
            <p className="text-sm">
              مرحباً! أنت مسجل دخول بصلاحية{' '}
              <span className="font-semibold text-primary">
                {currentRole === 'Admin' ? 'مدير النظام' : currentRole}
              </span>
            </p>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <LoginDialog 
                trigger={
                  <Button variant="outline" className="gap-2 bg-transparent">
                    <LogIn className="h-4 w-4" />
                    تسجيل دخول القادة
                  </Button>
                }
              />
            </div>
          )}
        </div>

        {/* Quick Stats for Leaders */}
        {isLeader && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6 text-center">
                <CalendarDays className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold">--</p>
                <p className="text-xs text-muted-foreground">أنشطة هذا الشهر</p>
              </CardContent>
            </Card>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="pt-6 text-center">
                <Star className="h-8 w-8 mx-auto mb-2 text-accent" />
                <p className="text-2xl font-bold">--</p>
                <p className="text-xs text-muted-foreground">نشاط فوج شامل</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <Users className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-2xl font-bold">--</p>
                <p className="text-xs text-muted-foreground">مشارك</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-2xl font-bold">--</p>
                <p className="text-xs text-muted-foreground">ملاحظة جديدة</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleFeatures.map((feature) => (
            <Link key={feature.href} href={feature.href}>
              <Card className="h-full transition-all hover:shadow-md hover:border-primary/50">
                <CardHeader>
                  <div className="p-2 w-fit rounded-lg bg-primary/10 mb-2">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="p-0 h-auto">
                    الانتقال
                    <span className="sr-only">إلى {feature.title}</span>
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Public User CTA */}
        {!isAuthenticated && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-muted/50">
              <CardContent className="pt-6 text-center space-y-4">
                <MessageSquare className="h-10 w-10 mx-auto text-primary" />
                <div>
                  <h3 className="font-semibold text-lg">لديك ملاحظة أو اقتراح؟</h3>
                  <p className="text-sm text-muted-foreground">
                    يمكنك إرسال ملاحظتك أو اقتراحك للإدارة بشكل مباشر
                  </p>
                </div>
                <Link href="/notes/public">
                  <Button>إرسال ملاحظة</Button>
                </Link>
              </CardContent>
            </Card>
            
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="pt-6 text-center space-y-4">
                <LogIn className="h-10 w-10 mx-auto text-primary" />
                <div>
                  <h3 className="font-semibold text-lg">أنت من القادة؟</h3>
                  <p className="text-sm text-muted-foreground">
                    سجل دخولك للوصول إلى لوحة التحكم والتقارير
                  </p>
                </div>
                <LoginDialog 
                  trigger={
                    <Button className="gap-2">
                      <LogIn className="h-4 w-4" />
                      تسجيل الدخول
                    </Button>
                  }
                />
              </CardContent>
            </Card>
          </div>
        )}

        {/* Footer Info */}
        <div className="text-center text-sm text-muted-foreground pt-8 border-t">
          <p>
            نظام إدارة الفوج الكشفي - جميع البيانات محفوظة محلياً على جهازك
          </p>
          <p className="mt-1">
            يعمل بدون اتصال بالإنترنت
          </p>
        </div>
      </div>
    </AppShell>
  );
}
