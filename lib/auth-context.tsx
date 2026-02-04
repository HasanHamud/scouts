'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { UserRole, Permissions, AuthState } from './types';
import { 
  getCurrentRole, 
  setCurrentRole as saveRole, 
  getAuthSession, 
  setAuthSession, 
  clearAuthSession,
  verifyPassword 
} from './storage';

function getPermissions(role: UserRole): Permissions {
  switch (role) {
    case 'Admin':
    case 'عميد الفوج':
      return {
        canManageActivities: true,
        canApproveActivities: true,
        canViewAllPublicNotes: true,
        canViewLeaderNotes: true,
        canAddLeaderNotes: true,
        canSubmitPublicNotes: true,
        canViewDashboard: true,
        canViewSummaries: true,
      };
    case 'قادة':
      return {
        canManageActivities: true,
        canApproveActivities: false,
        canViewAllPublicNotes: false,
        canViewLeaderNotes: false,
        canAddLeaderNotes: false,
        canSubmitPublicNotes: true,
        canViewDashboard: true,
        canViewSummaries: true,
      };
    case 'براعم':
    case 'أشبال':
    case 'برية':
    case 'جوالة':
      return {
        canManageActivities: false,
        canApproveActivities: false,
        canViewAllPublicNotes: false,
        canViewLeaderNotes: false,
        canAddLeaderNotes: false,
        canSubmitPublicNotes: true,
        canViewDashboard: false,
        canViewSummaries: false,
      };
    default:
      return {
        canManageActivities: false,
        canApproveActivities: false,
        canViewAllPublicNotes: false,
        canViewLeaderNotes: false,
        canAddLeaderNotes: false,
        canSubmitPublicNotes: true,
        canViewDashboard: false,
        canViewSummaries: false,
      };
  }
}

interface AuthContextType extends AuthState {
  login: (role: 'Admin' | 'عميد الفوج' | 'قادة', password: string) => boolean;
  logout: () => void;
  isAdmin: boolean;
  isLeader: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentRole, setCurrentRoleState] = useState<UserRole>('public');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Check for existing session
    const session = getAuthSession();
    if (session) {
      setCurrentRoleState(session.role);
      setIsAuthenticated(true);
    } else {
      setCurrentRoleState('public');
      setIsAuthenticated(false);
    }
    setIsLoaded(true);
  }, []);

  const login = (role: 'Admin' | 'عميد الفوج' | 'قادة', password: string): boolean => {
    if (verifyPassword(role, password)) {
      setAuthSession(role);
      setCurrentRoleState(role);
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    clearAuthSession();
    setCurrentRoleState('public');
    setIsAuthenticated(false);
  };

  const permissions = getPermissions(currentRole);
  const isAdmin = currentRole === 'Admin' || currentRole === 'عميد الفوج';
  const isLeader = isAdmin || currentRole === 'قادة';

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ 
      currentRole, 
      permissions, 
      isAuthenticated,
      login, 
      logout, 
      isAdmin, 
      isLeader 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
