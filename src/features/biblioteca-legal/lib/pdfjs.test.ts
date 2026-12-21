// @vitest-environment node
import { existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { RECURSOS_PDFJS } from './pdfjs';

const require = createRequire(import.meta.url);
const pdfjsDist = path.dirname(require.resolve('pdfjs-dist/package.json'));

/** La carpeta de pdfjs-dist que se copia a `public/pdfjs/<carpeta>/`. */
function carpetaDe(url: string) {
  const partes = url.split('/').filter(Boolean);
  expect(partes[0]).toBe('pdfjs');
  return path.join(pdfjsDist, partes[1]);
}

describe('RECURSOS_PDFJS', () => {
  it('cada ruta corresponde a una carpeta que trae pdfjs-dist', () => {
    for (const url of [
      RECURSOS_PDFJS.wasmUrl,
      RECURSOS_PDFJS.standardFontDataUrl,
      RECURSOS_PDFJS.cMapUrl,
      RECURSOS_PDFJS.iccUrl,
    ]) {
      expect(url.endsWith('/')).toBe(true);
      expect(existsSync(carpetaDe(url))).toBe(true);
    }
  });

  it('incluye los decodificadores de las páginas escaneadas', () => {
    const wasm = readdirSync(carpetaDe(RECURSOS_PDFJS.wasmUrl));
    expect(wasm).toContain('jbig2.wasm');
    expect(wasm).toContain('openjpeg.wasm');
  });
});
