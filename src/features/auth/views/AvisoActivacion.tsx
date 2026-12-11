'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

// El backend redirige al login con ?activated=... tras abrir el enlace de
// activación del correo.
const AVISO_ID = 'aviso-activacion';

export function AvisoActivacion() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const estado = searchParams.get('activated');

  useEffect(() => {
    if (!estado) return;

    if (estado === 'true') {
      toast.success('Tu cuenta está activada', {
        id: AVISO_ID,
        description: 'Ya puedes iniciar sesión.',
      });
    } else if (estado === 'already') {
      toast.info('Tu cuenta ya estaba activada', {
        id: AVISO_ID,
        description: 'Inicia sesión con tu correo y contraseña.',
      });
    } else if (estado === 'expired') {
      toast.error('El enlace de activación venció o no es válido', {
        id: AVISO_ID,
        description:
          'Regístrate de nuevo con el mismo correo electrónico y te enviaremos un enlace nuevo.',
        duration: 15000,
        action: {
          label: 'Registrarme',
          onClick: () => router.push('/register'),
        },
      });
    } else {
      return;
    }

    // Quita el parámetro para que el aviso no vuelva a salir al recargar.
    window.history.replaceState(null, '', window.location.pathname);
  }, [estado, router]);

  return null;
}
