import type { Activity, PublicNote, LeaderNote, UserRole, StoredCredentials } from './types';

const STORAGE_KEYS = {
  ACTIVITIES: 'scout_activities',
  PUBLIC_NOTES: 'scout_public_notes',
  LEADER_NOTES: 'scout_leader_notes',
  CURRENT_ROLE: 'scout_current_role',
  AUTH_SESSION: 'scout_auth_session',
  CREDENTIALS: 'scout_credentials',
} as const;

// Default passwords (in production, these should be hashed and stored securely)
const DEFAULT_PASSWORDS = {
  admin: 'admin123',
  groupLeader: 'leader123',
  leaders: 'قادة123',
};

// Generic storage helpers
function getItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

// Activities
export function getActivities(): Activity[] {
  return getItem<Activity[]>(STORAGE_KEYS.ACTIVITIES, []);
}

export function saveActivities(activities: Activity[]): void {
  setItem(STORAGE_KEYS.ACTIVITIES, activities);
}

export function addActivity(activity: Activity): void {
  const activities = getActivities();
  activities.push(activity);
  saveActivities(activities);
}

export function updateActivity(activity: Activity): void {
  const activities = getActivities();
  const index = activities.findIndex(a => a.id === activity.id);
  if (index !== -1) {
    activities[index] = activity;
    saveActivities(activities);
  }
}

export function deleteActivity(id: string): void {
  const activities = getActivities().filter(a => a.id !== id);
  saveActivities(activities);
}

// Public Notes
export function getPublicNotes(): PublicNote[] {
  return getItem<PublicNote[]>(STORAGE_KEYS.PUBLIC_NOTES, []);
}

export function savePublicNotes(notes: PublicNote[]): void {
  setItem(STORAGE_KEYS.PUBLIC_NOTES, notes);
}

export function addPublicNote(note: PublicNote): void {
  const notes = getPublicNotes();
  notes.push(note);
  savePublicNotes(notes);
}

export function updatePublicNote(note: PublicNote): void {
  const notes = getPublicNotes();
  const index = notes.findIndex(n => n.id === note.id);
  if (index !== -1) {
    notes[index] = note;
    savePublicNotes(notes);
  }
}

export function getPublicNoteByToken(token: string): PublicNote | undefined {
  return getPublicNotes().find(n => n.editToken === token);
}

// Leader Notes
export function getLeaderNotes(): LeaderNote[] {
  return getItem<LeaderNote[]>(STORAGE_KEYS.LEADER_NOTES, []);
}

export function saveLeaderNotes(notes: LeaderNote[]): void {
  setItem(STORAGE_KEYS.LEADER_NOTES, notes);
}

export function addLeaderNote(note: LeaderNote): void {
  const notes = getLeaderNotes();
  notes.push(note);
  saveLeaderNotes(notes);
}

export function deleteLeaderNote(id: string): void {
  const notes = getLeaderNotes().filter(n => n.id !== id);
  saveLeaderNotes(notes);
}

// Current Role
export function getCurrentRole(): UserRole {
  return getItem<UserRole>(STORAGE_KEYS.CURRENT_ROLE, 'public');
}

export function setCurrentRole(role: UserRole): void {
  setItem(STORAGE_KEYS.CURRENT_ROLE, role);
}

// Generate unique ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// Generate edit token for public notes
export function generateEditToken(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Authentication
export function getCredentials(): StoredCredentials {
  const stored = getItem<StoredCredentials>(STORAGE_KEYS.CREDENTIALS, {});
  return {
    adminPassword: stored.adminPassword || DEFAULT_PASSWORDS.admin,
    groupLeaderPassword: stored.groupLeaderPassword || DEFAULT_PASSWORDS.groupLeader,
    leadersPassword: stored.leadersPassword || DEFAULT_PASSWORDS.leaders,
  };
}

export function updateCredentials(credentials: Partial<StoredCredentials>): void {
  const current = getCredentials();
  setItem(STORAGE_KEYS.CREDENTIALS, { ...current, ...credentials });
}

export function verifyPassword(role: 'Admin' | 'عميد الفوج' | 'قادة', password: string): boolean {
  const credentials = getCredentials();
  switch (role) {
    case 'Admin':
      return password === credentials.adminPassword;
    case 'عميد الفوج':
      return password === credentials.groupLeaderPassword;
    case 'قادة':
      return password === credentials.leadersPassword;
    default:
      return false;
  }
}

// Session management
interface AuthSession {
  role: UserRole;
  authenticatedAt: string;
  expiresAt: string;
}

export function getAuthSession(): AuthSession | null {
  const session = getItem<AuthSession | null>(STORAGE_KEYS.AUTH_SESSION, null);
  if (session && new Date(session.expiresAt) > new Date()) {
    return session;
  }
  // Session expired, clear it
  clearAuthSession();
  return null;
}

export function setAuthSession(role: UserRole): void {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours
  const session: AuthSession = {
    role,
    authenticatedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  };
  setItem(STORAGE_KEYS.AUTH_SESSION, session);
  setCurrentRole(role);
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
  setCurrentRole('public');
}
