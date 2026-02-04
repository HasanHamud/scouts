'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import type { UserRole } from '../lib/types';
import { 
  verifyPassword, 
  setAuthSession, 
  clearAuthSession, 
  getAuthSession 
} from '../lib/storage';

interface AuthContextType {
  currentRole: UserRole;
  isAuthenticated: boolean;
  login: (role: 'Admin' | 'عميد الفوج' | 'قادة', password: string) => Promise<boolean>;
  logout: () => void;
  hasPermission: (requiredRole: UserRole) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const roleHierarchy: Record<UserRole, number> = {
  'public': 0,
  'قادة': 1,
  'عميد الفوج': 2,
  'Admin': 3,
  براعم: 0,
  أشبال: 0,
  برية: 0,
  جوالة: 0
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentRole, setCurrentRole] = useState<UserRole>('public');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    const session = getAuthSession();
    if (session) {
      setCurrentRole(session.role);
      setIsAuthenticated(session.role !== 'public');
    }
  }, []);

  const login = async (
    role: 'Admin' | 'عميد الفوج' | 'قادة',
    password: string
  ): Promise<boolean> => {
    try {
      const isValid = await verifyPassword(role, password);
      
      if (isValid) {
        let userRole: UserRole;
        switch (role) {
          case 'Admin':
            userRole = 'Admin';
            break;
          case 'عميد الفوج':
            userRole = 'عميد الفوج';
            break;
          case 'قادة':
            userRole = 'قادة';
            break;
          default:
            return false;
        }

        setAuthSession(userRole);
        setCurrentRole(userRole);
        setIsAuthenticated(true);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    clearAuthSession();
    setCurrentRole('public');
    setIsAuthenticated(false);
  };

  const hasPermission = (requiredRole: UserRole): boolean => {
    return roleHierarchy[currentRole] >= roleHierarchy[requiredRole];
  };

  return (
    <AuthContext.Provider
      value={{
        currentRole,
        isAuthenticated,
        login,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
