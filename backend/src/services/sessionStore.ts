import crypto from 'crypto';
import { env } from '../config/env';

export type UserRole = 'customer' | 'staff';

export interface SessionUser {
  username: string;
  displayName: string;
  email: string;
  role: UserRole;
  customerProfile: {
    found: boolean;
    sys_id?: string;
    customer_number?: string;
    full_name?: string;
    email?: string;
    preferred_contact_channel?: string;
    preferred_contact_channel_label?: string;
  } | null;
  hasStaffAccess: boolean;
  hasCustomerAccess: boolean;
}

interface StoredSession {
  user: SessionUser;
  encryptedAuth: string;
  expiresAt: number;
}

const sessions = new Map<string, StoredSession>();
const KEY = crypto.createHash('sha256').update(env.sessionSecret).digest();

function encrypt(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${enc.toString('hex')}`;
}

function decrypt(payload: string): string {
  const [ivHex, tagHex, dataHex] = payload.split(':');
  const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8');
}

export function createSession(user: SessionUser, basicAuthHeader: string): { token: string; expiresAt: number } {
  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = Date.now() + env.sessionTtlMs;
  sessions.set(token, {
    user,
    encryptedAuth: encrypt(basicAuthHeader),
    expiresAt,
  });
  return { token, expiresAt };
}

export function getSession(token: string): { user: SessionUser; basicAuthHeader: string; expiresAt: number } | null {
  const entry = sessions.get(token);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return {
    user: entry.user,
    basicAuthHeader: decrypt(entry.encryptedAuth),
    expiresAt: entry.expiresAt,
  };
}

export function deleteSession(token: string): void {
  sessions.delete(token);
}

// Periodic cleanup of expired sessions
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of sessions.entries()) {
    if (now > v.expiresAt) sessions.delete(k);
  }
}, 5 * 60 * 1000).unref();
