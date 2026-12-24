"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Book, BookOpen, Music, Mic, ChevronLeft, ChevronRight } from 'lucide-react';

interface NavIconsDrawerProps {}

export function PraiseLibraryDrawer({}: NavIconsDrawerProps) {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY.current && currentScrollY > 50) {
        setVisible(false); // hiding when scrolling down
      } else {
        setVisible(true); // showing when scrolling up
      }
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const items = [
    { href: '/hymns', icon: Book, title: 'Himnos' },
    { href: '/praises', icon: Music, title: 'Alabanzas' },
    { href: '/choirs', icon: Mic, title: 'Coros' },
    { href: '/repertoire', icon: BookOpen, title: 'Repertorio' },
  ];

  return (
    <div className="pointer-events-none">
      {/* Píldora de iconos centrada abajo */}
      <div
        className={`
          fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-0.5 bg-background/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 rounded-full shadow-[0_20px_50px_-12px_rgba(0,0,0,0.25)] p-1 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-auto
          ${open ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-[120px] scale-95 pointer-events-none'}
          ${visible ? 'translate-y-0' : 'translate-y-[120px]'}
        `}
      >
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              title={it.title}
              className="flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-full text-slate-500 dark:text-slate-400 hover:text-primary hover:bg-primary/10 transition-colors"
            >
              <Icon className="h-4 w-4" />
              <span className="text-[8px] font-bold uppercase tracking-wider">{it.title}</span>
            </Link>
          );
        })}
      </div>

      {/* Ícono de libro en la esquina derecha */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={`fixed bottom-6 right-6 z-[60] w-12 h-10 rounded-full bg-white dark:bg-slate-900 border border-white/50 dark:border-white/10 shadow-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-primary transition-all active:scale-95 backdrop-blur-md pointer-events-auto ${visible ? 'translate-y-0' : 'translate-y-[120px]'}`}
        title="Navegación"
      >
        {open ? <ChevronRight className="h-5 w-5" /> : <Book className="h-6 w-6" />}
      </button>
    </div>
  );
}
