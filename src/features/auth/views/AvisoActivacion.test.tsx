import { render } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { toast } from 'sonner';
import { AvisoActivacion } from './AvisoActivacion';

let parametros = new URLSearchParams();
const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => parametros,
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

describe('AvisoActivacion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, '', '/login');
  });

  function renderCon(activated?: string) {
    parametros = new URLSearchParams(activated ? { activated } : {});
    if (activated) {
      window.history.replaceState(null, '', `/login?activated=${activated}`);
    }
    render(<AvisoActivacion />);
  }

  it('avisa que la cuenta quedó activada', () => {
    renderCon('true');
    expect(toast.success).toHaveBeenCalledWith(
      'Tu cuenta está activada',
      expect.objectContaining({ description: 'Ya puedes iniciar sesión.' })
    );
    expect(window.location.search).toBe('');
  });

  it('avisa que la cuenta ya estaba activada', () => {
    renderCon('already');
    expect(toast.info).toHaveBeenCalledWith(
      'Tu cuenta ya estaba activada',
      expect.any(Object)
    );
  });

  it('explica qué hacer si el enlace venció y lleva al registro', () => {
    renderCon('expired');
    expect(toast.error).toHaveBeenCalledTimes(1);
    const [titulo, opciones] = vi.mocked(toast.error).mock.calls[0] as [
      string,
      {
        description: string;
        action: { label: string; onClick: () => void };
      },
    ];
    expect(titulo).toBe('El enlace de activación venció o no es válido');
    expect(opciones.description).toContain('Regístrate de nuevo');
    expect(opciones.action.label).toBe('Registrarme');
    opciones.action.onClick();
    expect(mockPush).toHaveBeenCalledWith('/register');
    expect(window.location.search).toBe('');
  });

  it('no muestra nada sin el parámetro o con un valor desconocido', () => {
    renderCon();
    renderCon('otro');
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.info).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
  });
});
