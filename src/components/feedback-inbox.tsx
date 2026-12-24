'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Mail, MessageSquareText, RefreshCw, Smartphone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

type FeedbackCategory = 'suggestion' | 'help' | 'problem';

interface FeedbackMessage {
  id: string;
  category: FeedbackCategory;
  message: string;
  contact: string;
  churchName: string;
  createdAt: string | null;
}

interface FeedbackResponse {
  feedback: FeedbackMessage[];
  error?: string;
}

const categoryLabels: Record<FeedbackCategory, string> = {
  suggestion: 'Sugerencia',
  help: 'Ayuda',
  problem: 'Problema',
};

function contactHref(contact: string): string | null {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
    return `mailto:${contact}`;
  }

  const digits = contact.replace(/\D/g, '');
  return digits.length >= 7 ? `https://wa.me/${digits}` : null;
}

function formatDate(date: string | null): string {
  if (!date) return 'Fecha no disponible';
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return 'Fecha no disponible';
  return new Intl.DateTimeFormat('es-CL', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsedDate);
}

export function FeedbackInbox() {
  const [messages, setMessages] = useState<FeedbackMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMessages = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/feedback', { cache: 'no-store' });
      const result = await response.json() as FeedbackResponse;

      if (response.status === 401) {
        setError('Vuelve al inicio e ingresa con la clave de Administración para ver esta bandeja.');
        return;
      }
      if (!response.ok) {
        throw new Error(result.error || 'No se pudieron cargar los mensajes.');
      }

      setMessages(result.feedback);
    } catch (loadError) {
      console.error('Could not load help requests:', loadError);
      setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los mensajes.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  if (error) {
    return (
      <Card>
        <CardContent className="space-y-4 p-5">
          <p className="text-sm text-muted-foreground">{error}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => void loadMessages()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Reintentar
            </Button>
            <Button asChild size="sm">
              <Link href="/">Volver al inicio</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return <p className="py-10 text-center text-sm text-muted-foreground">Cargando mensajes…</p>;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {messages.length === 0
            ? 'Todavía no hay mensajes.'
            : `${messages.length} mensaje${messages.length === 1 ? '' : 's'} recibido${messages.length === 1 ? '' : 's'}`}
        </p>
        <Button variant="outline" size="sm" onClick={() => void loadMessages()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Actualizar
        </Button>
      </div>

      {messages.map((message) => {
        const href = message.contact ? contactHref(message.contact) : null;
        const isEmail = message.contact.includes('@');

        return (
          <Card key={message.id} className="overflow-hidden">
            <CardContent className="space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="secondary">{categoryLabels[message.category] ?? 'Solicitud'}</Badge>
                <span className="text-xs text-muted-foreground">{formatDate(message.createdAt)}</span>
              </div>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.message}</p>
              {(message.churchName || message.contact) && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-3 text-xs text-muted-foreground">
                  {message.churchName && (
                    <span className="inline-flex items-center gap-1.5">
                      <Smartphone className="h-3.5 w-3.5" />
                      {message.churchName}
                    </span>
                  )}
                  {message.contact && (
                    <span className="inline-flex items-center gap-1.5">
                      {isEmail ? <Mail className="h-3.5 w-3.5" /> : <MessageSquareText className="h-3.5 w-3.5" />}
                      {message.contact}
                    </span>
                  )}
                </div>
              )}
              {href && (
                <Button asChild variant="outline" size="sm">
                  <a href={href} target={isEmail ? undefined : '_blank'} rel={isEmail ? undefined : 'noreferrer'}>
                    Contactar
                    <ArrowUpRight className="ml-2 h-3.5 w-3.5" />
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
