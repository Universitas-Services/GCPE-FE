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

/** El PDF como bytes, para dibujarlo con pdf.js (Express no entrega enlaces). */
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

/** Nombre del archivo que manda el servidor en Content-Disposition. */
function nombreDe(cabecera: string | null, porDefecto: string): string {
  const utf8 = cabecera?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  if (utf8) {
    try {
      return decodeURIComponent(utf8);
    } catch {
      // nombre mal codificado: se usa el simple o el de por defecto
    }
  }
  return cabecera?.match(/filename="?([^";]+)"?/i)?.[1] ?? porDefecto;
}

/**
 * Descarga el PDF (solo admin de Express: el API responde 403 a los demás). Se pide con
 * fetchApi para que una sesión vencida se renueve sola, y se guarda desde el navegador.
 */
export async function descargarPdf(
  id: string,
  clave: ClaveArchivo,
  porDefecto: string
): Promise<void> {
  const respuesta = await fetchApi(
    `/api/biblioteca/${id}/archivos/${clave}/contenido?descarga=true`
  );
  if (!respuesta.ok) {
    const cuerpo = (await respuesta.json().catch(() => ({}))) as {
      message?: string;
    };
    throw new Error(cuerpo.message || 'No se pudo descargar el documento.');
  }
  const blob = await respuesta.blob();
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreDe(
    respuesta.headers.get('content-disposition'),
    porDefecto
  );
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
