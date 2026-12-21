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
import { RECURSOS_PDFJS } from '../lib/pdfjs';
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
const ANCHO_MAXIMO = 900;

const mensajeDe = (e: unknown) =>
  e instanceof Error && e.message
    ? e.message
    : 'No se pudo mostrar el documento.';

/**
 * Visor de solo lectura: dibuja el PDF en un canvas con pdf.js, sin la barra del navegador
 * (que trae «Descargar» e «Imprimir») y sin texto que se pueda seleccionar. En Express nadie
 * descarga; esto lo dificulta, aunque lo que se ve en pantalla siempre se puede capturar.
 *
 * Cada PDF necesita su propio visor: quien lo use debe pasar una `key` distinta por documento y
 * archivo. Así un PDF ya cerrado nunca se vuelve a usar al cambiar rápido de pestaña.
 */
export function VisorPdf({ id, clave }: { id: string; clave: ClaveArchivo }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contenedorRef = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pagina, setPagina] = useState(1);
  const [escala, setEscala] = useState(1);
  /** Ancho útil del visor; cambia al girar el teléfono o redimensionar la ventana. */
  const [ancho, setAncho] = useState(0);

  useEffect(() => {
    let vigente = true;
    let cargado: PDFDocumentProxy | null = null;
    Promise.all([cargarPdfjs(), obtenerPdf(id, clave)])
      .then(([pdfjs, datos]) =>
        vigente
          ? pdfjs.getDocument({
              data: new Uint8Array(datos),
              ...RECURSOS_PDFJS,
            }).promise
          : null
      )
      .then((nuevo) => {
        if (!nuevo) return;
        if (!vigente) {
          void nuevo.destroy();
          return;
        }
        cargado = nuevo;
        setDoc(nuevo);
      })
      .catch((e: unknown) => {
        if (vigente) setError(mensajeDe(e));
      });
    return () => {
      vigente = false;
      void cargado?.destroy();
    };
  }, [id, clave]);

  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) return;
    const observador = new ResizeObserver(([entrada]) =>
      setAncho(Math.floor(entrada.contentRect.width))
    );
    observador.observe(contenedor);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!doc || !canvas || !ancho) return;
    let tarea: RenderTask | null = null;
    let vigente = true;
    doc
      .getPage(pagina)
      .then((page) => {
        if (!vigente) return;
        // La página se ajusta al ancho del visor; la escala es el zoom elegido.
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({
          scale: (Math.min(ancho, ANCHO_MAXIMO) / base.width) * escala,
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
        return tarea.promise;
      })
      .catch((e: unknown) => {
        // Cancelar un dibujo al cambiar de página no es un error.
        if (vigente) setError(mensajeDe(e));
      });
    return () => {
      vigente = false;
      tarea?.cancel();
    };
  }, [doc, pagina, escala, ancho]);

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

  const total = doc?.numPages ?? 0;
  const indiceEscala = ESCALAS.indexOf(escala);

  function irAPagina(n: number) {
    setPagina(n);
    contenedorRef.current?.scrollTo({ top: 0 });
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-slate-100 print:hidden">
      <div className="flex items-center justify-center gap-1 border-b border-slate-200 bg-white px-2 py-1.5 text-sm sm:gap-2 sm:px-3 sm:py-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Página anterior"
          disabled={!doc || pagina <= 1}
          onClick={() => irAPagina(pagina - 1)}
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
          onClick={() => irAPagina(pagina + 1)}
        >
          <ChevronRight />
        </Button>
        <span className="mx-1 h-5 w-px bg-slate-200 sm:mx-2" />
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
        className="relative min-h-0 flex-1 overflow-auto p-2 [scrollbar-gutter:stable] sm:p-4"
      >
        {error ? (
          <div
            role="alert"
            className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-slate-600"
          >
            <TriangleAlert className="size-6 text-amber-500" />
            {error}
          </div>
        ) : (
          <>
            {!doc && (
              <div
                role="status"
                aria-label="Cargando documento"
                className="absolute inset-0 flex items-center justify-center"
              >
                <Loader2 className="size-6 animate-spin text-slate-400" />
              </div>
            )}
            <canvas
              ref={canvasRef}
              aria-label="Documento"
              className={
                doc ? 'mx-auto block bg-white shadow-md' : 'invisible block'
              }
            />
          </>
        )}
      </div>
    </div>
  );
}
