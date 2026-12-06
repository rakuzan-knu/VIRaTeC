import { createHmac, hkdfSync } from 'node:crypto';
import { safeEqual } from '../security/crypto';

const UNSUBSCRIBE_KEY_INFO = 'viratec:event-unsubscribe:v1';

const deriveUnsubscribeKey = (masterKey: Buffer) =>
  Buffer.from(hkdfSync('sha256', masterKey, '', UNSUBSCRIBE_KEY_INFO, 32));

const sign = (key: Buffer, registrationId: string) =>
  createHmac('sha256', deriveUnsubscribeKey(key))
    .update(`event-unsubscribe:${registrationId}`)
    .digest('base64url');

export const createUnsubscribeToken = (key: Buffer, registrationId: string) =>
  `${registrationId}.${sign(key, registrationId)}`;

export function readUnsubscribeToken(key: Buffer, token: string) {
  const [registrationId, signature, ...rest] = token.split('.');
  if (!registrationId || !signature || rest.length > 0) return null;
  return safeEqual(signature, sign(key, registrationId)) ? registrationId : null;
}
