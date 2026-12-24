"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Hymn } from '@/lib/hymns';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Settings, Edit, Trash2, ShieldCheck, Sparkles } from 'lucide-react';
import { useChurch } from '@/context/church-context';
import { EditHymnDialog } from './edit-hymn-dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface HymnAdminActionsProps {
  hymn: Omit<Hymn, 'id'>;
  onDelete: () => Promise<void>;
  onUpdate: (data: Omit<Hymn, 'number' | 'id'>) => Promise<{ success: boolean }>;
}

const passwordSchema = z.object({
  password: z.string().min(1, 'La contraseña es requerida.'),
});

export function HymnAdminActions({ hymn, onDelete, onUpdate }: HymnAdminActionsProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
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
          title: 'Contraseña Incorrecta',
          description: 'Por favor, inténtalo de nuevo.',
        });
        return;
      }

      toast({ 
        variant: 'success',
        title: 'Acceso concedido' 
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
    setDialogOpen(open);
    if (open) {
      if (!isLasTorres) {
        setIsAuthenticated(true);
      }
    } else {
      setTimeout(() => {
        setIsAuthenticated(false);
        form.reset();
      }, 300);
    }
  };

  const handleUpdate = async (data: Omit<Hymn, 'id' | 'number'>) => {
    const result = await onUpdate(data);
    return result;
  }

  const handleSaveComplete = () => {
    handleOpenChange(false);
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="rounded-full h-12 w-12 bg-white/50 dark:bg-white/5 border-none shadow-inner active:scale-90 transition-all">
          <Settings className="h-5 w-5" />
          <span className="sr-only">Configuración</span>
        </Button>
      </DialogTrigger>
      <DialogContent className={isAuthenticated ? "sm:max-w-lg rounded-[2.5rem]" : "w-[95vw] max-w-[320px] rounded-[2.5rem] p-0 border-none shadow-2xl bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl overflow-hidden"} onCloseAutoFocus={(e) => e.preventDefault()}>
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
              <DialogTitle className="font-headline text-2xl font-bold">Administrar Himno</DialogTitle>
              <DialogDescription className="text-sm">¿Qué deseas hacer con el himno #{hymn.number} "{hymn.title}"?</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 pt-6">
                <EditHymnDialog hymn={hymn} onHymnUpdated={handleUpdate} onSaveComplete={handleSaveComplete}>
                    <Button variant="outline" className="w-full h-12 rounded-xl font-bold border-2">
                        <Edit className="mr-2 h-4 w-4" /> Editar
                    </Button>
                </EditHymnDialog>

                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="w-full h-12 rounded-xl font-bold shadow-lg shadow-red-200 dark:shadow-none">
                            <Trash2 className="mr-2 h-4 w-4" /> Eliminar
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-[2.5rem]">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-xl font-bold">¿Estás realmente seguro?</AlertDialogTitle>
                            <AlertDialogDescription className="text-sm">
                                Esta acción no se puede deshacer. Se eliminará permanentemente el himno #{hymn.number}.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="gap-2">
                            <AlertDialogCancel className="rounded-xl h-12 font-bold">Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={onDelete} className="rounded-xl h-12 font-bold bg-destructive">Sí, eliminar</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
