import { RegisterView } from '@/features/auth/views/RegisterView';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Registro',
  description: 'Crea tu cuenta en ContratarVE Express',
};

export default function RegisterPage() {
  return <RegisterView />;
}
