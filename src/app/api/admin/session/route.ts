import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createAdminSession, SESSION_COOKIE } from '@/lib/admin-session';

const failedAttempts = new Map<string, { count: number; blockedUntil: number; resetAt: number }>();
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

function getRequestKey(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')
    || 'unknown';
}

function matchesAdminPin(candidate: unknown): boolean {
  const configuredPin = process.env.ADMIN_PIN;
  if (typeof candidate !== 'string' || !configuredPin) {
    return false;
  }

  const expected = createHmac('sha256', 'admin-pin-comparison').update(configuredPin).digest();
  const provided = createHmac('sha256', 'admin-pin-comparison').update(candidate).digest();
  return timingSafeEqual(expected, provided);
}

export async function POST(request: Request) {
  if (!process.env.ADMIN_PIN || !process.env.ADMIN_SESSION_SECRET) {
    return NextResponse.json(
      { error: 'El acceso de Administración aún no está configurado en el servidor.' },
      { status: 503 },
    );
  }

  const requestKey = getRequestKey(request);
  let attempt = failedAttempts.get(requestKey);
  if (attempt && attempt.resetAt <= Date.now()) {
    failedAttempts.delete(requestKey);
    attempt = undefined;
  }

  if (attempt && attempt.blockedUntil > Date.now()) {
    return NextResponse.json({ error: 'Demasiados intentos. Prueba más tarde.' }, { status: 429 });
  }

  let body: { pin?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 });
  }

  if (!matchesAdminPin(body.pin)) {
    const count = (attempt?.count ?? 0) + 1;
    failedAttempts.set(requestKey, {
      count,
      blockedUntil: count >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_DURATION_MS : 0,
      resetAt: Date.now() + LOCKOUT_DURATION_MS,
    });
    return NextResponse.json({ error: 'Clave incorrecta.' }, { status: 401 });
  }

  failedAttempts.delete(requestKey);
  try {
    const session = createAdminSession();
    const response = NextResponse.json({ success: true });
    response.cookies.set(SESSION_COOKIE, session.value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: session.maxAge,
    });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    console.error('Could not create admin session:', error);
    return NextResponse.json(
      { error: 'No se pudo habilitar la sesión de Administración.' },
      { status: 503 },
    );
  }
}
