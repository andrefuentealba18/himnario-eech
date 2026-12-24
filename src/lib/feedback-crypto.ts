import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto';
import { getAdminSessionSecret } from '@/lib/admin-session';

export type FeedbackDetails = {
  category: 'suggestion' | 'help' | 'problem';
  message: string;
  contact: string;
  churchName: string;
};

interface EncryptedFeedback {
  encryptionVersion: 1;
  encryptionIv: string;
  encryptionTag: string;
  encryptedPayload: string;
}

function isFeedbackDetails(value: unknown): value is FeedbackDetails {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const details = value as Record<string, unknown>;
  return (
    ['suggestion', 'help', 'problem'].includes(String(details.category)) &&
    typeof details.message === 'string' &&
    typeof details.contact === 'string' &&
    typeof details.churchName === 'string'
  );
}

function getEncryptionKey(): Buffer {
  return createHmac('sha256', getAdminSessionSecret())
    .update('himnario-app-feedback-v1')
    .digest();
}

export function encryptFeedback(details: FeedbackDetails): EncryptedFeedback {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', getEncryptionKey(), iv);
  const encryptedPayload = Buffer.concat([
    cipher.update(JSON.stringify(details), 'utf8'),
    cipher.final(),
  ]);

  return {
    encryptionVersion: 1,
    encryptionIv: iv.toString('base64url'),
    encryptionTag: cipher.getAuthTag().toString('base64url'),
    encryptedPayload: encryptedPayload.toString('base64url'),
  };
}

export function decryptFeedback(record: Record<string, unknown>): FeedbackDetails {
  if (
    record.encryptionVersion !== 1 ||
    typeof record.encryptionIv !== 'string' ||
    typeof record.encryptionTag !== 'string' ||
    typeof record.encryptedPayload !== 'string'
  ) {
    throw new Error('Feedback document has an invalid encrypted payload.');
  }

  const decipher = createDecipheriv(
    'aes-256-gcm',
    getEncryptionKey(),
    Buffer.from(record.encryptionIv, 'base64url'),
  );
  decipher.setAuthTag(Buffer.from(record.encryptionTag, 'base64url'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(record.encryptedPayload, 'base64url')),
    decipher.final(),
  ]).toString('utf8');

  const details: unknown = JSON.parse(decrypted);
  if (!isFeedbackDetails(details)) {
    throw new Error('Feedback document contains invalid details.');
  }

  return details;
}
