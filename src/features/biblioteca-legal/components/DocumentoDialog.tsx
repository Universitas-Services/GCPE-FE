'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { camposVisibles, nombreTipo } from '../lib/camposPorTipo';
import { fechaDocumento, mostrarValor } from '../lib/formato';
import type { ClaveArchivo, DocumentoPublicado } from '../lib/tipos';
import { VisorPdf } from './VisorPdf';

const ARCHIVOS: { clave: ClaveArchivo; nombre: string }[] = [
  { clave: 'principal', nombre: 'Documento' },
  { clave: 'traducido', nombre: 'Traducción' },
];

const impedir = (e: React.SyntheticEvent) => e.preventDefault();

/**
 * Ficha del documento y el PDF en el visor, solo para ver: sin descarga, sin selección de texto
 * y sin copiar, para todos los usuarios de Express. La regla la aplica el API; esta ventana
 * solo la acompaña.
 */
export function DocumentoDialog({
  documento,
  onClose,
}: {
  documento: DocumentoPublicado | null;
  onClose: () => void;
}) {
  const [clave, setClave] = useState<ClaveArchivo>('principal');
  /** En el teléfono la ficha no cabe al lado del PDF: se alterna con una pestaña. */
  const [verFicha, setVerFicha] = useState(false);
  // Al abrir otro documento se vuelve al PDF principal.
  const [abiertoId, setAbiertoId] = useState<string | null>(null);
  if ((documento?.id ?? null) !== abiertoId) {
    setAbiertoId(documento?.id ?? null);
    setClave('principal');
    setVerFicha(false);
  }
  const archivos = ARCHIVOS.filter((a) => documento?.archivos[a.clave]);

  return (
    <Dialog open={Boolean(documento)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="flex h-dvh w-screen max-w-none flex-col gap-0 overflow-hidden rounded-none p-0 select-none sm:h-[92vh] sm:w-[96vw] sm:max-w-6xl sm:rounded-lg"
        onCopy={impedir}
        onCut={impedir}
        onContextMenu={impedir}
        onDragStart={impedir}
      >
        {documento && (
          <>
            <DialogHeader className="border-b border-slate-100 px-4 py-3 pr-12 text-left sm:px-6 sm:py-4">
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
              <DialogTitle className="line-clamp-2 text-base leading-snug sm:line-clamp-none sm:text-lg">
                {documento.titulo}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Consulta en línea del documento de la Biblioteca Legal
              </DialogDescription>
            </DialogHeader>

            <div
              className={cn(
                'flex gap-1 border-b border-slate-200 bg-white px-3 py-1.5 sm:px-4 sm:py-2',
                archivos.length < 2 && 'lg:hidden'
              )}
            >
              {archivos.map((a) => (
                <Pestana
                  key={a.clave}
                  activa={clave === a.clave}
                  // En pantallas grandes la ficha siempre se ve y no compite con el PDF.
                  className={cn(
                    verFicha &&
                      'max-lg:bg-transparent max-lg:font-normal max-lg:text-slate-600'
                  )}
                  onClick={() => {
                    setClave(a.clave);
                    setVerFicha(false);
                  }}
                >
                  {a.nombre}
                </Pestana>
              ))}
              <Pestana
                activa={verFicha}
                className="lg:hidden"
                onClick={() => setVerFicha(true)}
              >
                Ficha
              </Pestana>
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_22rem]">
              <div className={cn('min-h-0', verFicha && 'max-lg:hidden')}>
                {documento.archivos[clave] ? (
                  <VisorPdf
                    key={`${documento.id}/${clave}`}
                    id={documento.id}
                    clave={clave}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-slate-100 text-sm text-slate-500">
                    Este documento no tiene PDF.
                  </div>
                )}
              </div>

              <aside
                className={cn(
                  'min-h-0 space-y-5 overflow-y-auto border-slate-100 px-4 py-5 text-sm sm:px-6 lg:border-l',
                  !verFicha && 'max-lg:hidden'
                )}
              >
                <dl className="space-y-3">
                  {camposVisibles(
                    documento.tipo_documento,
                    documento.campos
                  ).map((c) => {
                    const valor = mostrarValor(
                      documento.campos[c.clave],
                      c.tipo === 'fecha'
                    );
                    return (
                      valor && (
                        <Dato key={c.clave} etiqueta={c.etiqueta}>
                          {valor}
                        </Dato>
                      )
                    );
                  })}
                  {documento.indexacion.tema_principal && (
                    <Dato etiqueta="Tema principal">
                      {documento.indexacion.tema_principal}
                    </Dato>
                  )}
                  {documento.indexacion.resumen_descriptivo && (
                    <Dato etiqueta="Resumen">
                      {documento.indexacion.resumen_descriptivo}
                    </Dato>
                  )}
                </dl>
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
                <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                  En GCP Express los documentos se consultan en línea. La
                  descarga está disponible en GCP Pro.
                </p>
              </aside>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Pestana({
  activa,
  onClick,
  className,
  children,
}: {
  activa: boolean;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={cn(
        'rounded-lg px-3 py-1.5 text-sm transition-colors',
        activa
          ? 'bg-primary/10 font-semibold text-primary'
          : 'text-slate-600 hover:bg-slate-50',
        className
      )}
    >
      {children}
    </button>
  );
}

function Dato({
  etiqueta,
  children,
}: {
  etiqueta: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
        {etiqueta}
      </dt>
      <dd className="mt-0.5 whitespace-pre-line text-slate-800">{children}</dd>
    </div>
  );
}
