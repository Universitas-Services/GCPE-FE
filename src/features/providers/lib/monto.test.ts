import { describe, expect, it } from 'vitest';
import { normalizarMonto } from './monto';

describe('normalizarMonto', () => {
  it('convierte el formato venezolano', () => {
    expect(normalizarMonto('1.500,50')).toBe('1500.50');
    expect(normalizarMonto('0,00')).toBe('0.00');
    expect(normalizarMonto('1.500.000')).toBe('1500000');
  });

  it('deja igual los montos con punto decimal', () => {
    expect(normalizarMonto('1500.50')).toBe('1500.50');
    expect(normalizarMonto('1000')).toBe('1000');
  });

  it('respeta el valor vacío', () => {
    expect(normalizarMonto(undefined)).toBeUndefined();
    expect(normalizarMonto('')).toBe('');
  });
});
