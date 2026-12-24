import { FieldValue } from 'firebase-admin/firestore';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { hasAdminSession } from '@/lib/admin-session';
import { getAdminFirestore } from '@/lib/firebase-admin';
import { decryptFeedback, encryptFeedback } from '@/lib/feedback-crypto';

export const runtime = 'nodejs';

const feedbackSchema = z.object({
  category: z.enum(['suggestion', 'help', 'problem']),
  message: z.string().trim().min(5).max(1500),
  contact: z.string().trim().max(120).optional().default(''),
  churchName: z.string().trim().max(120).optional().default(''),
});

export async function GET(request: Request) {
  if (!process.env.ADMIN_SESSION_SECRET) {
    return NextResponse.json(
      { error: 'El acceso de Administración aún no está configurado en el servidor.' },
      { status: 503 },
    );
  }

  if (!hasAdminSession(request)) {
    return NextResponse.json({ error: 'Ingresa con la clave de Administración.' }, { status: 401 });
  }

  try {
    const snapshot = await getAdminFirestore()
      .collection('appFeedback')
      .orderBy('createdAt', 'desc')
      .limit(100)
      .get();

    const feedback = snapshot.docs.map((document) => {
      const data = document.data();
      const details = decryptFeedback(data);
      return {
        id: document.id,
        ...details,
        createdAt: data.createdAt?.toDate?.().toISOString() ?? null,
      };
    });

    const response = NextResponse.json({ feedback });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    console.error('Could not load app feedback:', error);
    return NextResponse.json(
      { error: 'No se pudieron cargar los mensajes de ayuda.' },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (contentLength > 12_000) {
    return NextResponse.json({ error: 'El mensaje es demasiado largo.' }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 });
  }

  const result = feedbackSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: 'Revisa el tipo de solicitud y el mensaje antes de enviarlo.' },
      { status: 400 },
    );
  }

  try {
    const encryptedDetails = encryptFeedback(result.data);
    await getAdminFirestore().collection('appFeedback').add({
      ...encryptedDetails,
      status: 'pending',
      createdAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Could not save app feedback:', error);
    return NextResponse.json(
      { error: 'No se pudo guardar el mensaje. Inténtalo nuevamente.' },
      { status: 503 },
    );
  }
}
