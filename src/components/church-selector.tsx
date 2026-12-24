"use client";

import { useState, useEffect } from 'react';
import { useChurch, Church, canonicalDistrict } from '@/context/church-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { MapPin, Plus, Search, Info, AlertCircle, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function ChurchSelector() {
  const { 
    currentChurch, 
    availableChurches, 
    setCurrentChurch, 
    createChurch, 
    isLoading,
    isSelectorOpen,
    closeChurchSelector
  } = useChurch();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newChurchName, setNewChurchName] = useState('');
  const [newChurchDistrict, setNewChurchDistrict] = useState('');
  const [creatorName, setCreatorName] = useState('');
  const [creatorEmail, setCreatorEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [existingFoundChurch, setExistingFoundChurch] = useState<Church | null>(null);

  if (isLoading) return null;
  if (!isSelectorOpen && currentChurch) return null;

  const formatText = (text: string) => {
    if (!text) return '';
    if (text === text.toLowerCase()) {
      return text.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
    return text;
  };

  const filteredChurches = availableChurches.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.district && c.district.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const groupedChurches = filteredChurches.reduce((acc, church) => {
    const rawDist = church.district || 'Sin Distrito';
    const dist = canonicalDistrict(rawDist);
    if (!acc[dist]) acc[dist] = [];
    acc[dist].push(church);
    return acc;
  }, {} as Record<string, typeof availableChurches>);

  const sortedDistricts = Object.keys(groupedChurches).sort();

  const handleCreate = async () => {
    if (!newChurchName.trim()) return;
    setErrorMessage(null);
    setExistingFoundChurch(null);
    const res = await createChurch(newChurchName.trim(), newChurchDistrict.trim() || 'Sin Distrito', creatorName.trim(), creatorEmail.trim());
    if (res.success && res.church) {
      setCurrentChurch(res.church);
    } else if (res.error === 'ALREADY_EXISTS') {
      setErrorMessage(res.message || 'Ya está creada la iglesia.');
      if (res.church) {
        setExistingFoundChurch(res.church);
      }
      toast({
        variant: "destructive",
        title: "Ya está creada la iglesia",
        description: res.message || "Esta congregación ya está registrada. Puedes buscarla en la lista."
      });
    } else {
      toast({
        variant: "destructive",
        title: "Error al registrar",
        description: res.message || "No se pudo registrar la iglesia."
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[190] overflow-y-auto bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-2 sm:p-4 md:max-lg:top-8 md:max-lg:left-[27px]">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-100/40 via-transparent to-amber-50/40 dark:from-blue-900/20 dark:to-amber-900/10 pointer-events-none" />
      
      <Card className="w-full max-w-md max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col relative z-10 shadow-2xl border-blue-100/80 dark:border-slate-700/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl rounded-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
        {currentChurch && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => closeChurchSelector()}
            className="absolute top-4 right-4 h-9 w-9 rounded-full text-slate-400 hover:text-slate-800 dark:hover:text-white z-20"
            title="Cerrar"
          >
            <X className="h-5 w-5" />
          </Button>
        )}
        <CardHeader className="shrink-0 text-center space-y-2 pt-4 pb-2">
          <div className="mx-auto bg-gradient-to-br from-blue-500 to-indigo-600 w-11 h-11 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/25 ring-4 ring-blue-100 dark:ring-blue-900/50">
            <MapPin className="h-5 w-5 text-white" />
          </div>
          <CardTitle className="text-xl font-black uppercase tracking-tight text-slate-800 dark:text-white">Selecciona tu Iglesia</CardTitle>
        </CardHeader>
        
        <CardContent className="min-h-0 flex-1 overflow-y-auto space-y-3 px-4 py-1">
          {!isCreating ? (
            <div className="space-y-3">
              
              {currentChurch && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-500/20 text-center space-y-1.5 shadow-sm">
                  <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">Tu iglesia actual:</span>
                  <div className="flex items-center justify-center gap-2 text-foreground font-black text-base">
                    <MapPin className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>{formatText(currentChurch.name)}</span>
                  </div>
                  {currentChurch.district && (
                    <p className="text-[11px] font-medium text-muted-foreground">{currentChurch.district}</p>
                  )}
                  <Button 
                    type="button"
                    onClick={() => closeChurchSelector()}
                    className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold h-10 shadow-md shadow-blue-500/20 mt-1 text-sm"
                  >
                    Continuar en {formatText(currentChurch.name)}
                  </Button>
                </div>
              )}

              {currentChurch && (
                <div className="flex items-center gap-3 my-1">
                  <div className="h-[1px] flex-1 bg-border/60" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">O cambiar de iglesia</span>
                  <div className="h-[1px] flex-1 bg-border/60" />
                </div>
              )}

              {!currentChurch && (
                <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-blue-200/80 bg-gradient-to-r from-blue-50 via-white to-blue-50 px-3 py-3 text-center shadow-sm dark:border-blue-800/70 dark:from-blue-950/50 dark:via-slate-900 dark:to-indigo-950/40">
                  <Info className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-300" />
                  <p className="text-[11px] font-black uppercase tracking-wider text-blue-800 dark:text-blue-200">
                    Contenido independiente por iglesia
                  </p>
                </div>
              )}
              
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  placeholder="Buscar iglesia o distrito..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 border border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-700 dark:bg-slate-950/50 h-10 rounded-xl text-sm focus-visible:ring-2 focus-visible:ring-blue-500/30"
                />
              </div>
              
              <div className="max-h-[30vh] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {sortedDistricts.map(district => (
                  <div key={district} className="space-y-1 mb-2">
                    <h3 className="text-[10px] font-black text-blue-700/70 dark:text-blue-300/70 uppercase tracking-widest pl-2">
                      {district}
                    </h3>
                    {groupedChurches[district].map(church => (
                      <Button 
                        key={church.id} 
                        variant="outline" 
                        className="w-full justify-start rounded-xl border-slate-200/80 bg-white/70 dark:border-slate-800 dark:bg-slate-900/70 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:border-blue-300 dark:hover:border-blue-800 hover:text-blue-700 dark:hover:text-blue-300 hover:shadow-sm transition-all font-bold text-left whitespace-normal h-auto py-2 px-3 text-sm"
                        onClick={() => {
                          setCurrentChurch(church);
                        }}
                      >
                        <MapPin className="mr-2.5 h-4 w-4 text-slate-400 shrink-0" />
                        <span>{formatText(church.name)}</span>
                      </Button>
                    ))}
                  </div>
                ))}
                
                {filteredChurches.length === 0 && (
                  <div className="text-center py-6 text-slate-500 text-xs font-medium">
                    No encontramos ninguna iglesia con ese nombre.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              {errorMessage && (
                <div className="p-4 rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 border-2 border-amber-500/30 text-left space-y-2 animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-black text-xs uppercase tracking-wider">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>Ya está creada la iglesia</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                    {errorMessage}
                  </p>
                  {existingFoundChurch && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full mt-2 font-bold text-xs bg-white dark:bg-slate-900 border-amber-500/30 hover:bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      onClick={() => {
                        setCurrentChurch(existingFoundChurch);
                      }}
                    >
                      Entrar a {formatText(existingFoundChurch.name)}
                    </Button>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Distrito al que pertenece</label>
                <Input 
                  placeholder="Ej: Distrito 1" 
                  value={newChurchDistrict}
                  onChange={(e) => { setNewChurchDistrict(e.target.value); setErrorMessage(null); }}
                  className="bg-black/5 dark:bg-white/5 border-none h-12 rounded-xl font-bold text-sm"
                  autoFocus
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Nombre de la nueva iglesia</label>
                <Input 
                  placeholder="Ej: EECH Mi Ciudad" 
                  value={newChurchName}
                  onChange={(e) => { setNewChurchName(e.target.value); setErrorMessage(null); }}
                  className="bg-black/5 dark:bg-white/5 border-none h-12 rounded-xl font-bold"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Tu Nombre (Administrador)</label>
                <Input 
                  placeholder="Ej: Juan Pérez" 
                  value={creatorName}
                  onChange={(e) => setCreatorName(e.target.value)}
                  className="bg-black/5 dark:bg-white/5 border-none h-12 rounded-xl font-bold"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Correo Electrónico</label>
                <Input 
                  type="email"
                  placeholder="correo@ejemplo.com" 
                  value={creatorEmail}
                  onChange={(e) => setCreatorEmail(e.target.value)}
                  className="bg-black/5 dark:bg-white/5 border-none h-12 rounded-xl font-bold"
                />
              </div>
            </div>
          )}
        </CardContent>
        
        <CardFooter className="shrink-0 bg-blue-50/50 dark:bg-slate-950/50 p-4 pt-3 flex flex-col gap-2">
          {!isCreating ? (
            <Button 
              variant="default" 
              className="w-full rounded-xl h-10 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/20"
              onClick={() => { setIsCreating(true); setErrorMessage(null); }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Crear nueva iglesia
            </Button>
          ) : (
            <>
              <Button 
                variant="default" 
                className="w-full rounded-xl h-10 bg-primary text-white font-bold shadow-lg shadow-primary/30"
                onClick={handleCreate}
                disabled={!newChurchName.trim() || !newChurchDistrict.trim() || !creatorName.trim() || !creatorEmail.trim()}
              >
                Crear y Entrar
              </Button>
              <Button 
                variant="ghost" 
                className="w-full rounded-xl h-10 font-bold"
                onClick={() => { 
                  setIsCreating(false); 
                  setErrorMessage(null);
                  setExistingFoundChurch(null);
                  setNewChurchName(''); 
                  setNewChurchDistrict(''); 
                  setCreatorName(''); 
                  setCreatorEmail(''); 
                }}
              >
                Volver a la lista
              </Button>
            </>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
