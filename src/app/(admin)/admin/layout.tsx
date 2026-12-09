import type { Metadata } from 'next';
import { TooltipProvider } from '@/components/ui/tooltip';

import { AdminProvider } from '@/features/admin/context/AdminContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'Panel administrativo',
  description: 'Panel administrativo de ContratarVE Express',
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // La fuente Inter la carga el layout raíz (fuente variable, pesos 100–900);
  // no se vuelve a cargar aquí.
  return (
    <div className="min-h-full flex flex-col font-sans h-full antialiased">
      <AdminProvider>
        <TooltipProvider>{children}</TooltipProvider>
      </AdminProvider>
    </div>
  );
}
