import { notFound } from 'next/navigation';
import { SplashPreview } from '@/components/splash-preview';

export default function PreviewInicioPage() {
  if (process.env.NODE_ENV !== 'development') {
    notFound();
  }

  return <SplashPreview />;
}
