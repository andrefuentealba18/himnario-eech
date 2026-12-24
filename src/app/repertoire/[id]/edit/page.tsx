"use client";

import { useRepertoires } from '@/context/repertoires-context';
import { RepertoireBuilderClient } from '@/components/repertoire-builder-client';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import type { Repertoire } from '@/lib/repertoires';

export const dynamic = 'force-dynamic';

function EditRepertoireContent() {
  const params = useParams();
  const id = params?.id as string;
  const { getRepertoireById, fetchRepertoireDirectly, isLoaded } = useRepertoires();
  const [directRepertoire, setDirectRepertoire] = useState<Repertoire | null>(null);

  const localRepertoire = getRepertoireById(id);
  const repertoire = localRepertoire || directRepertoire;

  useEffect(() => {
    if (!localRepertoire && id) {
      fetchRepertoireDirectly(id).then((r) => {
        if (r) setDirectRepertoire(r);
      });
    }
  }, [localRepertoire, id, fetchRepertoireDirectly]);

  if (!isLoaded && !repertoire) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-slate-400 animate-pulse font-medium">Cargando repertorio...</p>
      </main>
    );
  }

  if (!repertoire) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-6 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Repertorio no encontrado</h2>
        <Button asChild className="rounded-full">
          <Link href="/repertoire">Volver a Repertorios</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="flex flex-col items-center bg-transparent min-h-screen pb-16">
      <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl px-4 pt-16 pb-4 sm:pt-6 sm:pb-4 border-b border-slate-200/60 dark:border-white/10 shadow-sm transition-all duration-300">
        <div className="w-full max-w-4xl mx-auto flex items-center justify-between gap-2">
          <Button variant="ghost" size="icon" className="text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full h-10 w-10 shrink-0" asChild>
            <Link href={`/repertoire/${id}`}>
              <ChevronLeft className="h-6 w-6" />
              <span className="sr-only">Volver</span>
            </Link>
          </Button>
          <h1 className="text-xl font-bold font-headline text-foreground text-center flex-1 truncate px-2">
            Editar Repertorio
          </h1>
          <div className="w-10"></div>
        </div>
      </header>

      <div className="w-full max-w-4xl mx-auto px-4 pt-4">
        <RepertoireBuilderClient initialData={repertoire} repertoireId={id} />
      </div>
    </main>
  );
}

export default function EditRepertoirePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><p className="text-slate-400">Cargando...</p></div>}>
      <EditRepertoireContent />
    </Suspense>
  );
}
