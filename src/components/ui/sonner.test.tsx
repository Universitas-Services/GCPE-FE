import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { toast } from 'sonner';
import { Toaster } from './sonner';

describe('Toaster', () => {
  const matchMediaOriginal = window.matchMedia;

  beforeEach(() => {
    // Simula un equipo con el tema oscuro del sistema activado.
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('dark'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
  });

  it('usa el tema claro aunque el sistema esté en modo oscuro', async () => {
    render(<Toaster richColors />);

    act(() => {
      toast.success('¡Reporte enviado!', { description: 'Texto del aviso' });
    });

    expect(await screen.findByText('¡Reporte enviado!')).toBeInTheDocument();
    const contenedor = document.querySelector('[data-sonner-toaster]');
    expect(contenedor).toHaveAttribute('data-sonner-theme', 'light');
  });
});
