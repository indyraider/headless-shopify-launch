import crypto from 'node:crypto';

/* Seals the customer session cookie with AES-256-GCM (encrypts and detects tampering).
   The cookie holds Shopify OAuth tokens; sealing keeps them out of logs and screenshots.
   No Next.js imports here, so node --test can load this file. */

export interface CustomerSession {
  accessToken: string;
  refreshToken: string;
  /** Shopify wants this back as id_token_hint to end its own session on logout. */
  idToken: string;
  /** Epoch ms. Refresh is driven off this, not off a 401. */
  expiresAt: number;
  /** Shopify customer id (gid). */
  customerId: string;
  /** The origin the login happened on. Every token call, refreshes included, must send an Origin that is registered in Shopify. */
  origin: string;
}

const IV_BYTES = 12;
const TAG_BYTES = 16;
/* Browsers drop a cookie over 4096 bytes without a word, so login would just "do nothing". Throw instead.
   shortcut: one cookie; if Shopify tokens ever outgrow it, move to a server-side session store. */
const MAX_SEALED_BYTES = 3800;

/* A 64-character hex secret is used as the key; any other passphrase is hashed to one. */
export function deriveKey(secret: string): Buffer {
  if (/^[0-9a-f]{64}$/i.test(secret)) return Buffer.from(secret, 'hex');
  return crypto.createHash('sha256').update(secret).digest();
}

export function seal(payload: unknown, secret: string): string {
  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv('aes-256-gcm', deriveKey(secret), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  const sealed = Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url');
  if (sealed.length > MAX_SEALED_BYTES) throw new Error(`Sealed value is ${sealed.length} bytes, over the ${MAX_SEALED_BYTES} cookie limit.`);
  return sealed;
}

/* Null for every failure: wrong key, truncated, tampered. A bad cookie means "signed out", never a 500. */
export function unseal<T>(sealed: string, secret: string): T | null {
  try {
    const raw = Buffer.from(sealed, 'base64url');
    if (raw.length <= IV_BYTES + TAG_BYTES) return null;
    const decipher = crypto.createDecipheriv('aes-256-gcm', deriveKey(secret), raw.subarray(0, IV_BYTES));
    decipher.setAuthTag(raw.subarray(IV_BYTES, IV_BYTES + TAG_BYTES));
    const plain = Buffer.concat([decipher.update(raw.subarray(IV_BYTES + TAG_BYTES)), decipher.final()]).toString('utf8');
    return JSON.parse(plain) as T;
  } catch {
    return null;
  }
}

export function isSession(value: unknown): value is CustomerSession {
  const s = value as Partial<CustomerSession> | null;
  return !!s && typeof s.accessToken === 'string' && typeof s.refreshToken === 'string' && typeof s.customerId === 'string' && Number.isFinite(s.expiresAt);
}

/** Expired 60 seconds early so a refresh never races a live request. */
export function isExpired(session: Pick<CustomerSession, 'expiresAt'>, now = Date.now()): boolean {
  return session.expiresAt - 60_000 <= now;
}
