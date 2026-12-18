import { BibliotecaLegalView } from '@/features/biblioteca-legal';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Biblioteca Legal',
  description: 'Biblioteca Legal de Contrataciones Públicas de Universitas.',
};

export default function BibliotecaLegalPage() {
  return <BibliotecaLegalView />;
}
