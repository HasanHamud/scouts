'use client';

import { Navigation } from './navigation';
import type { ReactNode } from 'react';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container px-4 py-6">
        {children}
      </main>
    </div>
  );
}
