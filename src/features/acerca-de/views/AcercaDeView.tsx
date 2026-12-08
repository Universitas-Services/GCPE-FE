import React from 'react';
import Image from 'next/image';
import { IoLogoWhatsapp } from 'react-icons/io5';
import { Button } from '@/components/ui/button';
import { CONTRATARVE_PRO_WHATSAPP_URL } from '@/lib/contratarve';

export function AcercaDeView() {
  return (
    <div className="w-full max-w-4xl mx-auto py-8">
      <div className="bg-white rounded-[20px] shadow-sm p-8 md:p-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-10">
          <div className="flex-shrink-0">
            <Image
              src="/img_app/contratarve-express-simbolo.svg"
              alt="ContratarVE Express"
              width={100}
              height={100}
              className="object-contain"
              priority
            />
          </div>
          <div className="flex flex-col justify-center mt-2 md:mt-0">
            <h1 className="font-['Inter'] font-bold text-[26px] leading-[1.2] text-[#005282]">
              ContratarVE Express
            </h1>
            <p className="font-['Inter'] italic text-gray-500 text-[16px] mt-1">
              por Universitas
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="font-['Inter'] font-normal text-[15px] text-[#000000] leading-relaxed space-y-6">
          <p>
            ContratarVE Express es la versión gratuita de ContratarVE, la
            plataforma que acompaña a los servidores públicos en la
            sustanciación de sus contrataciones conforme a la Ley de
            Contrataciones Públicas. Detrás de ella está el equipo
            multidisciplinario de Universitas, con más de 25 años de experiencia
            en contrataciones públicas.
          </p>

          <p>
            Las contrataciones públicas exigen requisitos, plazos y actos
            precisos, y quien las sustancia responde por ellas en lo penal, lo
            civil y lo administrativo. Por eso creamos ContratarVE Express: para
            que pruebes sin costo tres herramientas para el concurso abierto de
            bienes (acto único, apertura única): el manual de procedimientos, el
            registro de proveedores y el compliance de expediente.
          </p>

          <div className="mt-8">
            <h3 className="font-['Inter'] font-bold text-[18px] text-[#005282] mb-4">
              ¿Por qué usar ContratarVE Express?
            </h3>
            <ul className="space-y-3 list-disc pl-5">
              <li>
                <strong className="font-bold">Seguridad:</strong> te guía paso a
                paso para reducir los errores en la formación de tus
                expedientes.
              </li>
              <li>
                <strong className="font-bold">Conocimiento:</strong> pone a tu
                alcance el criterio de expertos en contrataciones públicas y te
                entrega tu manual de procedimientos en minutos.
              </li>
              <li>
                <strong className="font-bold">Transparencia:</strong> te ayuda a
                ordenar tus procesos bajo los principios de economía, honestidad
                y eficiencia que exige la ley.
              </li>
            </ul>
          </div>

          <div className="bg-[#f8fafc] border-l-4 border-[#009bda] p-6 rounded-r-lg my-8 space-y-4">
            <h3 className="font-bold">
              Lleva tu gestión al siguiente nivel con ContratarVE Pro
            </h3>
            <p className="m-0">
              ContratarVE Express te permite probar funciones básicas para el
              concurso abierto de bienes. ContratarVE Pro acompaña a tu
              institución en todo el expediente, desde las actividades previas
              hasta el contrato: los datos que cargas una vez se reutilizan
              hasta el final, el cronograma respeta los plazos mínimos y tu
              equipo trabaja en un mismo lugar. En los primeros meses, nuestros
              expertos te acompañan en la implementación.
            </p>
            <Button
              asChild
              className="bg-[#0097b2] hover:bg-[#008299] text-white font-semibold"
            >
              <a
                href={CONTRATARVE_PRO_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IoLogoWhatsapp className="mr-2 h-5 w-5" />
                Solicitar ContratarVE Pro
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
