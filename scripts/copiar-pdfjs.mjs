/**
 * Copia a `public/pdfjs/` los archivos que pdf.js descarga mientras dibuja un PDF:
 *  - `wasm/`: decodificadores de imágenes. Sin `jbig2.wasm`, las páginas escaneadas
 *    (Gacetas) salen en blanco.
 *  - `standard_fonts/`, `cmaps/` e `iccs/`: fuentes, textos en otros alfabetos y colores.
 *
 * Corre antes de `npm run dev` y `npm run build`, así la copia siempre es de la versión
 * instalada. La carpeta no se guarda en git.
 */
import { cpSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

export const CARPETAS_PDFJS = ['wasm', 'standard_fonts', 'cmaps', 'iccs'];

const require = createRequire(import.meta.url);
const origen = path.dirname(require.resolve('pdfjs-dist/package.json'));
const destino = path.resolve('public', 'pdfjs');

rmSync(destino, { recursive: true, force: true });
for (const carpeta of CARPETAS_PDFJS) {
  cpSync(path.join(origen, carpeta), path.join(destino, carpeta), {
    recursive: true,
  });
}
console.log(`pdf.js: ${CARPETAS_PDFJS.join(', ')} copiados a public/pdfjs`);
