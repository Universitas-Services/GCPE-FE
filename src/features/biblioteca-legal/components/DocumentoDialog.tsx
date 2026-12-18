'use client';

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/features/auth/context/AuthContext';
import { cn } from '@/lib/utils';
import { camposVisibles, nombreTipo } from '../lib/camposPorTipo';
import { fechaDocumento, mostrarValor } from '../lib/formato';
import type { ClaveArchivo, DocumentoPublicado } from '../lib/tipos';
import { descargarPdf } from '../services/bibliotecaService';
import { VisorPdf } from './VisorPdf';

const NOMBRE_ARCHIVO: Record<ClaveArchivo, string> = {
  principal: 'Documento',
  ocr: 'Versión con OCR',
  traducido: 'Traducción',
};

/**
 * Ficha del documento y el PDF en el visor. El admin de Express (is_staff e is_superuser) ve
 * además «Descargar»; el API lo vuelve a comprobar, así que ocultar el botón no es la defensa.
 */
export function DocumentoDialog({
  documento,
  onClose,
}: {
  documento: DocumentoPublicado | null;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const esAdmin = user?.is_staff === true && user?.is_superuser === true;
  const [descargando, setDescargando] = useState(false);
  const [clave, setClave] = useState<ClaveArchivo>('principal');
  // Al abrir otro documento se vuelve al PDF principal.
  const [abiertoId, setAbiertoId] = useState<string | null>(null);
  if ((documento?.id ?? null) !== abiertoId) {
    setAbiertoId(documento?.id ?? null);
    setClave('principal');
  }
  const claves = documento
    ? (['principal', 'ocr', 'traducido'] as const).filter(
        (c) => documento.archivos[c]
      )
    : [];

  async function descargar() {
    if (!documento) return;
    setDescargando(true);
    try {
      await descargarPdf(documento.id, clave, `${documento.titulo}.pdf`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'No se pudo descargar el documento.'
      );
    } finally {
      setDescargando(false);
    }
  }

  return (
    <Dialog open={Boolean(documento)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="flex h-[92vh] w-[96vw] max-w-[96vw] flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl">
        {documento && (
          <>
            <DialogHeader className="border-b border-slate-100 px-6 py-4 pr-12 text-left">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="border-primary/30 text-primary"
                >
                  {nombreTipo(documento.tipo_documento)}
                </Badge>
                <span className="text-xs text-slate-500">
                  {fechaDocumento(documento)}
                </span>
              </div>
              <DialogTitle className="text-lg leading-snug">
                {documento.titulo}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Consulta en línea del documento de la Biblioteca Legal
              </DialogDescription>
            </DialogHeader>

            <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_22rem]">
              <div className="flex min-h-[50vh] flex-col">
                {(claves.length > 1 ||
                  (esAdmin && documento.archivos[clave])) && (
                  <div className="flex items-center gap-1 border-b border-slate-200 bg-white px-4 py-2">
                    {claves.length > 1 &&
                      claves.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setClave(c)}
                          aria-pressed={clave === c}
                          className={cn(
                            'rounded-lg px-3 py-1.5 text-sm',
                            clave === c
                              ? 'bg-primary/10 font-semibold text-primary'
                              : 'text-slate-600 hover:bg-slate-50'
                          )}
                        >
                          {NOMBRE_ARCHIVO[c]}
                        </button>
                      ))}
                    {esAdmin && documento.archivos[clave] && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="ml-auto"
                        onClick={descargar}
                        disabled={descargando}
                      >
                        {descargando ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Download className="size-4" />
                        )}
                        Descargar
                      </Button>
                    )}
                  </div>
                )}
                {documento.archivos[clave] ? (
                  <div className="min-h-0 flex-1">
                    <VisorPdf id={documento.id} clave={clave} />
                  </div>
                ) : (
                  <div className="flex flex-1 items-center justify-center bg-slate-100 text-sm text-slate-500">
                    Este documento no tiene PDF.
                  </div>
                )}
              </div>

              <aside className="min-h-0 space-y-5 overflow-y-auto border-l border-slate-100 px-6 py-5 text-sm">
                <dl className="space-y-3">
                  {camposVisibles(
                    documento.tipo_documento,
                    documento.campos
                  ).map((c) => {
                    const valor = mostrarValor(
                      documento.campos[c.clave],
                      c.tipo === 'fecha'
                    );
                    if (!valor) return null;
                    return (
                      <div key={c.clave}>
                        <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                          {c.etiqueta}
                        </dt>
                        <dd className="mt-0.5 whitespace-pre-line text-slate-800">
                          {valor}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
                {documento.indexacion.resumen_descriptivo && (
                  <div>
                    <h3 className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                      Resumen
                    </h3>
                    <p className="mt-0.5 whitespace-pre-line text-slate-800">
                      {documento.indexacion.resumen_descriptivo}
                    </p>
                  </div>
                )}
                {documento.indexacion.etiquetas.length > 0 && (
                  <div>
                    <h3 className="mb-1.5 text-xs font-medium tracking-wide text-slate-500 uppercase">
                      Etiquetas
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {documento.indexacion.etiquetas.map((e) => (
                        <Badge
                          key={e.id}
                          variant="secondary"
                          className="font-normal"
                        >
                          {e.nombre}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {!esAdmin && (
                  <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                    En GCP Express los documentos se consultan en línea. La
                    descarga está disponible en GCP Pro.
                  </p>
                )}
              </aside>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
