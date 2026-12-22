// Sync codes: 20 characters of Crockford base32 (100 random bits), shown as 5 groups of 4.
// The code is the only key to a cloud copy, so it is never sent anywhere but the sync server.

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const CODE_LENGTH = 20;

/** A new code from random bytes (at least CODE_LENGTH of them). */
export function newSyncCode(bytes: Uint8Array): string {
  if (bytes.length < CODE_LENGTH) throw new Error('newSyncCode: not enough random bytes');
  let out = '';
  for (let i = 0; i < CODE_LENGTH; i++) out += ALPHABET[bytes[i] & 31];
  return out;
}

/** What the user typed → a code, or null. Ignores spaces, dashes and case; reads O as 0, I/L as 1. */
export function parseSyncCode(input: string): string | null {
  const s = input
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
  if (s.length !== CODE_LENGTH) return null;
  for (const c of s) if (!ALPHABET.includes(c)) return null;
  return s;
}

/** ABCD-EFGH-JKMN-PQRS-TVWX */
export function formatSyncCode(code: string): string {
  return code.match(/.{1,4}/g)?.join('-') ?? code;
}
