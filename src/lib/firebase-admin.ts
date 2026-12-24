import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

interface ServiceAccountCredentials {
  project_id?: unknown;
  client_email?: unknown;
  private_key?: unknown;
}

export function getAdminFirestore() {
  const existingApp = getApps().find((app) => app.name === 'himnario-feedback-admin');
  if (existingApp) {
    return getFirestore(existingApp);
  }

  const serializedCredentials = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!serializedCredentials) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT is not configured.');
  }

  let credentials: ServiceAccountCredentials;
  try {
    credentials = JSON.parse(serializedCredentials) as ServiceAccountCredentials;
  } catch {
    throw new Error('FIREBASE_SERVICE_ACCOUNT must contain valid service-account JSON.');
  }

  if (
    typeof credentials.project_id !== 'string' ||
    typeof credentials.client_email !== 'string' ||
    typeof credentials.private_key !== 'string'
  ) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT is missing required credentials.');
  }

  const app = initializeApp(
    {
      credential: cert({
        projectId: credentials.project_id,
        clientEmail: credentials.client_email,
        privateKey: credentials.private_key.replace(/\\n/g, '\n'),
      }),
    },
    'himnario-feedback-admin',
  );

  return getFirestore(app);
}
