/**
 * Dónde encuentra pdf.js, en el navegador, los archivos que necesita para dibujar un PDF.
 * `scripts/copiar-pdfjs.mjs` los copia a `public/pdfjs/` antes de cada `dev` y `build`.
 *
 * Sin `wasmUrl`, pdf.js no puede abrir las imágenes JBIG2 y JPX de los documentos escaneados
 * (como las Gacetas) y las páginas salen en blanco.
 */
export const RECURSOS_PDFJS = {
  wasmUrl: '/pdfjs/wasm/',
  standardFontDataUrl: '/pdfjs/standard_fonts/',
  cMapUrl: '/pdfjs/cmaps/',
  cMapPacked: true,
  iccUrl: '/pdfjs/iccs/',
} as const;
