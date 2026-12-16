import { fetchApi } from '@/lib/api-client';
import type {
  ClaveArchivo,
  DocumentoPublicado,
  FiltrosBiblioteca,
  ListarPublicadosQuery,
  Paginado,
} from '../lib/tipos';

/** Consulta de la Biblioteca Legal a través del servidor de Express (`/api/biblioteca`). */

async function leer<T>(ruta: string, fallback: string): Promise<T> {
  const respuesta = await fetchApi(ruta);
  if (!respuesta.ok) {
    const cuerpo = (await respuesta.json().catch(() => ({}))) as {
      message?: string | string[];
    };
    const mensaje = Array.isArray(cuerpo.message)
      ? cuerpo.message.join(' ')
      : cuerpo.message;
    throw new Error(mensaje || fallback);
  }
  return respuesta.json() as Promise<T>;
}

export function listarPublicados(
  params: ListarPublicadosQuery = {}
): Promise<Paginado<DocumentoPublicado>> {
  const qs = new URLSearchParams();
  for (const [clave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== '') qs.set(clave, String(valor));
  }
  const texto = qs.toString();
  return leer(
    `/api/biblioteca${texto ? `?${texto}` : ''}`,
    'No se pudo cargar la Biblioteca Legal.'
  );
}

export function obtenerFiltros(): Promise<FiltrosBiblioteca> {
  return leer('/api/biblioteca/filtros', 'No se pudieron cargar los filtros.');
}

/** El PDF como bytes, para dibujarlo con pdf.js (Express no entrega enlaces de descarga). */
export async function obtenerPdf(
  id: string,
  clave: ClaveArchivo
): Promise<ArrayBuffer> {
  const respuesta = await fetchApi(
    `/api/biblioteca/${id}/archivos/${clave}/contenido`
  );
  if (!respuesta.ok) throw new Error('No se pudo cargar el documento.');
  return respuesta.arrayBuffer();
}
