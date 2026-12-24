"use client";

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Music2, Sparkles } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import styles from './app-splash.module.css';

const verses = [
  {
    text: 'Alabaré a Jehová en mi vida; cantaré a mi Dios mientras exista.',
    reference: 'Salmos 104:33',
  },
  {
    text: 'Cantadle un cántico nuevo; cantad a Jehová, toda la tierra.',
    reference: 'Salmos 96:1',
  },
  {
    text: 'Alegrémonos y regocijémonos en él; démosle alabanza.',
    reference: 'Salmos 118:24',
  },
  {
    text: 'Todo lo que tenga aliento, alabad a Jehová.',
    reference: 'Salmos 150:6',
  },
];

const lastVerseKey = 'himnario-last-splash-verse';

const insigniaUrl = PlaceHolderImages.find((image) => image.id === 'eech-insignia')?.imageUrl
  ?? 'https://i.postimg.cc/bNZNNhmG/606348111-1237680331839203-2151282478766843505-n.jpg';

export function AppSplash({ onFinish }: { onFinish: () => void }) {
  const [stage, setStage] = useState<'brand' | 'verse' | 'done'>('brand');
  const [verseIndex, setVerseIndex] = useState(0);

  useEffect(() => {
    const savedIndex = window.localStorage.getItem(lastVerseKey);
    const previousIndex = savedIndex === null ? null : Number(savedIndex);
    const hasPreviousIndex = previousIndex !== null
      && Number.isInteger(previousIndex)
      && previousIndex >= 0
      && previousIndex < verses.length;
    const availableIndexes = verses
      .map((_, index) => index)
      .filter((index) => !hasPreviousIndex || index !== previousIndex);
    const nextIndex = availableIndexes[Math.floor(Math.random() * availableIndexes.length)] ?? 0;

    window.localStorage.setItem(lastVerseKey, String(nextIndex));
    setVerseIndex(nextIndex);
  }, []);

  useEffect(() => {
    const verseStartTimer = setTimeout(() => setStage('verse'), 1600);
    const finishTimer = setTimeout(() => setStage('done'), 6000);

    return () => {
      clearTimeout(verseStartTimer);
      clearTimeout(finishTimer);
    };
  }, []);

  useEffect(() => {
    if (stage !== 'done') return;

    const timer = setTimeout(onFinish, 650);
    return () => clearTimeout(timer);
  }, [stage, onFinish]);

  const verse = verses[verseIndex];

  return (
    <div className={styles.scene} aria-label="Animación de bienvenida">
      <div className={styles.backdrop} aria-hidden="true">
        <div className={styles.ambientBlue} />
        <div className={styles.ambientGold} />
        <div className={styles.starfield} />
        <div className={styles.grid} />
      </div>

      <div className={`${styles.floatingNote} ${styles.noteOne}`} aria-hidden="true">
        <Music2 />
      </div>
      <div className={`${styles.floatingNote} ${styles.noteTwo}`} aria-hidden="true">
        <Music2 />
      </div>
      <div className={`${styles.floatingNote} ${styles.noteThree}`} aria-hidden="true">
        <Sparkles />
      </div>

      <header className={styles.identity}>
        <p className={styles.eyebrow}>
          <span />
          Ejército Evangélico de Chile
          <span />
        </p>
        <h1 className={styles.title}>
          Himnario <span>EECH</span>
        </h1>

        <div className={styles.emblem} aria-hidden="true">
          <div className={`${styles.orbit} ${styles.orbitNear}`} />
          <div className={`${styles.orbit} ${styles.orbitFar}`} />
          <div className={styles.orbitSparkle}><Sparkles /></div>
          <div className={styles.logoFrame}>
            <Image
              src={insigniaUrl}
              alt=""
              width={132}
              height={132}
              priority
              className={styles.logo}
            />
            <div className={styles.logoShine} />
          </div>
        </div>
      </header>

      <main className={styles.content}>
        {stage === 'brand' && (
          <section key="brand" className={styles.brandStage}>
            <p className={styles.subtitle}>TU HIMNARIO DIGITAL</p>

            <div className={styles.loading}>
              <p className={styles.loadingLabel}>Preparando himnario</p>
              <span
                className={styles.loadingSpinner}
                role="status"
                aria-label="Preparando himnario"
              >
                {Array.from({ length: 8 }, (_, index) => (
                  <span
                    key={index}
                    className={styles.loadingDot}
                    style={{ transform: `rotate(${index * 45}deg) translateY(-16px)` }}
                    aria-hidden="true"
                  >
                    <span className={styles.loadingBall} />
                  </span>
                ))}
              </span>
              <div className={styles.loadingCaption}>
                <Music2 />
                Himnos · Alabanzas · Coros
              </div>
            </div>
          </section>
        )}

        {stage === 'verse' && (
          <section key={`verse-${verseIndex}`} className={styles.verseStage}>
            <div className={styles.verseCard}>
              <p className={styles.verseText}>“{verse.text}”</p>
              <p className={styles.verseReference}>{verse.reference}</p>
            </div>
          </section>
        )}
      </main>

      <footer className={styles.footer}>
        <span />
        <p>Departamento Musical Coro y Juventud</p>
        <span />
      </footer>
    </div>
  );
}
