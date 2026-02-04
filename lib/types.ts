// User Roles
export type UserRole = 
  | 'براعم' 
  | 'أشبال' 
  | 'برية' 
  | 'جوالة' 
  | 'قادة' 
  | 'عميد الفوج' 
  | 'Admin'
  | 'public';

// Activity Status
export type ActivityStatus = 'planned' | 'ongoing' | 'completed' | 'canceled';

// Activity Interface
export interface Activity {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  targetRoles: UserRole[];
  requiresApproval: boolean;
  isApproved: boolean;
  approvalNote?: string; // ملاحظة من القيادة للقادة
  status: ActivityStatus;
  isFullGroupActivity: boolean; // نشاط فوج شامل
  participants: Participant[];
  createdAt: string;
  updatedAt: string;
}

export interface Participant {
  id: string;
  name: string;
  role: UserRole;
  confirmed: boolean;
  attended: boolean;
}

// Public Note Categories
export type PublicNoteCategory = 'اقتراح' | 'شكوى' | 'ملاحظة';
export type PublicNoteRole = 'عنصر' | 'ولي أمر' | 'قائد' | 'زائر';

export interface PublicNote {
  id: string;
  name: string;
  role?: PublicNoteRole;
  category: PublicNoteCategory;
  content: string;
  timestamp: string;
  editToken: string;
}

// Leader Note Categories and Priority
export type LeaderNoteCategory = 'تنظيم' | 'سلوك' | 'تقييم نشاط' | 'ملاحظة داخلية';
export type LeaderNotePriority = 'عادي' | 'مهم' | 'عاجل';
export type LeaderRole = 'قائد' | 'مساعد' | 'عميد';

export interface LeaderNote {
  id: string;
  leaderName: string;
  leaderRole: LeaderRole;
  category: LeaderNoteCategory;
  priority: LeaderNotePriority;
  relatedActivityId?: string;
  content: string;
  timestamp: string;
}

// Permission levels
export interface Permissions {
  canManageActivities: boolean;
  canApproveActivities: boolean;
  canViewAllPublicNotes: boolean;
  canViewLeaderNotes: boolean;
  canAddLeaderNotes: boolean;
  canSubmitPublicNotes: boolean;
  canViewDashboard: boolean;
  canViewSummaries: boolean;
}

// Auth Context State
export interface AuthState {
  currentRole: UserRole;
  permissions: Permissions;
  isAuthenticated: boolean;
}

// Stored credentials for privileged users
export interface StoredCredentials {
  adminPassword?: string;
  groupLeaderPassword?: string;
  leadersPassword?: string;
}
