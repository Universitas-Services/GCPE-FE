import { AboutUsView } from '@/features/about-us';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Formación',
  description: 'Cursos, jornadas y espacios de formación de Universitas.',
};

export default function FormacionPage() {
  return <AboutUsView />;
}
