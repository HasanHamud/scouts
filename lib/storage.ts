import type { Activity, PublicNote, LeaderNote, UserRole, StoredCredentials } from './types';
import { hashPassword, verifyPassword as verifyPasswordHash } from '../components/password-utils';

const STORAGE_KEYS = {
  ACTIVITIES: 'scout_activities',
  PUBLIC_NOTES: 'scout_public_notes',
  LEADER_NOTES: 'scout_leader_notes',
  CURRENT_ROLE: 'scout_current_role',
  AUTH_SESSION: 'scout_auth_session',
  CREDENTIALS: 'scout_credentials',
} as const;

/**
 * Pre-computed hashes for default passwords using PBKDF2
 * Passwords:
 * - Admin: 1123581321
 * - عميد الفوج: 300200100
 * - قادة: 100200300
 */
const DEFAULT_PASSWORD_HASHES = {
  admin: '03e9f18de443f81e111bfe12c1c4929b98ae7a7ce0ddf08dd09e3d262a9f955f',
  groupLeader: '40b38818c317cf70fe3f9206d13a117755de46073100e7497aa0ce69a77b6298',
  leaders: '0a26d3e6d547f0fdf636a880006e303cf05b60d2034de776e474e750618b6146',
} as const;

// Salt values for each role (consistent for hashing)
const ROLE_SALTS = {
  admin: 'admin',
  groupLeader: 'groupLeader',
  leaders: 'leaders',
} as const;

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

// Authentication - Stored credentials are now password hashes
interface StoredPasswordHashes {
  adminPasswordHash?: string;
  groupLeaderPasswordHash?: string;
  leadersPasswordHash?: string;
}

export function getCredentials(): StoredPasswordHashes {
  const stored = getItem<StoredPasswordHashes>(STORAGE_KEYS.CREDENTIALS, {});
  return {
    adminPasswordHash: stored.adminPasswordHash || DEFAULT_PASSWORD_HASHES.admin,
    groupLeaderPasswordHash: stored.groupLeaderPasswordHash || DEFAULT_PASSWORD_HASHES.groupLeader,
    leadersPasswordHash: stored.leadersPasswordHash || DEFAULT_PASSWORD_HASHES.leaders,
  };
}

export async function updatePassword(
  role: 'Admin' | 'عميد الفوج' | 'قادة',
  newPassword: string
): Promise<void> {
  const credentials = getCredentials();
  let hash: string;
  
  switch (role) {
    case 'Admin':
      hash = await hashPassword(newPassword, ROLE_SALTS.admin);
      credentials.adminPasswordHash = hash;
      break;
    case 'عميد الفوج':
      hash = await hashPassword(newPassword, ROLE_SALTS.groupLeader);
      credentials.groupLeaderPasswordHash = hash;
      break;
    case 'قادة':
      hash = await hashPassword(newPassword, ROLE_SALTS.leaders);
      credentials.leadersPasswordHash = hash;
      break;
  }
  
  setItem(STORAGE_KEYS.CREDENTIALS, credentials);
}

export async function verifyPassword(
  role: 'Admin' | 'عميد الفوج' | 'قادة',
  password: string
): Promise<boolean> {
  const credentials = getCredentials();
  
  try {
    switch (role) {
      case 'Admin':
        return await verifyPasswordHash(
          password,
          ROLE_SALTS.admin,
          credentials.adminPasswordHash!
        );
      case 'عميد الفوج':
        return await verifyPasswordHash(
          password,
          ROLE_SALTS.groupLeader,
          credentials.groupLeaderPasswordHash!
        );
      case 'قادة':
        return await verifyPasswordHash(
          password,
          ROLE_SALTS.leaders,
          credentials.leadersPasswordHash!
        );
      default:
        return false;
    }
  } catch (error) {
    console.error('Password verification error:', error);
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

// Export default hashes for reference (useful for resetting passwords)
export { DEFAULT_PASSWORD_HASHES };
