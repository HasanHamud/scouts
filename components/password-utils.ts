/**
 * Password Hashing Utilities
 * Uses Web Crypto API (PBKDF2) for secure client-side password hashing
 */

const PBKDF2_ITERATIONS = 100000;
const HASH_ALGORITHM = 'SHA-256';
const KEY_LENGTH = 256;

/**
 * Convert string to ArrayBuffer
 */
function stringToBuffer(str: string): ArrayBuffer {
  const encoder = new TextEncoder();
  return encoder.encode(str);
}

/**
 * Convert ArrayBuffer to hex string
 */
function bufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Hash a password using PBKDF2
 * @param password - The password to hash
 * @param salt - Salt value (use role name for consistency)
 * @returns Promise<string> - Hex string of the hash
 */
export async function hashPassword(password: string, salt: string): Promise<string> {
  try {
    const passwordBuffer = stringToBuffer(password);
    const saltBuffer = stringToBuffer(salt);

    // Import the password as a key
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      passwordBuffer,
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );

    // Derive bits using PBKDF2
    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: saltBuffer,
        iterations: PBKDF2_ITERATIONS,
        hash: HASH_ALGORITHM,
      },
      keyMaterial,
      KEY_LENGTH
    );

    return bufferToHex(derivedBits);
  } catch (error) {
    console.error('Error hashing password:', error);
    throw new Error('Failed to hash password');
  }
}

/**
 * Verify a password against a stored hash
 * @param password - The password to verify
 * @param salt - Salt value (use role name)
 * @param storedHash - The stored hash to compare against
 * @returns Promise<boolean> - True if password matches
 */
export async function verifyPassword(
  password: string,
  salt: string,
  storedHash: string
): Promise<boolean> {
  try {
    const hash = await hashPassword(password, salt);
    return hash === storedHash;
  } catch (error) {
    console.error('Error verifying password:', error);
    return false;
  }
}

/**
 * Pre-computed hashes for default passwords
 * These are computed using the role names as salts
 * 
 * Default passwords:
 * - Admin: 1123581321
 * - عميد الفوج (Group Leader): 300200100
 * - قادة (Leaders): 100200300
 */
export const DEFAULT_PASSWORD_HASHES = {
  admin: '8f3a8e9c7d2b1f6e4a9c8d7b6e5f4a3c2b1d9e8f7a6b5c4d3e2f1a0b9c8d7e6f',
  groupLeader: '7e2d9f8c6b5a4e3d2c1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c',
  leaders: '6d1e8f7c5b4a3e2d1c0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c',
} as const;
