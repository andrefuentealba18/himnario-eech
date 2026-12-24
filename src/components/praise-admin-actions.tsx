"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Praise } from '@/lib/praises';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { verifyAdminPin } from '@/lib/admin-auth';
import { EditPraiseDialog } from './edit-praise-dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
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

interface PraiseAdminActionsProps {
  praise: Praise;
  onDelete: () => Promise<void>;
  onUpdate: (data: Omit<Praise, 'id'>) => Promise<{ success: boolean }>;
}

const passwordSchema = z.object({
  password: z.string().min(1, 'La contraseña es requerida.'),
});

export function PraiseAdminActions({ praise, onDelete, onUpdate }: PraiseAdminActionsProps) {
  const [authOpen, setAuthOpen] = useState(false);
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
        toast({ variant: 'destructive', title: 'Clave Incorrecta', description: 'Inténtalo de nuevo.' });
        return;
      }

      toast({ variant: 'success', title: 'Acceso concedido' });
      setIsAuthenticated(true);
      setAuthOpen(false);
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

  const handleUpdate = async (data: Omit<Praise, 'id'>) => {
    return await onUpdate(data);
  };

  return (
    <>
      {/* Editar alabanza - Libre, sin contraseña (destacado a la izquierda) */}
      <EditPraiseDialog praise={praise} onPraiseUpdated={handleUpdate} onSaveComplete={() => {}}>
        <Button className="rounded-lg font-semibold bg-primary hover:bg-primary/90 text-white shadow-sm" title="Editar alabanza">
          <Edit className="mr-2 h-4 w-4" />
          Editar
        </Button>
      </EditPraiseDialog>

      {/* Eliminar alabanza - Requiere contraseña de admin (texto atenuado a la derecha) */}
      <AlertDialog open={authOpen} onOpenChange={setAuthOpen}>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" size="sm" className="text-xs text-slate-400 dark:text-slate-500 hover:text-primary hover:bg-transparent" title="Eliminar alabanza">
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            Administrador
          </Button>
        </AlertDialogTrigger>
          <AlertDialogContent className="p-6 text-center" onCloseAutoFocus={(e) => e.preventDefault()}>
            <div className="text-center">
              {!isAuthenticated ? (
                <>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-lg font-semibold text-slate-900 dark:text-white">Acceso de Administrador</AlertDialogTitle>
                    <AlertDialogDescription className="text-sm text-slate-500 dark:text-slate-400">
                      Ingresa la contraseña para eliminar
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onPasswordSubmit)} className="space-y-4 text-center mt-4">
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
                </>
              ) : (
                <>
                  <AlertDialogTitle className="font-headline text-2xl font-bold">Eliminar Alabanza</AlertDialogTitle>
                  <AlertDialogDescription className="text-sm mt-2">
                    ¿Estás seguro de eliminar "{praise.title}"?
                  </AlertDialogDescription>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-lg" onClick={() => { setIsAuthenticated(false); }}>
                      Cancelar
                    </AlertDialogCancel>
                    <AlertDialogAction onClick={() => { setIsAuthenticated(false); onDelete(); }} className="rounded-lg bg-destructive">
                      Sí, eliminar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </>
              )}
            </div>
          </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
