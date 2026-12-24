'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ChevronRight, Smartphone } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useChurch } from '@/context/church-context';
import { useToast } from '@/hooks/use-toast';

const feedbackSchema = z.object({
  category: z.enum(['suggestion', 'help', 'problem'], {
    required_error: 'Selecciona el tipo de solicitud.',
  }),
  message: z.string().trim().min(5, 'Cuéntanos un poco más (mínimo 5 caracteres).').max(1500),
  contact: z.string().trim().max(120, 'El medio de contacto es demasiado largo.').optional(),
});

type FeedbackFormValues = z.infer<typeof feedbackSchema>;

export function HelpRequestDialog() {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { currentChurch } = useChurch();
  const { toast } = useToast();

  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      category: undefined,
      message: '',
      contact: '',
    },
  });

  async function onSubmit(values: FeedbackFormValues) {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/admin/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          churchName: currentChurch?.name ?? '',
        }),
      });
      const result = await response.json() as { error?: string };

      if (!response.ok) {
        throw new Error(result.error || 'No se pudo enviar el mensaje.');
      }

      toast({
        title: 'Mensaje enviado',
        description: 'Gracias por ayudar a mejorar la aplicación.',
      });
      form.reset();
      setOpen(false);
    } catch (error) {
      console.error('Could not submit help request:', error);
      toast({
        variant: 'destructive',
        title: 'No se pudo enviar',
        description: error instanceof Error ? error.message : 'Inténtalo nuevamente.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="group h-auto w-full justify-start gap-3 rounded-2xl border-primary/15 bg-white/75 px-4 py-3 text-left shadow-sm transition-all hover:border-primary/40 hover:bg-white dark:bg-slate-900/70 dark:hover:bg-slate-900"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
            <Smartphone className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
              Pedir ayuda
            </span>
            <span className="mt-1 block text-[10px] font-medium text-muted-foreground">
              Envía una consulta o sugerencia
            </span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Pedir ayuda</DialogTitle>
          <DialogDescription>
            Cuéntanos qué necesitas o qué te gustaría mejorar en la aplicación.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>¿En qué podemos ayudarte?</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona una opción" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="help">Necesito ayuda</SelectItem>
                      <SelectItem value="suggestion">Tengo una sugerencia</SelectItem>
                      <SelectItem value="problem">Quiero reportar un problema</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mensaje</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Escribe aquí tu consulta o sugerencia..."
                      className="min-h-28 resize-y"
                      maxLength={1500}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Medio de contacto (opcional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="WhatsApp, teléfono o correo"
                      autoComplete="email"
                      {...field}
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Solo Administración podrá ver este dato.
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                {isSubmitting ? 'Enviando…' : 'Enviar mensaje'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
