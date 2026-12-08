import { AcercaDeView } from '@/features/acerca-de';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Acerca de',
  description: 'Acerca de ContratarVE Express',
};

export default function AcercaDePage() {
  return <AcercaDeView />;
}
