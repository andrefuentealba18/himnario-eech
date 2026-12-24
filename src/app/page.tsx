"use client";

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Music, Music2, Book, BookOpen, Mic, Library, Sparkles, MapPin } from 'lucide-react';
import { SettingsDialog } from '@/components/settings-dialog';
import { InstallPWAButton } from '@/components/install-pwa-button';
import { AppearanceDialog } from '@/components/appearance-dialog';
import { GlobalSearch } from '@/components/global-search';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useChurch } from '@/context/church-context';
import { useEffect, useState } from 'react';
import { AppSplash } from '@/components/app-splash';
import { HelpRequestDialog } from '@/components/help-request-dialog';

const navigationItems = [
  {
    title: "Himnos",
    href: "/hymns",
    icon: Book,
    color: "border-[#83bce0] bg-gradient-to-br from-[#d8efff] via-[#bfe3fb] to-[#91c9ed] dark:border-sky-300/35 dark:from-[#20384d] dark:via-[#192b3c] dark:to-[#121d2b]",
    iconColor: "text-white",
    iconBadge: "home-icon-badge-blue",
    delay: "100ms"
  },
  {
    title: "Alabanzas",
    href: "/praises",
    icon: Music,
    color: "border-[#b68bd0] bg-gradient-to-br from-[#f3e4fc] via-[#e2c9f3] to-[#c89de4] dark:border-purple-300/35 dark:from-[#382945] dark:via-[#261f34] dark:to-[#171827]",
    iconColor: "text-white",
    iconBadge: "home-icon-badge-purple",
    delay: "150ms"
  },
  {
    title: "Coros",
    href: "/choirs",
    icon: Mic,
    color: "border-[#db828c] bg-gradient-to-br from-[#ffcbd0] via-[#f7a2ad] to-[#e87989] dark:border-rose-300/35 dark:from-[#452832] dark:via-[#2c202c] dark:to-[#1b1823]",
    iconColor: "text-white",
    iconBadge: "home-icon-badge-rose",
    delay: "200ms"
  },
  {
    title: "Agrupaciones",
    href: "/youth-choirs",
    icon: Library,
    color: "border-[#d9825d] bg-gradient-to-br from-[#ffe1cf] via-[#ffc0a0] to-[#f49a70] dark:border-orange-300/35 dark:from-[#422d26] dark:via-[#2d2222] dark:to-[#1c1b20]",
    iconColor: "text-white",
    iconBadge: "home-icon-badge-orange",
    delay: "250ms"
  },
  {
    title: "Repertorios",
    href: "/repertoire",
    icon: BookOpen,
    color: "border-[#52bda7] bg-gradient-to-br from-[#c9f5e9] via-[#9de5d2] to-[#65cfb7] dark:border-teal-300/35 dark:from-[#1e403e] dark:via-[#192d2e] dark:to-[#121d28]",
    iconColor: "text-white",
    iconBadge: "home-icon-badge-teal",
    delay: "300ms"
  },
  {
    title: "Especiales",
    href: "/special-occasions",
    icon: Sparkles,
    color: "border-[#6741ac] bg-gradient-to-br from-[#a674ed] via-[#8958d7] to-[#6737b5] dark:border-violet-300/40 dark:from-[#3a3157] dark:via-[#29243e] dark:to-[#191b2c]",
    iconColor: "text-[#fff4c2] dark:text-[#fff4c2]",
    iconBadge: "home-icon-badge-violet",
    delay: "350ms"
  }
];

const fallingNotes = [
  { left: '7%', delay: '-3s', duration: '18s', size: 'h-5 w-5', tone: 'home-note-blue' },
  { left: '19%', delay: '-12s', duration: '22s', size: 'h-7 w-7', tone: 'home-note-gold' },
  { left: '34%', delay: '-7s', duration: '19s', size: 'h-6 w-6', tone: 'home-note-purple' },
  { left: '43%', delay: '-14s', duration: '21s', size: 'h-5 w-5', tone: 'home-note-gold' },
  { left: '51%', delay: '-16s', duration: '24s', size: 'h-5 w-5', tone: 'home-note-blue' },
  { left: '67%', delay: '-9s', duration: '20s', size: 'h-7 w-7', tone: 'home-note-gold' },
  { left: '76%', delay: '-4s', duration: '25s', size: 'h-6 w-6', tone: 'home-note-blue' },
  { left: '82%', delay: '-19s', duration: '23s', size: 'h-5 w-5', tone: 'home-note-purple' },
  { left: '94%', delay: '-5s', duration: '17s', size: 'h-6 w-6', tone: 'home-note-blue' },
];

export default function HomePage() {
  const { currentChurch, openChurchSelector } = useChurch();
  
  const [showSplash, setShowSplash] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  const insigniaUrl = (PlaceHolderImages || []).find(img => img.id === 'eech-insignia')?.imageUrl || 'https://i.postimg.cc/bNZNNhmG/606348111-1237680331839203-2151282478766843505-n.jpg';

  if (showSplash) {
    return (
      <div className="fixed inset-0 z-[200]">
        <AppSplash onFinish={() => setShowSplash(false)} />
      </div>
    );
  }

  if (!isReady) return null;

  return (
    <div className="home-screen relative w-full overflow-x-hidden bg-[#fffefb] font-body text-[#1b2638] animate-in fade-in duration-1000 dark:bg-[#0b1020] dark:text-slate-100">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-white via-[#f8fbff] to-[#edf5fd] dark:from-[#0b1020] dark:via-[#121a2a] dark:to-[#1a1e32]" />
        <div className="absolute -left-[28%] -top-[28%] h-[75vw] w-[75vw] rounded-full bg-[#3972b8]/[0.11] blur-[100px] animate-aura-slow dark:bg-[#3972b8]/[0.16]" />
        <div className="absolute -bottom-[36%] -right-[24%] h-[78vw] w-[78vw] rounded-full bg-[#9c7bd8]/[0.13] blur-[110px] animate-aura-slow dark:bg-[#9c7bd8]/[0.16]" style={{ animationDelay: '4s' }} />
        <div className="absolute -right-[35%] top-[24%] h-[60vw] w-[60vw] rounded-full bg-[#64a7d8]/[0.08] blur-[100px] animate-aura-slow dark:bg-[#64a7d8]/[0.12]" style={{ animationDelay: '8s' }} />
        <div className="absolute inset-0 opacity-30 dark:opacity-10 [background-image:radial-gradient(circle_at_2px_2px,rgba(184,154,98,0.2)_1px,transparent_1px)] [background-size:72px_72px]" />
        <div className="home-note-layer">
          {fallingNotes.map((note) => (
            <Music2
              key={note.left}
              aria-hidden="true"
              className={`home-note ${note.size} ${note.tone}`}
              style={{ left: note.left, animationDelay: note.delay, animationDuration: note.duration }}
            />
          ))}
        </div>
      </div>

      <div className="home-screen relative z-10 flex flex-col">
        <div className="absolute right-3 top-[max(4.5rem,env(safe-area-inset-top))] z-30 sm:right-5 sm:top-5">
          <AppearanceDialog compact />
        </div>

        <main className="home-screen home-layout container mx-auto flex max-w-2xl flex-1 flex-col items-center justify-start gap-2 px-4 pb-[max(0.75rem,calc(env(safe-area-inset-bottom)-1rem))] pt-[max(env(safe-area-inset-top),clamp(4.25rem,12svh,6.5rem))] sm:gap-4 sm:pb-4 sm:pt-3">
          
          <header className="w-full space-y-3 text-center animate-in fade-in slide-in-from-top-3 duration-700">
            <div className="relative inline-flex items-center justify-center group">
              <div className="absolute inset-0 scale-125 rounded-full bg-[#4c97ce]/20 opacity-50 blur-[30px] dark:bg-[#4c97ce]/20" />
              <div className="relative rounded-full bg-gradient-to-tr from-[#2e6fa8] via-[#e8f4ff] to-[#397fba] p-1 shadow-[0_10px_35px_rgba(31,45,68,0.16)] animate-float">
                <div className="home-emblem flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 dark:bg-slate-900 sm:h-40 sm:w-40">
                  <Image 
                    src={insigniaUrl} 
                    alt="Insignia EECH" 
                    width={144}
                    height={144}
                    className="rounded-full object-cover w-full h-full opacity-95"
                    priority
                  />
                </div>
              </div>
            </div>
            
            <div className="space-y-1.5">
              <div className="flex items-center justify-center gap-2 text-[#55728f]">
                <div className="h-px w-5 bg-current" />
                <span className="text-[9px] font-black tracking-[0.25em] uppercase">Oficial</span>
                <div className="h-px w-5 bg-current" />
              </div>
              <h1 className="flex items-center justify-center gap-1.5 text-[2rem] leading-none font-cursive text-slate-900 drop-shadow-sm dark:text-white sm:gap-2 sm:text-5xl">
                Himnario <span className="font-cursive text-[1.8rem] text-[#55728f] dark:text-[#a9c5e3] sm:text-4xl">EECH</span>
              </h1>
              <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#6f8eaf] dark:text-[#a9c5e3] sm:text-[10px]">
                Ejército Evangélico de Chile
              </p>
              
              {currentChurch && (
                <button
                  type="button"
                  onClick={() => openChurchSelector()}
                  className="relative z-20 group mx-auto mt-2 flex w-max cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full border border-[#b7d0e4]/90 bg-white/80 px-3.5 py-1.5 shadow-[0_4px_14px_rgba(31,45,68,0.08)] transition-all duration-300 hover:scale-105 hover:border-[#6fa4ce] hover:bg-[#f5fbff] active:scale-95 dark:border-sky-800/80 dark:bg-slate-900/75 dark:hover:bg-slate-800"
                  title="Toca para cambiar de iglesia"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#55728f] transition-transform group-hover:scale-110" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#55728f] dark:text-[#a9c5e3] sm:text-xs">
                    {currentChurch.name}
                  </span>
                  <span className="ml-1 rounded-full bg-[#e6f1fa] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-widest text-[#456f94] transition-colors group-hover:bg-[#d4e8f7] dark:bg-sky-950/70 dark:text-sky-200">
                    Cambiar
                  </span>
                </button>
              )}
            </div>
          </header>

          <div className="w-full flex flex-col items-center animate-in fade-in duration-500">
            <GlobalSearch />
          </div>

          <div className="home-navigation mt-2 w-full max-w-[320px] sm:mt-0 sm:max-w-[560px]">
            <div className="home-navigation-grid grid grid-cols-2 gap-3 sm:grid-cols-3">
              {navigationItems.map((item) => (
                <div key={item.title} className="aspect-[1.4/1] w-full animate-in fade-in zoom-in-95 duration-500 sm:aspect-auto" style={{ animationDelay: item.delay }}>
                  <Link href={item.href} className="group block h-full rounded-[1.35rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                    <Card className={`relative h-full min-h-0 overflow-hidden rounded-[1.2rem] border shadow-[0_8px_22px_-9px_rgba(31,45,68,0.22)] transition-all duration-300 hover:-translate-y-1 hover:border-[#4f8fc1]/70 hover:shadow-[0_14px_28px_-10px_rgba(31,45,68,0.28)] active:scale-[0.97] sm:min-h-[140px] sm:rounded-[1.35rem] ${item.color}`}>
                      <div className={`pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b to-transparent ${item.title === "Especiales" ? "from-white/10" : "from-white/45"}`} />
                      <CardContent className="relative z-10 flex h-full min-h-0 flex-col items-center justify-center gap-2 p-2 text-center sm:min-h-[140px] sm:gap-3 sm:p-3">
                        <span className={`home-nav-icon-badge ${item.iconBadge} ${item.title === "Especiales" ? "home-nav-icon-special" : ""}`}>
                          <item.icon className={`home-nav-icon h-7 w-7 transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8 ${item.iconColor}`} strokeWidth={1.8} />
                        </span>
                        <h3 className={`font-body text-[10px] font-bold uppercase leading-tight tracking-wide transition-colors sm:text-[13px] ${item.title === "Especiales" ? "text-white" : "text-slate-800 dark:text-slate-100"}`}>
                          {item.title}
                        </h3>
                      </CardContent>
                    </Card>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <footer className="mt-auto w-full pt-2 animate-in fade-in duration-700">
            <div className="flex w-full flex-nowrap items-center justify-center gap-1.5">
              <div className="shrink-0 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <HelpRequestDialog />
              </div>
              <InstallPWAButton />
              <SettingsDialog />
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
