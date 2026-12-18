import { BibliotecaLegalView } from '@/features/biblioteca-legal';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Biblioteca Legal',
  description: 'Biblioteca Legal de Contrataciones Públicas de Universitas.',
};

/** La misma consulta que ven los usuarios; el admin además descarga los PDF. */
export default function AdminBibliotecaLegalPage() {
  return <BibliotecaLegalView />;
}
