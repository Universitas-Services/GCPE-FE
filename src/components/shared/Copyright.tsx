import { UNIVERSITAS_SERVICES_URL } from '@/lib/contratarve';

/** Aviso de copyright de ContratarVE con enlace a Universitas Services. */
export function Copyright() {
  return (
    <p
      className="text-[7px] font-bold text-[#727272] leading-tight"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      © {new Date().getFullYear()} ContratarVE, por{' '}
      <a
        href={UNIVERSITAS_SERVICES_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="underline-offset-2 hover:underline"
      >
        Universitas Services
      </a>
    </p>
  );
}
