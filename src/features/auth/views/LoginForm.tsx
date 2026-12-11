'use client';

import { Suspense, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
import Link from 'next/link';

// Imports de UI y Contexto
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AvisoActivacion } from './AvisoActivacion';

// 1. Esquema de validación actualizado a "username"
const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, { message: 'El correo electrónico es obligatorio' }),
  password: z.string().min(1, { message: 'La contraseña es obligatoria' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const { login } = useAuth();
  const [globalError, setGlobalError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '', // Ahora usamos username
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setGlobalError('');
    try {
      // Nota: Asegúrate de que tu auth.service.ts espere { username, password }
      // y no { email, password }
      await login(data as any);
    } catch (err: any) {
      setGlobalError(
        err.message || 'Credenciales inválidas. Inténtalo de nuevo.'
      );
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row">
      {/* Aviso tras abrir el enlace de activación del correo */}
      <Suspense fallback={null}>
        <AvisoActivacion />
      </Suspense>
      {/* Left Side - Gray Background */}
      <div className="hidden lg:flex flex-col items-center justify-center bg-[#C1C3C8] p-10 lg:w-1/2 lg:px-20">
        <div className="flex flex-col items-center space-y-4 text-center">
          <div className="relative w-full max-w-lg animate-in fade-in zoom-in duration-700">
            <Image
              src="/img_app/contratarve-express-horizontal.svg"
              alt="ContratarVE Express"
              width={480}
              height={73}
              className="mx-auto h-auto w-full max-w-[480px]"
              priority
            />
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex flex-1 flex-col items-center justify-center bg-[#E8EDF2] p-6 lg:py-8 lg:px-20">
        <div className="w-full max-w-md space-y-5">
          <div className="flex flex-col items-center space-y-2 text-center">
            <div className="mb-2">
              <Image
                src="/img_app/contratarve-express-simbolo.svg"
                alt="ContratarVE Express"
                width={48}
                height={48}
                className="h-12 w-12"
              />
            </div>
            <h1 className="app-title">Bienvenido</h1>
            <p className="text-sm text-[#66686A] mt-2">
              Ingresa tus credenciales para acceder
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Campo Usuario (Modificado) */}
            <div className="space-y-2">
              <Label htmlFor="username" className="text-gray-700">
                Correo electrónico
              </Label>
              <Input
                id="username"
                type="text"
                // Sin esto, el teclado del móvil pone la primera letra en
                // mayúscula y el correo no coincide con el registrado.
                inputMode="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoComplete="username"
                placeholder="Ingresa tu correo electrónico"
                className={`bg-white border-gray-200 ${errors.username ? 'border-red-500' : ''}`}
                {...register('username')}
              />
              {errors.username && (
                <p className="text-sm text-red-500">
                  {errors.username.message}
                </p>
              )}
            </div>

            {/* Campo Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-700">
                Contraseña
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Ingresa tu contraseña"
                  className={`bg-white border-gray-200 pr-10 ${errors.password ? 'border-red-500' : ''}`}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end">
              <Link
                href="/recovery"
                className="text-sm font-medium text-[#008CBA] hover:text-[#005282]"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            {globalError && (
              <div className="p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-md text-center">
                {globalError}
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full text-white py-6 text-lg shadow-sm disabled:opacity-50"
              variant="default"
            >
              {isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full bg-gray-300" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#E8EDF2] px-2 text-gray-500">O</span>
            </div>
          </div>

          <div className="mt-4 text-center text-sm text-gray-500">
            ¿No tienes cuenta?{' '}
            <Link
              href="/register"
              className="font-bold text-[#0091B2] hover:text-[#005282]"
            >
              Regístrate aquí
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
