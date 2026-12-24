export async function verifyAdminPin(pin: string): Promise<boolean> {
  const response = await fetch('/api/admin/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin }),
  });

  if (response.status === 401) {
    return false;
  }

  if (!response.ok) {
    throw new Error('No se pudo validar el acceso de Administración.');
  }

  return true;
}
