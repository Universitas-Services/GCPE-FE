import { NextRequest, NextResponse } from 'next/server';
import { verifyServerSession } from '@/features/auth/services/session-check';

/**
 * Biblioteca Legal de Contrataciones Públicas (solo lectura).
 *
 * El navegador nunca habla con contrataciones-api: este Route Handler verifica la sesión de
 * Express y reenvía la consulta con la clave de servicio (`x-api-key`), que solo existe en el
 * servidor. Con esa clave el API entrega los PDF en línea y nunca enlaces de descarga.
 *
 * Variables (solo servidor): CONTRATACIONES_API_URL y BIBLIOTECA_CLAVE_EXPRESS.
 */

const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const RUTAS_PERMITIDAS = [
  /^$/, // listado
  /^filtros$/,
  new RegExp(`^${UUID}$`, 'i'),
  new RegExp(`^${UUID}/archivos/(principal|ocr|traducido)/contenido$`, 'i'),
];
const PARAMETROS = ['tipo', 'search', 'etiqueta', 'categoria', 'page', 'limit'];

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ ruta?: string[] }> }
) {
  const apiUrl = process.env.CONTRATACIONES_API_URL?.replace(/\/+$/, '');
  const clave = process.env.BIBLIOTECA_CLAVE_EXPRESS;
  if (!apiUrl || !clave) {
    console.error(
      '[Biblioteca] Faltan CONTRATACIONES_API_URL o BIBLIOTECA_CLAVE_EXPRESS'
    );
    return NextResponse.json(
      { message: 'La Biblioteca Legal no está disponible.' },
      { status: 503 }
    );
  }

  const sesion = await verifyServerSession();
  if (!sesion.valid) {
    return NextResponse.json({ message: 'Sesión expirada.' }, { status: 401 });
  }

  const { ruta = [] } = await params;
  const subruta = ruta.join('/');
  if (!RUTAS_PERMITIDAS.some((r) => r.test(subruta))) {
    return NextResponse.json({ message: 'No encontrado.' }, { status: 404 });
  }

  const query = new URLSearchParams();
  for (const nombre of PARAMETROS) {
    const valor = request.nextUrl.searchParams.get(nombre);
    if (valor) query.set(nombre, valor);
  }
  const qs = subruta === '' && query.size ? `?${query}` : '';
  const destino = `${apiUrl}/biblioteca-contrataciones/publicados${subruta ? `/${subruta}` : ''}${qs}`;

  let respuesta: Response;
  try {
    respuesta = await fetch(destino, {
      headers: { 'x-api-key': clave },
      cache: 'no-store',
    });
  } catch (error) {
    console.error('[Biblioteca] No se pudo conectar con el API:', error);
    return NextResponse.json(
      { message: 'No se pudo conectar con la Biblioteca Legal.' },
      { status: 502 }
    );
  }

  if (subruta.endsWith('/contenido') && respuesta.ok) {
    // El PDF pasa como flujo y se marca para mostrarse, no para guardarse.
    const cabeceras = new Headers({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    const largo = respuesta.headers.get('content-length');
    if (largo) cabeceras.set('Content-Length', largo);
    return new NextResponse(respuesta.body, {
      status: 200,
      headers: cabeceras,
    });
  }

  const cuerpo = await respuesta.json().catch(() => ({}));
  if (respuesta.status === 401 || respuesta.status === 403) {
    // Es la clave de servicio la que falló, no la sesión del usuario.
    console.error('[Biblioteca] El API rechazó la clave de servicio');
    return NextResponse.json(
      { message: 'La Biblioteca Legal no está disponible.' },
      { status: 503 }
    );
  }
  return NextResponse.json(cuerpo, {
    status: respuesta.status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
