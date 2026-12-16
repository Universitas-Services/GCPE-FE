import { DEFINICIONES_TIPO } from './camposPorTipo';
import type { DocumentoPublicado, ValorCampo } from './tipos';

const formato = new Intl.DateTimeFormat('es-VE', { dateStyle: 'long' });

export function formatearFecha(iso: string | null | undefined): string {
  if (!iso) return '';
  // Las fechas sin hora (AAAA-MM-DD) se leen en hora local para no correrse un día.
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(iso)
    ? new Date(`${iso}T00:00:00`)
    : new Date(iso);
  return Number.isNaN(fecha.getTime()) ? iso : formato.format(fecha);
}

/** Fecha principal del documento (publicación en gaceta, sentencia, adopción…). */
export function fechaDocumento(doc: DocumentoPublicado): string {
  const campo = DEFINICIONES_TIPO[doc.tipo_documento].campos.find(
    (c) =>
      c.tipo === 'fecha' &&
      typeof doc.campos[c.clave] === 'string' &&
      doc.campos[c.clave]
  );
  return campo
    ? `${campo.etiqueta}: ${formatearFecha(String(doc.campos[campo.clave]))}`
    : '';
}

export function mostrarValor(
  valor: ValorCampo | undefined,
  esFecha: boolean
): string {
  if (valor === null || valor === undefined || valor === '') return '';
  if (Array.isArray(valor)) return valor.join(', ');
  if (typeof valor === 'boolean') return valor ? 'Sí' : 'No';
  if (esFecha && typeof valor === 'string') return formatearFecha(valor);
  return String(valor);
}
