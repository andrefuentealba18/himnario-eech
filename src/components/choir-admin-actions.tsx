"use client";

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Choir } from '@/lib/choirs';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { verifyAdminPin } from '@/lib/admin-auth';
import { Settings, Edit, Trash2, ShieldCheck } from 'lucide-react';
import { useChurch } from '@/context/church-context';
import { EditChoirDialog } from './edit-choir-dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ChoirAdminActionsProps {
  choir: Choir;
  onDelete: () => Promise<void>;
  onUpdate: (data: Omit<Choir, 'id'>) => Promise<{ success: boolean; error?: string }>;
}

const passwordSchema = z.object({
  password: z.string().min(1, 'La contraseña es requerida.'),
});

export function ChoirAdminActions({ choir, onDelete, onUpdate }: ChoirAdminActionsProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { currentChurch } = useChurch();
  const isLasTorres = !currentChurch || currentChurch.id === 'eech-las-torres' || currentChurch.name.toLowerCase().includes('las torres');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: '' },
  });

  async function onPasswordSubmit(values: z.infer<typeof passwordSchema>) {
    try {
      const isAuthorized = await verifyAdminPin(values.password);
      if (!isAuthorized) {
        toast({
          variant: 'destructive',
          title: 'Clave Incorrecta',
          description: 'Inténtalo de nuevo.',
        });
        return;
      }

      toast({ 
        title: '🔓 Desbloqueado',
        className: 'fixed right-4 top-4 bg-emerald-500 text-white rounded-full flex items-center justify-center px-4 py-2 text-xs font-black border-none shadow-2xl z-[100] !m-0'
      });
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Could not authenticate admin:', error);
      toast({
        variant: 'destructive',
        title: 'No se pudo validar la clave',
        description: 'La seguridad de Administración aún no está configurada.',
      });
    } finally {
      form.reset();
    }
  }

  const handleOpenChange = (open: boolean) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setDialogOpen(open);
    if (open) {
      if (!isLasTorres) {
        setIsAuthenticated(true);
      }
    } else {
      closeTimeoutRef.current = setTimeout(() => {
        setIsAuthenticated(false);
        form.reset();
        closeTimeoutRef.current = null;
      }, 200);
    }
  };

  const handleOpenEdit = () => {
    handleOpenChange(false);
    setEditOpen(true);
  };

  const handleOpenDelete = () => {
    handleOpenChange(false);
    setDeleteOpen(true);
  };

  const handleUpdate = async (data: Omit<Choir, 'id'>) => {
    return await onUpdate(data);
  };

  return (
    <>
      <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="rounded-full h-12 w-12 bg-white/50 dark:bg-white/5 border-none shadow-inner active:scale-90 transition-all touch-manipulation cursor-pointer"
          >
            <Settings className="h-5 w-5" />
            <span className="sr-only">Configuración</span>
          </Button>
        </DialogTrigger>
        <DialogContent
          className={isAuthenticated ? "w-[95vw] sm:max-w-lg rounded-[2.5rem]" : "w-[95vw] max-w-[320px] rounded-[2.5rem] p-0 border-none shadow-2xl bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl overflow-hidden"}
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          {!isAuthenticated ? (
          <div className="p-6 text-center">
            <DialogHeader className="text-center space-y-3 mb-4">
              <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6 text-slate-600 dark:text-slate-300" />
              </div>
              <DialogTitle className="text-lg font-semibold text-slate-900 dark:text-white">Acceso de Administrador</DialogTitle>
              <DialogDescription className="text-sm text-slate-500 dark:text-slate-400">
                Ingresa la contraseña para continuar
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onPasswordSubmit)} className="space-y-4 text-center">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">Contraseña</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Contraseña"
                          {...field}
                          className="h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-center tracking-widest"
                          autoFocus
                        />
                      </FormControl>
                      <FormMessage className="text-center text-xs" />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full h-11 rounded-lg font-medium">
                  Ingresar
                </Button>
              </form>
            </Form>
          </div>
        ) : (
            <div className="p-6 text-center">
              <DialogHeader>
                <DialogTitle className="font-headline text-2xl font-bold">Administrar Coro</DialogTitle>
                <DialogDescription className="text-sm">¿Qué deseas hacer con "{choir.title}"?</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleOpenEdit}
                  className="w-full h-12 rounded-xl font-bold border-2 touch-manipulation cursor-pointer"
                >
                  <Edit className="mr-2 h-4 w-4" /> Editar
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleOpenDelete}
                  className="w-full h-12 rounded-xl font-bold shadow-lg shadow-red-200 dark:shadow-none touch-manipulation cursor-pointer"
                >
                  <Trash2 className="mr-2 h-4 w-4" /> Eliminar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <EditChoirDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        choir={choir}
        onChoirUpdated={handleUpdate}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="w-[95vw] sm:max-w-md rounded-[2.5rem]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold">¿Estás realmente seguro?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              Esta acción no se puede deshacer. Se eliminará permanentemente el coro "{choir.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="rounded-xl h-12 font-bold">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={onDelete} className="rounded-xl h-12 font-bold bg-destructive">Sí, eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
