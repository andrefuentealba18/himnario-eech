
"use client";

import { createContext, useContext, useCallback, ReactNode, useMemo, useEffect } from 'react';
import type { Praise } from '@/lib/praises';
import { initialPraises } from '@/lib/praises-initial';
import { useFirestore, useCollection, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { logGlobalActivity } from '@/lib/activity-logger';
import { useChurch } from '@/context/church-context';
import { collection, doc, writeBatch, setDoc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { notifyAdmin } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const slugify = (text: string): string =>
  text.toString().toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');

const removeUndefined = (obj: Record<string, any>): Record<string, any> => {
  const newObj: Record<string, any> = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== undefined) {
      newObj[key] = obj[key];
    }
  });
  return newObj;
};

interface PraisesContextType {
  praises: Praise[];
  pendingPraises: Praise[];
  addPraise: (newPraiseData: Omit<Praise, 'id'>) => Promise<{ success: boolean }>;
  addPraises: (newPraisesData: Omit<Praise, 'id'>[]) => void;
  deletePraise: (praiseId: string) => void;
  updatePraise: (praiseId: string, newPraiseData: Omit<Praise, 'id'>) => Promise<{ success: boolean; error?: string }>;
  approvePraise: (praiseId: string) => void;
  getPraiseById: (id: string) => Praise | undefined;
  restorePraises: (praisesToRestore: Omit<Praise, 'id'>[]) => void;
  isLoaded: boolean;
  isSyncing: boolean;
}

const PraisesContext = createContext<PraisesContextType | undefined>(undefined);

export function PraisesProvider({ children }: { children: ReactNode }) {
  const firestore = useFirestore();
  const { currentChurch } = useChurch();
  const { toast } = useToast();
  
  const praisesCollection = useMemoFirebase(() => 
    firestore ? firestore && currentChurch ? collection(firestore, 'churches', currentChurch.id, 'praises') : null : null
  , [firestore, currentChurch]);

  const { data: allData, isLoading } = useCollection<Praise>(praisesCollection);

  const isSyncing = isLoading;
  const isLoaded = (!isLoading || (allData && allData.length > 0) || initialPraises.length > 0);

  const praises = useMemo(() => {
    // Merge initial local data with Firestore data
    const fbPraisesMap = new Map(allData?.map(p => [p.id, p]) || []);
    
    // First, map all initial praises, overlaying any Firestore updates
    const mergedPraises = initialPraises.map(initial => {
      const id = slugify(initial.title);
      const fbData = fbPraisesMap.get(id);
      if (fbData) {
        return { ...initial, ...fbData };
      }
      return { ...initial, id, status: 'approved' as const };
    }) as Praise[];

    // Then, add any NEW praises from Firestore that are not in initialPraises
    const initialIds = new Set(mergedPraises.map(p => p.id));
    if (allData) {
      allData.forEach(fbPraise => {
        if (!initialIds.has(fbPraise.id) && (fbPraise.status === 'approved' || !fbPraise.status)) {
          mergedPraises.push(fbPraise);
        }
      });
    }

    return mergedPraises.sort((a, b) => a.title.localeCompare(b.title));
  }, [allData]);
  
  const pendingPraises = useMemo(() => {
    if (!allData) return [];
    return allData
      .filter(p => p.status === 'pending')
      .sort((a, b) => {
        const tA = a.createdAt?.toMillis?.() || a.createdAt?.seconds * 1000 || Date.now();
        const tB = b.createdAt?.toMillis?.() || b.createdAt?.seconds * 1000 || Date.now();
        return tB - tA;
      });
  }, [allData]);

  useEffect(() => {
    if (!!firestore && !isLoading && allData?.length === 0) {
      const migrationFlag = 'praises_migrated_v2';
      if (localStorage.getItem(migrationFlag)) return;

      console.log('Migrating initial praises...');
      const migrateInBatches = async () => {
        try {
          const chunkSize = 400;
          for (let i = 0; i < initialPraises.length; i += chunkSize) {
            const chunk = initialPraises.slice(i, i + chunkSize);
            const batch = writeBatch(firestore!);
            chunk.forEach((praise) => {
              const id = slugify(praise.title);
              const docRef = doc(firestore!, 'praises', id);
              batch.set(docRef, removeUndefined({ ...praise, status: 'approved', createdAt: serverTimestamp() }));
            });
            await batch.commit();
          }
          localStorage.setItem(migrationFlag, 'true');
        } catch (error) {
          console.error("Error migrating praises:", error);
        }
      };

      migrateInBatches();
    }
  }, [isLoading, allData, firestore]);
  
  const addPraise = useCallback(async (newPraiseData: Omit<Praise, 'id'>) => {
    if (!firestore || !currentChurch) return { success: false };
    
    const isLasTorres = currentChurch.id === 'eech-las-torres' || currentChurch.name.toLowerCase().includes('las torres');
    const status = isLasTorres ? ('pending' as const) : ('approved' as const);

    const id = `${slugify(newPraiseData.title)}-${Date.now().toString().slice(-4)}`;
    const docRef = doc(firestore, 'churches', currentChurch.id, 'praises', id);
    const dataToSave = { 
        ...newPraiseData,
        status,
        createdAt: serverTimestamp() 
    };

    setDoc(docRef, removeUndefined(dataToSave))
      .then(() => {
        if (isLasTorres) {
          notifyAdmin('Alabanza', newPraiseData.title);
        }
        logGlobalActivity(firestore, { action: 'CREATE', type: 'Alabanza', title: newPraiseData.title, churchId: currentChurch.id, churchName: currentChurch.name, userName: 'Usuario' });
      })
      .catch((error) => {
        console.error("Error adding praise:", error);
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'create',
          requestResourceData: dataToSave
        }));
      });

    toast({ 
      title: isLasTorres ? 'Enviada a Revisión' : 'Alabanza agregada', 
      description: isLasTorres 
        ? `"${newPraiseData.title}" ha sido enviada para revisión.`
        : `"${newPraiseData.title}" agregada a ${currentChurch.name}.` 
    });
    return { success: true };
  }, [firestore, currentChurch, toast]);

  const addPraises = useCallback((newPraisesData: Omit<Praise, 'id'>[]) => {
    if (!firestore || !currentChurch) return;
    
    const isLasTorres = currentChurch.id === 'eech-las-torres' || currentChurch.name.toLowerCase().includes('las torres');
    const status = isLasTorres ? ('pending' as const) : ('approved' as const);

    const batch = writeBatch(firestore);
    let addedCount = 0;

    for (const praiseData of newPraisesData) {
      const id = `${slugify(praiseData.title)}-${Date.now().toString().slice(-4)}-${addedCount}`;
      const docRef = doc(firestore, 'churches', currentChurch.id, 'praises', id);
      const dataToSave = { 
          ...praiseData,
          status,
          createdAt: serverTimestamp() 
      };
      batch.set(docRef, removeUndefined(dataToSave));
      addedCount++;
    }
    
    if (addedCount > 0) {
      batch.commit()
        .then(() => {
          if (isLasTorres) {
            notifyAdmin('Alabanzas (Lote)', `${addedCount} alabanzas enviadas`);
          }
          logGlobalActivity(firestore, { action: 'CREATE', type: 'Alabanzas (Lote)', title: `${addedCount} alabanzas agregadas`, churchId: currentChurch.id, churchName: currentChurch.name, userName: 'Usuario' });
        })
        .catch((error) => {
          console.error("Error bulk adding praises:", error);
        });
      toast({ 
        title: isLasTorres ? 'Lote Enviado' : 'Alabanzas agregadas', 
        description: isLasTorres 
          ? `Se enviaron ${addedCount} alabanzas a revisión.`
          : `Se agregaron ${addedCount} alabanzas a ${currentChurch.name}.` 
      });
    }
  }, [firestore, currentChurch, toast]);

  const approvePraise = useCallback((praiseId: string) => {
    if (!firestore || !currentChurch) return;
    const docRef = doc(firestore, 'churches', currentChurch.id, 'praises', praiseId);
    updateDoc(docRef, { status: 'approved' })
      .catch((error) => {
        console.error("Error approving praise:", error);
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: docRef.path, operation: 'update' }));
      });
    toast({ title: 'Alabanza Aprobada' });
  }, [firestore, toast]);

  const deletePraise = useCallback((praiseId: string) => {
    if (!firestore || !currentChurch) return;
    const docRef = doc(firestore, 'churches', currentChurch.id, 'praises', praiseId);
    deleteDoc(docRef)
      .catch((error) => {
        console.error("Error deleting praise:", error);
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: docRef.path, operation: 'delete' }));
      });
    toast({ title: 'Alabanza eliminada' });
  }, [firestore, toast]);
  
  const updatePraise = useCallback(async (praiseId: string, newPraiseData: Omit<Praise, 'id'>): Promise<{ success: boolean; error?: string }> => {
    if (!firestore) return { success: false, error: 'firestore_unavailable' };
    if (!currentChurch) return { success: false, error: 'no_church_selected' };
    
    const docRef = doc(firestore, 'churches', currentChurch.id, 'praises', praiseId);
    setDoc(docRef, removeUndefined(newPraiseData), { merge: true })
      .catch((error) => {
        console.error("Error updating praise:", error);
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: newPraiseData
        }));
      });
    return { success: true };
  }, [firestore, currentChurch]);

  const getPraiseById = useCallback((id: string): Praise | undefined => {
    return praises.find(p => p.id === id);
  }, [praises]);

  const restorePraises = useCallback((praisesToRestore: Omit<Praise, 'id'>[]) => {
    if (!firestore || !currentChurch) return;
    const batch = writeBatch(firestore);

    allData?.forEach(praise => {
      const docRef = doc(firestore, 'churches', currentChurch.id, 'praises', praise.id);
      batch.delete(docRef);
    });
    
    praisesToRestore.forEach(praiseData => {
      const id = slugify(praiseData.title);
      const docRef = doc(firestore, 'churches', currentChurch.id, 'praises', id);
      const dataWithStatus = { ...praiseData, status: 'approved' as const };
      batch.set(docRef, removeUndefined(dataWithStatus));
    });

    batch.commit().catch(error => console.error("Error restoring praises:", error));
  }, [firestore, allData]);

  const value = { praises, pendingPraises, addPraise, addPraises, deletePraise, updatePraise, approvePraise, getPraiseById, restorePraises, isLoaded, isSyncing };

  return <PraisesContext.Provider value={value}>{children}</PraisesContext.Provider>;
}

export function usePraises() {
  const context = useContext(PraisesContext);
  if (context === undefined) {
    throw new Error('usePraises must be used within a PraisesProvider');
  }
  return context;
}
