"use client";

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Music, Book, BookOpen, Mic, Library, WifiOff, Sparkles, Loader2, ChevronRight, ShieldCheck, MapPin } from 'lucide-react';
import { SettingsDialog } from '@/components/settings-dialog';
import { InstallPWAButton } from '@/components/install-pwa-button';
import { AppearanceDialog } from '@/components/appearance-dialog';
import { GlobalSearch } from '@/components/global-search';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useHymns } from '@/context/hymns-context';
import { usePraises } from '@/context/praises-context';
import { useChoirs } from '@/context/choirs-context';
import { useYouthChoirs } from '@/context/youth-choirs-context';
import { useSpecialOccasions } from '@/context/special-occasions-context';
import { useAppearance } from '@/hooks/use-appearance';
import { useChurch } from '@/context/church-context';
import { useEffect, useState } from 'react';
import { AppSplash } from '@/components/app-splash';
import { HelpRequestDialog } from '@/components/help-request-dialog';

const navigationItems = [
  {
    title: "Himnos",
    href: "/hymns",
    icon: Book,
    color: "from-blue-500/20 to-blue-600/5",
    iconColor: "text-blue-600 dark:text-blue-400",
    delay: "100ms"
  },
  {
    title: "Alabanzas",
    href: "/praises",
    icon: Music,
    color: "from-indigo-500/20 to-indigo-600/5",
    iconColor: "text-indigo-600 dark:text-indigo-400",
    delay: "150ms"
  },
  {
    title: "Coros",
    href: "/choirs",
    icon: Mic,
    color: "from-rose-500/20 to-rose-600/5",
    iconColor: "text-rose-600 dark:text-rose-400",
    delay: "200ms"
  },
  {
    title: "Agrupaciones",
    href: "/youth-choirs",
    icon: Library,
    color: "from-amber-500/20 to-amber-600/5",
    iconColor: "text-amber-600 dark:text-amber-400",
    delay: "250ms"
  },
  {
    title: "Repertorios",
    href: "/repertoire",
    icon: BookOpen,
    color: "from-emerald-500/20 to-emerald-600/5",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    delay: "300ms"
  },
  {
    title: "Especiales",
    href: "/special-occasions",
    icon: Sparkles,
    color: "from-purple-500/20 to-purple-600/5",
    iconColor: "text-purple-600 dark:text-purple-400",
    delay: "350ms"
  }
];

export default function HomePage() {
  const { isLoaded: hymnsLoaded } = useHymns();
  const { isLoaded: praisesLoaded } = usePraises();
  const { isLoaded: choirsLoaded } = useChoirs();
  const { isLoaded: youthChoirsLoaded } = useYouthChoirs();
  const { isLoaded: specialOccasionsLoaded } = useSpecialOccasions();
  const { isLoaded: appearanceLoaded } = useAppearance();
  const { currentChurch, openChurchSelector } = useChurch();
  
  const [showSplash, setShowSplash] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  const isFullySynced = hymnsLoaded && praisesLoaded && choirsLoaded && youthChoirsLoaded && specialOccasionsLoaded && appearanceLoaded;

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
    <div className="relative min-h-screen w-full bg-transparent text-foreground overflow-x-hidden font-body flex flex-col animate-in fade-in duration-1000">

      <div className="relative z-10 flex flex-col flex-1">
        
        <div className="flex items-center justify-between px-4 pt-11 pb-1 sm:px-6 sm:pt-14 sm:pb-3">
          <div className="flex items-center gap-2">
            {isFullySynced ? (
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/60 dark:bg-white/5 backdrop-blur-md border border-green-500/20 shadow-sm transition-all duration-500 hover:scale-105">
                <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[8px] font-black uppercase tracking-widest text-green-600 dark:text-green-400">Offline</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/60 dark:bg-white/5 backdrop-blur-md border border-amber-500/20 shadow-sm">
                <WifiOff className="h-2 w-2 text-amber-500 animate-bounce" />
                <span className="text-[8px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">Sinc...</span>
              </div>
            )}
          </div>
          <AppearanceDialog />
        </div>

        <main className="container max-w-lg mx-auto flex-1 flex flex-col items-center px-4 py-2 space-y-4 sm:space-y-5">
          
          <header className="w-full text-center space-y-3 sm:space-y-4 animate-in fade-in slide-in-from-top-3 duration-700">
            <div className="relative inline-flex items-center justify-center group">
              <div className="absolute inset-0 bg-primary/20 blur-[30px] rounded-full scale-125 opacity-40" />
              <div className="relative p-1 bg-gradient-to-tr from-primary/80 to-primary/30 rounded-full shadow-lg animate-float">
                <div className="bg-white dark:bg-slate-900 rounded-full p-0.5 overflow-hidden flex items-center justify-center w-18 h-18 sm:w-22 sm:h-22">
                  <Image 
                    src={insigniaUrl} 
                    alt="Insignia EECH" 
                    width={88} 
                    height={88} 
                    className="rounded-full object-cover w-full h-full opacity-95"
                    priority
                  />
                </div>
              </div>
            </div>
            
            <div className="space-y-1.5">
              <div className="flex items-center justify-center gap-2 text-primary/40">
                <div className="h-px w-5 bg-current" />
                <span className="text-[9px] font-black tracking-[0.25em] uppercase">Oficial</span>
                <div className="h-px w-5 bg-current" />
              </div>
              <h1 className="text-4xl sm:text-5xl font-cursive text-slate-900 dark:text-white leading-tight drop-shadow-sm flex items-center justify-center gap-2">
                Himnario <span className="text-primary font-cursive text-3xl sm:text-4xl">EECH</span>
              </h1>
              <p className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 font-bold tracking-[0.3em] uppercase opacity-75">
                Ejército Evangélico de Chile
              </p>
              
              {currentChurch && (
                <button
                  type="button"
                  onClick={() => openChurchSelector()}
                  className="relative z-20 group flex justify-center items-center gap-1.5 mt-2 px-3.5 py-1.5 bg-primary/10 hover:bg-primary/20 dark:bg-primary/20 dark:hover:bg-primary/30 rounded-full w-max mx-auto border border-primary/25 shadow-sm transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer touch-manipulation"
                  title="Toca para cambiar de iglesia"
                >
                  <MapPin className="h-3.5 w-3.5 text-primary animate-pulse group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] sm:text-xs font-black tracking-wider uppercase text-primary">
                    {currentChurch.name}
                  </span>
                  <span className="text-[8px] font-bold text-primary/70 uppercase tracking-widest ml-1 bg-primary/15 px-1.5 py-0.5 rounded-full group-hover:bg-primary/25">
                    Cambiar
                  </span>
                </button>
              )}
            </div>
          </header>

          <div className="w-full flex flex-col items-center animate-in fade-in duration-500">
            <GlobalSearch />
          </div>

          <div className="w-full max-w-md">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
              {navigationItems.map((item) => (
                <div key={item.title} className="animate-in fade-in zoom-in-95 duration-500" style={{ animationDelay: item.delay }}>
                  <Link href={item.href} className="group block h-full">
                    <Card className="h-full bg-white/75 dark:bg-white/[0.04] backdrop-blur-xl hover:bg-white/95 dark:hover:bg-white/[0.08] transition-all duration-300 hover:-translate-y-1 active:scale-95 overflow-hidden relative group rounded-2xl border border-white/70 dark:border-white/10 shadow-sm hover:shadow-md">
                      <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-15 group-hover:opacity-40 transition-opacity duration-300`} />
                      <CardContent className="flex flex-col items-center justify-center p-3.5 sm:p-4 text-center h-full min-h-[96px] sm:min-h-[108px] relative z-10">
                        <div className={`p-2.5 sm:p-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-sm group-hover:shadow-md rounded-2xl group-hover:scale-110 transition-all duration-300 ring-1 ring-black/5 dark:ring-white/10 mb-2`}>
                          <item.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${item.iconColor}`} />
                        </div>
                        <h3 className="font-bold text-[11px] sm:text-xs uppercase tracking-wider font-body text-slate-800 dark:text-slate-100 group-hover:text-primary transition-colors leading-tight">
                          {item.title}
                        </h3>
                      </CardContent>
                    </Card>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-2 duration-500">
            <HelpRequestDialog />
          </div>
          
          <footer className="w-full text-center space-y-3 sm:space-y-4 animate-in fade-in duration-700 pt-1 pb-4">
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center justify-center gap-3">
                <InstallPWAButton />
                <SettingsDialog />
              </div>
              
              <div className="space-y-1">
                <p className="text-[10px] sm:text-xs font-headline italic font-bold text-primary/60">
                  "Alabaré a Jehová en mi vida"
                </p>
                <p className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.25em]">Iglesia Ejército Evangélico de Chile</p>
                <p className="text-[7px] font-black text-primary/30 uppercase tracking-[0.1em] border border-primary/5 rounded-full px-3 py-0.5 inline-block">
                  PF - TODOS LOS DERECHOS RESERVADOS 2026
                </p>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
