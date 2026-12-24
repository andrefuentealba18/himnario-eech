import { createHmac, timingSafeEqual } from 'node:crypto';

const SESSION_COOKIE = 'admin_session';
const SESSION_DURATION_SECONDS = 8 * 60 * 60;

export function getAdminSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error('ADMIN_SESSION_SECRET is not configured.');
  }
  return secret;
}

function signPayload(payload: string): string {
  return createHmac('sha256', getAdminSessionSecret()).update(payload).digest('base64url');
}

export function createAdminSession(): { value: string; maxAge: number } {
  const payload = Buffer.from(
    JSON.stringify({ expiresAt: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS }),
  ).toString('base64url');
  return {
    value: `${payload}.${signPayload(payload)}`,
    maxAge: SESSION_DURATION_SECONDS,
  };
}

export function hasAdminSession(request: Request): boolean {
  const cookieHeader = request.headers.get('cookie') ?? '';
  const sessionCookie = cookieHeader
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${SESSION_COOKIE}=`));

  if (!sessionCookie) {
    return false;
  }

  const token = sessionCookie.slice(SESSION_COOKIE.length + 1);
  const [payload, signature, ...extraParts] = token.split('.');
  if (!payload || !signature || extraParts.length > 0) {
    return false;
  }

  const expectedSignature = Buffer.from(signPayload(payload));
  const providedSignature = Buffer.from(signature);
  if (
    expectedSignature.length !== providedSignature.length ||
    !timingSafeEqual(expectedSignature, providedSignature)
  ) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      expiresAt?: unknown;
    };
    return typeof decoded.expiresAt === 'number' && decoded.expiresAt > Date.now() / 1000;
  } catch {
    return false;
  }
}

export { SESSION_COOKIE };
