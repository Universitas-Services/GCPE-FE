/**
 * Convierte un monto escrito en formato venezolano («1.500,50») al formato
 * que entiende la API («1500.50»). Los montos que ya vienen con punto
 * decimal («1500.50») se dejan igual.
 */
export function normalizarMonto(monto?: string): string | undefined {
  if (!monto) return monto;
  const limpio = monto.trim();
  if (limpio.includes(',')) {
    return limpio.replace(/\./g, '').replace(',', '.');
  }
  // «1.500» o «1.500.000»: puntos de miles sin decimales.
  if (/^\d{1,3}(\.\d{3})+$/.test(limpio)) {
    return limpio.replace(/\./g, '');
  }
  return limpio;
}
