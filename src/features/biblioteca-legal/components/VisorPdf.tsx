'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  TriangleAlert,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import { Button } from '@/components/ui/button';
import { obtenerPdf } from '../services/bibliotecaService';
import type { ClaveArchivo } from '../lib/tipos';

/** Carga pdf.js solo en el navegador y una sola vez. */
let pdfjsPromesa: Promise<typeof import('pdfjs-dist')> | null = null;
function cargarPdfjs() {
  pdfjsPromesa ??= import('pdfjs-dist').then((pdfjs) => {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
    return pdfjs;
  });
  return pdfjsPromesa;
}

const ESCALAS = [0.75, 1, 1.25, 1.5, 2];

/**
 * Visor de solo lectura: dibuja el PDF en un canvas con pdf.js, sin la barra del navegador
 * (que trae «Descargar» e «Imprimir»). El usuario común de Express no descarga; esto lo dificulta,
 * aunque lo que se ve en pantalla siempre se puede capturar. El admin descarga con su botón.
 */
export function VisorPdf({ id, clave }: { id: string; clave: ClaveArchivo }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contenedorRef = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<{
    clave: string;
    doc: PDFDocumentProxy;
  } | null>(null);
  const [error, setError] = useState<{ clave: string; mensaje: string } | null>(
    null
  );
  const [pagina, setPagina] = useState(1);
  const [escala, setEscala] = useState(1);
  const actual = `${id}/${clave}`;

  // Al cambiar de documento o de archivo se vuelve a la primera página.
  const [mostrado, setMostrado] = useState(actual);
  if (mostrado !== actual) {
    setMostrado(actual);
    setPagina(1);
  }

  useEffect(() => {
    let vigente = true;
    let cargado: PDFDocumentProxy | null = null;
    Promise.all([cargarPdfjs(), obtenerPdf(id, clave)])
      .then(
        ([pdfjs, datos]) =>
          pdfjs.getDocument({ data: new Uint8Array(datos) }).promise
      )
      .then((doc) => {
        cargado = doc;
        if (vigente) setPdf({ clave: actual, doc });
        else void doc.destroy();
      })
      .catch((e: unknown) => {
        if (vigente) {
          setError({
            clave: actual,
            mensaje:
              e instanceof Error && e.message
                ? e.message
                : 'No se pudo mostrar el documento.',
          });
        }
      });
    return () => {
      vigente = false;
      void cargado?.destroy();
    };
  }, [id, clave, actual]);

  const doc = pdf?.clave === actual ? pdf.doc : null;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!doc || !canvas) return;
    let tarea: RenderTask | null = null;
    let vigente = true;
    void doc.getPage(pagina).then((page) => {
      if (!vigente) return;
      // El ancho base es el del contenedor (menos el relleno y la barra de desplazamiento);
      // la escala es el zoom elegido.
      const ancho = contenedorRef.current?.clientWidth ?? 800;
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({
        scale: (Math.min(ancho - 48, 900) / base.width) * escala,
      });
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.floor(viewport.width * ratio);
      canvas.height = Math.floor(viewport.height * ratio);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;
      tarea = page.render({
        canvas,
        viewport,
        transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : undefined,
      });
      tarea.promise.catch(() => undefined);
    });
    return () => {
      vigente = false;
      tarea?.cancel();
    };
  }, [doc, pagina, escala]);

  // Bloquea Ctrl/Cmd + S y P mientras el visor está abierto.
  useEffect(() => {
    const bloquear = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        ['s', 'p'].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', bloquear);
    return () => window.removeEventListener('keydown', bloquear);
  }, []);

  const mensajeError = error?.clave === actual ? error.mensaje : null;
  const total = doc?.numPages ?? 0;
  const indiceEscala = ESCALAS.indexOf(escala);

  return (
    <div className="flex h-full min-h-0 flex-col bg-slate-100">
      <div className="flex items-center justify-center gap-2 border-b border-slate-200 bg-white px-3 py-2 text-sm">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Página anterior"
          disabled={!doc || pagina <= 1}
          onClick={() => setPagina((p) => p - 1)}
        >
          <ChevronLeft />
        </Button>
        <span className="min-w-24 text-center tabular-nums text-slate-600">
          {total ? `Página ${pagina} de ${total}` : '—'}
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Página siguiente"
          disabled={!doc || pagina >= total}
          onClick={() => setPagina((p) => p + 1)}
        >
          <ChevronRight />
        </Button>
        <span className="mx-2 h-5 w-px bg-slate-200" />
        <Button
          variant="ghost"
          size="icon"
          aria-label="Alejar"
          disabled={indiceEscala <= 0}
          onClick={() => setEscala(ESCALAS[indiceEscala - 1])}
        >
          <ZoomOut />
        </Button>
        <span className="w-12 text-center tabular-nums text-slate-600">
          {Math.round(escala * 100)}%
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Acercar"
          disabled={indiceEscala >= ESCALAS.length - 1}
          onClick={() => setEscala(ESCALAS[indiceEscala + 1])}
        >
          <ZoomIn />
        </Button>
      </div>
      <div
        ref={contenedorRef}
        className="relative flex-1 overflow-auto p-4 select-none"
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      >
        {mensajeError ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-slate-600">
            <TriangleAlert className="size-6 text-amber-500" />
            {mensajeError}
          </div>
        ) : (
          <>
            {!doc && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="size-6 animate-spin text-slate-400" />
              </div>
            )}
            <canvas
              ref={canvasRef}
              aria-label="Documento"
              className="mx-auto block bg-white shadow-md"
            />
          </>
        )}
      </div>
    </div>
  );
}
