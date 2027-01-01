import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export function normalizeSyncCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function hashSyncCode(normalizedCode: string): string {
  return createHash('sha256').update(`uki-sync:${normalizedCode}`).digest('hex');
}

export function hashPin(pin: string, salt?: string): { hash: string; salt: string } {
  const activeSalt = salt ?? randomBytes(16).toString('hex');
  const hash = createHash('sha256')
    .update(`uki-pin:${activeSalt}:${pin}`)
    .digest('hex');
  return { hash, salt: activeSalt };
}

export function verifyPin(pin: string, expectedHash: string, salt: string): boolean {
  const candidate = hashPin(pin, salt).hash;
  const a = Buffer.from(candidate, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
