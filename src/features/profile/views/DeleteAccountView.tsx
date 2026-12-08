'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Swal from 'sweetalert2';
import { useAuth } from '@/features/auth/context/AuthContext';
import { profileService } from '../services/profile.service';

export const DeleteAccountView = () => {
  const { logout } = useAuth();
  const [entiendo, setEntiendo] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // La casilla hace de confirmación: el botón solo se activa al marcarla.
  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await profileService.deleteAccount();
      await Swal.fire({
        title: 'Cuenta eliminada',
        text: 'Tu cuenta se eliminó correctamente.',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
      });
      logout();
    } catch (error: unknown) {
      let message = 'No pudimos eliminar tu cuenta. Inténtalo de nuevo.';
      if (error instanceof Error) {
        message =
          error.message === 'PROTECT'
            ? 'No se puede eliminar la cuenta porque tiene proveedores o reportes asociados.'
            : error.message || message;
      }
      await Swal.fire({
        title: 'No se eliminó la cuenta',
        text: message,
        icon: 'error',
        confirmButtonColor: '#d33',
      });
      setIsDeleting(false);
    }
  };

  return (
    <Card className="border-red-500 shadow-sm border mt-4 mx-4 mb-4">
      <CardHeader>
        <CardTitle className="text-xl text-red-600">Eliminar cuenta</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-slate-700">
        <div>
          <p>Si eliminas tu cuenta, se borrarán de forma permanente:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>tus datos personales y tu acceso a ContratarVE Express;</li>
            <li>los proveedores que registraste.</li>
          </ul>
        </div>
        <p>
          Los manuales y reportes que ya recibiste en tu correo no se borran.
        </p>
        <p className="font-semibold">Esta acción no se puede deshacer.</p>

        <label className="flex cursor-pointer items-start gap-2 border-t border-red-200 pt-4">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-red-600"
            checked={entiendo}
            onChange={(e) => setEntiendo(e.target.checked)}
            disabled={isDeleting}
          />
          <span>Entiendo que se borrarán mis datos y mis proveedores.</span>
        </label>

        <div className="flex justify-end">
          <Button
            onClick={handleDelete}
            disabled={!entiendo || isDeleting}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Eliminar mi cuenta
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
