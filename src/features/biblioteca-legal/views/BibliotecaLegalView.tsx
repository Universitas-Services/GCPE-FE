'use client';

import { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  SlidersHorizontal,
  TriangleAlert,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { LISTA_TIPOS, nombreTipo } from '../lib/camposPorTipo';
import { fechaDocumento, formatearFecha } from '../lib/formato';
import {
  listarPublicados,
  obtenerFiltros,
} from '../services/bibliotecaService';
import type {
  DocumentoPublicado,
  FiltrosBiblioteca,
  Paginado,
  TipoDocumento,
} from '../lib/tipos';
import { DocumentoDialog } from '../components/DocumentoDialog';

interface Filtros {
  tipo?: TipoDocumento;
  etiqueta?: string;
  categoria?: string;
}

const POR_PAGINA = 10;

/**
 * Biblioteca Legal de Contrataciones Públicas en Express: los documentos publicados por
 * Universitas, para consultar en línea (sin descarga).
 */
export function BibliotecaLegalView() {
  const [busqueda, setBusqueda] = useState('');
  const [search, setSearch] = useState('');
  const [filtros, setFiltros] = useState<Filtros>({});
  const [page, setPage] = useState(1);
  /** En el teléfono los filtros se pliegan para que los documentos queden a la vista. */
  const [verFiltros, setVerFiltros] = useState(false);
  const [resultado, setResultado] =
    useState<Paginado<DocumentoPublicado> | null>(null);
  const [opciones, setOpciones] = useState<FiltrosBiblioteca | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [abierto, setAbierto] = useState<DocumentoPublicado | null>(null);
  // La consulta que ya respondió: mientras difiera de la actual, se está cargando.
  const consulta = JSON.stringify({ filtros, search, page });
  const [respondida, setRespondida] = useState<string | null>(null);
  const cargando = respondida !== consulta;

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(busqueda.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [busqueda]);

  useEffect(() => {
    obtenerFiltros()
      .then(setOpciones)
      .catch(() => setOpciones({ tipos: {}, etiquetas: [], categorias: [] }));
  }, []);

  useEffect(() => {
    let vigente = true;
    listarPublicados({
      ...filtros,
      search: search || undefined,
      page,
      limit: POR_PAGINA,
    })
      .then((r) => {
        if (!vigente) return;
        setResultado(r);
        setError(null);
      })
      .catch((e: unknown) => {
        if (vigente) {
          setError(
            e instanceof Error ? e.message : 'No se pudo cargar la biblioteca.'
          );
        }
      })
      .finally(
        () =>
          vigente && setRespondida(JSON.stringify({ filtros, search, page }))
      );
    return () => {
      vigente = false;
    };
  }, [filtros, search, page]);

  function filtrar(cambio: Filtros) {
    setFiltros((prev) => ({ ...prev, ...cambio }));
    setPage(1);
  }

  const filtrosActivos = [
    filtros.tipo,
    filtros.etiqueta,
    filtros.categoria,
  ].filter(Boolean).length;
  const hayFiltros = Boolean(
    filtros.tipo || filtros.etiqueta || filtros.categoria || search
  );

  return (
    <div
      data-modulo="biblioteca-legal"
      className="flex-1 w-full max-h-full overflow-hidden flex flex-col bg-gray-50/50"
    >
      <div className="flex-1 overflow-y-auto w-full p-3 sm:p-6 md:p-8 lg:p-10">
        <div className="max-w-6xl mx-auto">
          <h1 className="app-title text-center mb-3">Biblioteca Legal</h1>
          <p className="mx-auto mb-8 max-w-3xl text-center text-sm text-slate-600">
            Legislación, ordenanzas, sentencias, doctrina e instrumentos sobre
            contrataciones públicas, revisados y publicados por Universitas.
          </p>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 md:p-8">
            <div className="relative mb-6">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por título, palabra clave o resumen…"
                className="h-11 rounded-xl pl-9"
                aria-label="Buscar en la Biblioteca Legal"
              />
            </div>

            <Button
              variant="outline"
              className="mb-4 w-full lg:hidden"
              onClick={() => setVerFiltros(!verFiltros)}
              aria-expanded={verFiltros}
              aria-controls="filtros-biblioteca"
            >
              <SlidersHorizontal />
              {verFiltros ? 'Ocultar filtros' : 'Filtros'}
              {filtrosActivos > 0 && ` (${filtrosActivos})`}
            </Button>

            <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
              <aside
                id="filtros-biblioteca"
                className={cn(
                  'flex-col gap-6 lg:flex',
                  verFiltros ? 'flex' : 'hidden'
                )}
                aria-label="Filtros"
              >
                <GrupoFiltro titulo="Tipo de documento">
                  <OpcionFiltro
                    activa={!filtros.tipo}
                    onClick={() => filtrar({ tipo: undefined })}
                    texto="Todos"
                  />
                  {LISTA_TIPOS.map((t) => {
                    const n = opciones?.tipos[t.tipo] ?? 0;
                    if (!n && filtros.tipo !== t.tipo) return null;
                    return (
                      <OpcionFiltro
                        key={t.tipo}
                        activa={filtros.tipo === t.tipo}
                        onClick={() => filtrar({ tipo: t.tipo })}
                        texto={t.nombre}
                        conteo={n}
                      />
                    );
                  })}
                </GrupoFiltro>

                {opciones && opciones.categorias.length > 0 && (
                  <GrupoFiltro titulo="Categoría">
                    {opciones.categorias.map((c) => (
                      <OpcionFiltro
                        key={c.nombre}
                        activa={filtros.categoria === c.nombre}
                        onClick={() =>
                          filtrar({
                            categoria:
                              filtros.categoria === c.nombre
                                ? undefined
                                : c.nombre,
                          })
                        }
                        texto={c.nombre}
                        conteo={c.documentos}
                      />
                    ))}
                  </GrupoFiltro>
                )}

                {opciones && opciones.etiquetas.length > 0 && (
                  <GrupoFiltro titulo="Etiquetas">
                    <div className="flex flex-wrap gap-1.5">
                      {opciones.etiquetas.map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() =>
                            filtrar({
                              etiqueta:
                                filtros.etiqueta === e.slug
                                  ? undefined
                                  : e.slug,
                            })
                          }
                          aria-pressed={filtros.etiqueta === e.slug}
                          className={cn(
                            'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
                            filtros.etiqueta === e.slug
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          )}
                        >
                          {e.nombre}
                        </button>
                      ))}
                    </div>
                  </GrupoFiltro>
                )}
              </aside>

              <section
                className="flex min-w-0 flex-col gap-4"
                aria-busy={cargando}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
                  <span>
                    {resultado
                      ? `${resultado.total} documento${resultado.total === 1 ? '' : 's'}`
                      : 'Cargando…'}
                  </span>
                  {hayFiltros && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFiltros({});
                        setBusqueda('');
                        setPage(1);
                      }}
                    >
                      <X /> Quitar filtros
                    </Button>
                  )}
                </div>

                {error ? (
                  <Vacio icono={TriangleAlert} titulo={error} />
                ) : cargando && !resultado ? (
                  Array.from({ length: 4 }, (_, i) => (
                    <Skeleton key={i} className="h-32 w-full rounded-2xl" />
                  ))
                ) : resultado && resultado.data.length === 0 ? (
                  <Vacio
                    icono={BookOpen}
                    titulo={
                      hayFiltros
                        ? 'Ningún documento coincide con la búsqueda.'
                        : 'Todavía no hay documentos publicados.'
                    }
                  />
                ) : (
                  resultado?.data.map((doc) => (
                    <Tarjeta
                      key={doc.id}
                      doc={doc}
                      onVer={() => setAbierto(doc)}
                    />
                  ))
                )}

                {resultado && resultado.totalPages > 1 && (
                  <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      <ChevronLeft /> Anterior
                    </Button>
                    <span className="tabular-nums">
                      {page} de {resultado.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= resultado.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Siguiente <ChevronRight />
                    </Button>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </div>

      <DocumentoDialog documento={abierto} onClose={() => setAbierto(null)} />
    </div>
  );
}

function Tarjeta({
  doc,
  onVer,
}: {
  doc: DocumentoPublicado;
  onVer: () => void;
}) {
  const fecha = fechaDocumento(doc);
  const resumen =
    doc.indexacion.resumen_corto || doc.indexacion.resumen_descriptivo;
  return (
    <article className="rounded-2xl border border-slate-200 p-4 transition-shadow sm:p-5 hover:shadow-md">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="border-primary/30 text-primary">
          {nombreTipo(doc.tipo_documento)}
        </Badge>
        {fecha && <span className="text-xs text-slate-500">{fecha}</span>}
      </div>
      <h2 className="text-base leading-snug font-semibold text-slate-900">
        <button
          type="button"
          onClick={onVer}
          className="text-left hover:underline"
        >
          {doc.titulo}
        </button>
      </h2>
      {resumen && (
        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{resumen}</p>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {doc.indexacion.etiquetas.slice(0, 4).map((e) => (
            <Badge key={e.id} variant="secondary" className="font-normal">
              {e.nombre}
            </Badge>
          ))}
        </div>
        <Button size="sm" onClick={onVer}>
          <Eye /> Ver documento
        </Button>
      </div>
      {doc.publicado_at && (
        <p className="mt-3 text-xs text-slate-500">
          En la Biblioteca desde el {formatearFecha(doc.publicado_at)}
        </p>
      )}
    </article>
  );
}

function GrupoFiltro({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
        {titulo}
      </h3>
      <div className="flex flex-col gap-0.5">{children}</div>
    </div>
  );
}

function OpcionFiltro({
  activa,
  onClick,
  texto,
  conteo,
}: {
  activa: boolean;
  onClick: () => void;
  texto: string;
  conteo?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={cn(
        'flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors',
        activa
          ? 'bg-primary/10 font-semibold text-primary'
          : 'text-slate-700 hover:bg-slate-50'
      )}
    >
      <span>{texto}</span>
      {conteo !== undefined && (
        <span className="text-xs text-slate-500">{conteo}</span>
      )}
    </button>
  );
}

function Vacio({
  icono: Icono,
  titulo,
}: {
  icono: typeof BookOpen;
  titulo: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-200 px-6 py-14 text-center">
      <Icono className="size-8 text-slate-300" />
      <p className="text-sm text-slate-500">{titulo}</p>
    </div>
  );
}
