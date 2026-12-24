"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { YouthChoir } from '@/lib/youth-choirs';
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
import { Settings, Edit, Trash2, ShieldCheck } from 'lucide-react';
import { useChurch } from '@/context/church-context';
import { EditYouthChoirDialog } from './edit-youth-choir-dialog';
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

interface YouthChoirAdminActionsProps {
  youthChoir: YouthChoir;
  onDelete: () => Promise<void>;
  onUpdate: (data: Omit<YouthChoir, 'id'>) => Promise<{ success: boolean }>;
}

const passwordSchema = z.object({
  password: z.string().min(1, 'La contraseña es requerida.'),
});

export function YouthChoirAdminActions({ youthChoir, onDelete, onUpdate }: YouthChoirAdminActionsProps) {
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

  const handleUpdate = async (data: Omit<YouthChoir, 'id'>) => {
    const result = await onUpdate(data);
    return result;
  }
  
  const handleSaveComplete = () => {
      handleOpenChange(false);
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="rounded-full h-10 w-10">
          <Settings className="h-5 w-5" />
          <span className="sr-only">Configuración</span>
        </Button>
      </DialogTrigger>
      <DialogContent className={isAuthenticated ? "sm:max-w-lg rounded-[2.5rem]" : "w-[95vw] max-w-[360px] rounded-[3rem] p-0 border border-white/20 dark:border-slate-800 shadow-[0_0_60px_rgba(0,0,0,0.15)] bg-white/80 dark:bg-slate-950/80 backdrop-blur-3xl overflow-hidden"} onCloseAutoFocus={(e) => e.preventDefault()}>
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
          <>
            <DialogHeader>
              <DialogTitle>Administrar Alabanza</DialogTitle>
              <DialogDescription>¿Qué deseas hacer con "{youthChoir.title}"?</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 pt-4">
                <EditYouthChoirDialog youthChoir={youthChoir} onYouthChoirUpdated={handleUpdate} onSaveComplete={handleSaveComplete}>
                    <Button variant="outline" className="w-full">
                        <Edit className="mr-2 h-4 w-4" /> Editar
                    </Button>
                </EditYouthChoirDialog>

                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="w-full">
                            <Trash2 className="mr-2 h-4 w-4" /> Eliminar
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás realmente seguro?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción no se puede deshacer. Se eliminará permanentemente la alabanza "{youthChoir.title}".
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={onDelete}>Sí, eliminar</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
