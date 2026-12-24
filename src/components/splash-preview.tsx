"use client";

import { useState } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import { AppSplash } from '@/components/app-splash';
import styles from './splash-preview.module.css';

export function SplashPreview() {
  const [isFinished, setIsFinished] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  const replay = () => {
    setIsFinished(false);
    setAnimationKey((key) => key + 1);
  };

  return (
    <main className={styles.preview}>
      <div className={styles.previewBadge}>
        Vista de prueba · No cambia el inicio real
      </div>

      {!isFinished ? (
        <AppSplash
          key={animationKey}
          onFinish={() => setIsFinished(true)}
        />
      ) : (
        <section className={styles.finished}>
          <div className={styles.finishCard}>
            <p className={styles.eyebrow}>Vista previa</p>
            <h1>Animación finalizada</h1>
            <p className={styles.description}>
              La selección de iglesia y el inicio de la aplicación se mantienen sin cambios.
            </p>
            <button type="button" className={styles.primaryButton} onClick={replay}>
              <RefreshCw aria-hidden="true" />
              Repetir animación
            </button>
            <Link href="/" className={styles.secondaryButton}>
              Volver a la aplicación
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
