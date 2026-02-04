'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  CalendarDays,
  MessageSquare,
  LayoutDashboard,
  FileText,
  Menu,
  Shield,
} from 'lucide-react';
import { LoginDialog } from './login-dialog';

export function Navigation() {
  const pathname = usePathname();
  const { permissions } = useAuth();

  const navItems = [
    {
      href: '/activities',
      label: 'الأنشطة',
      icon: CalendarDays,
      show: true,
    },
    {
      href: '/notes/public',
      label: 'إرسال ملاحظة',
      icon: MessageSquare,
      show: permissions.canSubmitPublicNotes,
    },
    {
      href: '/notes/leaders',
      label: 'ملاحظات القادة',
      icon: FileText,
      show: permissions.canViewLeaderNotes,
    },
    {
      href: '/dashboard',
      label: 'لوحة التحكم',
      icon: LayoutDashboard,
      show: permissions.canViewDashboard,
    },
    {
      href: '/summaries',
      label: 'التقارير',
      icon: FileText,
      show: permissions.canViewSummaries,
    },
  ];

  const visibleItems = navItems.filter(item => item.show);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg hidden sm:inline-block">إدارة الفوج</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {visibleItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={pathname === item.href ? 'secondary' : 'ghost'}
                  size="sm"
                  className={cn(
                    'gap-2',
                    pathname === item.href && 'bg-secondary'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {/* Login Dialog */}
          <LoginDialog />

          {/* Mobile Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
                <span className="sr-only">القائمة</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {visibleItems.map((item) => (
                <DropdownMenuItem key={item.href} asChild>
                  <Link href={item.href} className="flex items-center gap-2">
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
