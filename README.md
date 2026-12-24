# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Solicitudes de ayuda

La bandeja de “Ayuda y sugerencias” usa una API del servidor y la colección `appFeedback`. Los mensajes se cifran antes de guardarse. Antes de activarla en producción:

1. Configura en Vercel `ADMIN_PIN` con una clave nueva y privada, `ADMIN_SESSION_SECRET` con un valor aleatorio largo y `FIREBASE_SERVICE_ACCOUNT` con el JSON de una cuenta de servicio que pueda acceder a Firestore. No publiques estos valores ni los agregues al repositorio.
2. Despliega primero las reglas de Firestore: `firebase deploy --only firestore:rules`. Las reglas bloquean el acceso directo a `appFeedback`; el servidor guarda y lee las solicitudes.
3. Despliega la aplicación después de configurar las variables. Para desarrollo local, usa las mismas variables en `.env.local`, que está ignorado por Git.

La sesión administrativa se valida en el servidor y expira después de ocho horas. Las reglas de esta colección no cambian los permisos del resto de los datos existentes.

## Versículos en la animación de bienvenida

La animación muestra al azar uno de los versículos Reina-Valera 1909 incluidos en `src/lib/splash-verses.ts` y evita repetir el último que se mostró. Esta edición de dominio público no requiere una conexión externa ni una clave API. El texto se consultó en [Wikisource: Reina-Valera 1909](https://es.wikisource.org/wiki/Biblia_Reina-Valera_1909).
