import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Biblioteca Legal de Contrataciones Públicas.
 *
 * El navegador nunca habla con contrataciones-api: este Route Handler reenvía la consulta con
 * dos cabeceras que solo existen en el servidor:
 *  - `x-api-key`: la clave de servicio de Express.
 *  - `x-sesion-express`: el token del usuario (cookie httpOnly). El API lo comprueba con el
 *    backend de Express (`/api/me`), así que una sesión falsa o vencida nunca pasa, aunque el
 *    backend de Express no responda.
 * El usuario común solo ve el PDF; el admin (is_staff e is_superuser) además lo descarga. Quien
 * decide es el API: este servidor nunca entrega enlaces, solo pasa el PDF.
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

  const token = (await cookies()).get('accessToken')?.value;
  if (!token) {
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
  const esContenido = subruta.endsWith('/contenido');
  const descarga =
    esContenido && request.nextUrl.searchParams.get('descarga') === 'true';
  const qs = descarga
    ? '?descarga=true'
    : subruta === '' && query.size
      ? `?${query}`
      : '';
  const destino = `${apiUrl}/biblioteca-contrataciones/publicados${subruta ? `/${subruta}` : ''}${qs}`;

  let respuesta: Response;
  try {
    respuesta = await fetch(destino, {
      headers: { 'x-api-key': clave, 'x-sesion-express': token },
      cache: 'no-store',
    });
  } catch (error) {
    console.error('[Biblioteca] No se pudo conectar con el API:', error);
    return NextResponse.json(
      { message: 'No se pudo conectar con la Biblioteca Legal.' },
      { status: 502 }
    );
  }

  if (esContenido && respuesta.ok) {
    // El PDF pasa como flujo. Para ver se marca «inline»; para descargar (solo si el API lo
    // permitió) se respeta el nombre que manda el API.
    const cabeceras = new Headers({
      'Content-Type': 'application/pdf',
      'Content-Disposition': descarga
        ? (respuesta.headers.get('content-disposition') ?? 'attachment')
        : 'inline',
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

  const cuerpo = (await respuesta.json().catch(() => ({}))) as {
    message?: unknown;
  };
  if (respuesta.status === 401) {
    if (cuerpo.message === 'Clave de servicio inválida.') {
      console.error('[Biblioteca] El API rechazó la clave de servicio');
      return NextResponse.json(
        { message: 'La Biblioteca Legal no está disponible.' },
        { status: 503 }
      );
    }
    // La sesión del usuario: el cliente renueva el token y reintenta.
    return NextResponse.json({ message: 'Sesión expirada.' }, { status: 401 });
  }
  return NextResponse.json(cuerpo, {
    status: respuesta.status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
