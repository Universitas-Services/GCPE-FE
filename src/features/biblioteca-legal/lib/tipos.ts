/**
 * Biblioteca Legal de Contrataciones Públicas (curaduría de documentos).
 *
 * Los nombres de campo son los de contrataciones-api (`/biblioteca-contrataciones`), que a su vez
 * siguen la especificación funcional ("Documentación Biblioteca Contrataciones Públicas").
 */

export const ESTADOS_FLUJO = [
  'borrador',
  'pendiente_aprobacion',
  'observado',
  'publicado',
  'despublicado',
] as const;
export type EstadoFlujo = (typeof ESTADOS_FLUJO)[number];

export const TIPOS_DOCUMENTO = [
  'legislacion',
  'legislacion_internacional',
  'ordenanza',
  'instrumento_internacional',
  'sentencia',
  'sentencia_internacional',
  'doctrina_administrativa',
  'doctrina',
  'otro',
] as const;
export type TipoDocumento = (typeof TIPOS_DOCUMENTO)[number];

export const ACCIONES_HISTORIAL = [
  'creado',
  'editado',
  'enviado_revision',
  'aprobado',
  'rechazado',
  'publicado',
  'despublicado',
] as const;
export type AccionHistorial = (typeof ACCIONES_HISTORIAL)[number];

export type RolBiblioteca = 'curador' | 'revisor';

/** Valor de un campo de parametrización o indexación. */
export type ValorCampo = string | string[] | number | boolean | null;

export interface ArchivoDocumento {
  nombre: string;
  tamano: number; // bytes
  tipoMime: string;
  subidoEn: string;
}

export type ClaveArchivo = 'principal' | 'ocr' | 'traducido';

export interface UsuarioResumen {
  id: string;
  nombre: string;
  rol: RolBiblioteca;
}

export interface IndexacionDocumento {
  tema_principal: string;
  otros_temas: string[];
  categorias: string[];
  /** Ids del catálogo de etiquetas. */
  etiquetas: string[];
  resumen_descriptivo: string;
  resumen_corto: string;
  palabra_clave: string;
}

export interface DocumentoBiblioteca {
  id: string;
  tipo_documento: TipoDocumento;
  estado_flujo: EstadoFlujo;
  version: number;
  /** Título íntegro o equivalente; se calcula a partir de los campos del tipo. */
  titulo: string;
  /** Campos propios del macrotipo (bloque «Parametrización»). */
  campos: Record<string, ValorCampo>;
  indexacion: IndexacionDocumento;
  /** «No legible»: el PDF principal es solo imagen y exige el PDF OCR. */
  no_legible: boolean;
  /** Con «No legible»: si el PDF OCR que se adjuntó quedó legible. */
  legible_ocr: boolean | null;
  archivos: Partial<Record<ClaveArchivo, ArchivoDocumento>>;
  /** Motivo del último rechazo (visible en Correcciones pendientes). */
  motivo_rechazo: string | null;
  /** Motivo con el que el revisor retiró el documento publicado. */
  motivo_despublicacion: string | null;
  despublicado_at: string | null;
  /** Los PDF de un despublicado se borran pasado el plazo de la carpeta «ocultos». */
  archivos_eliminados_at: string | null;
  creado_por: UsuarioResumen;
  actualizado_por: UsuarioResumen;
  created_at: string;
  updated_at: string;
  publicado_at: string | null;
}

export interface CambioCampo {
  campo: string;
  antes: unknown;
  despues: unknown;
}

export interface EventoHistorial {
  id: string;
  documento_id: string;
  version: number;
  accion: AccionHistorial;
  estado_anterior: EstadoFlujo | null;
  estado_nuevo: EstadoFlujo;
  motivo: string | null;
  cambios: CambioCampo[];
  usuario: UsuarioResumen;
  created_at: string;
}

export interface Etiqueta {
  id: string;
  nombre: string;
  slug: string;
  activa: boolean;
  documentos: number;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Peticiones y respuestas (forma de los endpoints sugeridos en la especificación)
// ---------------------------------------------------------------------------

/** POST /documentos · PUT /documentos/:id */
export interface GuardarDocumentoPayload {
  tipo_documento: TipoDocumento;
  campos: Record<string, ValorCampo>;
  indexacion: IndexacionDocumento;
  no_legible: boolean;
  legible_ocr?: boolean | null;
  /** Obligatorio al editar un documento ya enviado o publicado. */
  motivo?: string;
}

export interface ListarDocumentosQuery {
  estado?: EstadoFlujo;
  tipo?: TipoDocumento;
  search?: string;
  page?: number;
  limit?: number;
}

export interface Paginado<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ListarEtiquetasQuery {
  search?: string;
  page?: number;
  limit?: number;
}

/** GET /dashboard */
export interface DashboardBiblioteca {
  conteos: Record<EstadoFlujo, number>;
  /** Curador: observados propios. Revisor: pendientes de aprobación. */
  pendientesAccion: number;
  porTipo: Partial<Record<TipoDocumento, number>>;
  actividadReciente: (EventoHistorial & { titulo: string })[];
}

/** GET /documentos/:id/archivos/:clave/url: enlace firmado y temporal al PDF. */
export interface EnlaceArchivo {
  url: string;
  expira_en: string;
}

export interface OpcionCatalogo {
  valor: string;
  /** Agregada por un usuario con «[+] Agregar». */
  personalizada?: boolean;
}

export const CATALOGOS = [
  'tipo_instrumento',
  'tipo_corte',
  'paises',
  'ente_emisor_ordenanza',
  'tribunales',
  'tipo_doctrina_administrativa',
  'tipo_doctrina',
  'categorias',
  'idiomas',
] as const;
export type NombreCatalogo = (typeof CATALOGOS)[number];

// ---------------------------------------------------------------------------
// Consulta de publicados (GCP Pro y Express): `/biblioteca-contrataciones/publicados`
// ---------------------------------------------------------------------------

export interface EtiquetaPublicada {
  id: string;
  nombre: string;
  slug: string;
}

/** Documento publicado, sin datos de curaduría (autores, historial, motivos). */
export interface DocumentoPublicado {
  id: string;
  tipo_documento: TipoDocumento;
  titulo: string;
  titulo_corto: string;
  version: number;
  campos: Record<string, ValorCampo>;
  indexacion: Omit<IndexacionDocumento, 'etiquetas'> & {
    etiquetas: EtiquetaPublicada[];
  };
  no_legible: boolean;
  archivos: Partial<Record<ClaveArchivo, { nombre: string; tamano: number }>>;
  publicado_at: string | null;
}

export interface ListarPublicadosQuery {
  tipo?: TipoDocumento;
  search?: string;
  /** Slug de la etiqueta. */
  etiqueta?: string;
  categoria?: string;
  page?: number;
  limit?: number;
}

/** GET /publicados/filtros: opciones con el número de documentos publicados. */
export interface FiltrosBiblioteca {
  tipos: Partial<Record<TipoDocumento, number>>;
  etiquetas: (EtiquetaPublicada & { documentos: number })[];
  categorias: { nombre: string; documentos: number }[];
}
