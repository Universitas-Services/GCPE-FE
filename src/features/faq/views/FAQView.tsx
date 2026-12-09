'use client';

import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  CONTRATARVE_CONTACT_EMAIL,
  CONTRATARVE_PRO_WHATSAPP_URL,
} from '@/lib/contratarve';

interface FAQQuestion {
  question: string;
  answer: React.ReactNode;
}

interface FAQCategory {
  id: string;
  title: string;
  questions: FAQQuestion[];
}

const LINK_CLASS = 'text-[#005282] underline underline-offset-2';

const faqItems: FAQCategory[] = [
  {
    id: 'item-1',
    title: 'Preguntas generales',
    questions: [
      {
        question: '¿Qué es ContratarVE Express?',
        answer:
          'Es la versión gratuita de ContratarVE, la plataforma de Universitas para que los servidores públicos sustancien sus contrataciones conforme a la Ley de Contrataciones Públicas. Con ContratarVE Express generas un manual de procedimientos de demostración, llevas un registro básico de tus proveedores y revisas el cumplimiento de un expediente de concurso abierto.',
      },
      {
        question:
          '¿ContratarVE Express sustituye el criterio legal de mi institución?',
        answer:
          'No. ContratarVE Express te guía y automatiza parte del trabajo, pero la validación de los actos y la responsabilidad final siguen siendo de las unidades usuarias y contratantes de tu institución, como lo establece la ley.',
      },
    ],
  },
  {
    id: 'item-2',
    title: 'Cuentas y versiones',
    questions: [
      {
        question: '¿Qué incluye ContratarVE Express?',
        answer: (
          <>
            <p>
              Tres herramientas gratuitas para el concurso abierto de bienes
              (acto único, apertura única):
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <strong>Manual de procedimientos:</strong> generas un manual de
                demostración con los datos de tu institución y lo recibes en tu
                correo.
              </li>
              <li>
                <strong>Registro de proveedores:</strong> registras a tus
                proveedores y los consultas en un listado simple dentro de la
                plataforma.
              </li>
              <li>
                <strong>Compliance de expediente:</strong> respondes las
                preguntas de cumplimiento de un expediente y recibes en tu
                correo un reporte de hallazgos.
              </li>
            </ul>
          </>
        ),
      },
      {
        question: '¿Cómo obtengo ContratarVE Pro para mi institución?',
        answer: (
          <p>
            ContratarVE Pro lleva todo el expediente de tu ente en una sola
            plataforma, desde las actividades previas hasta el contrato, en
            todas las modalidades: concurso abierto, concurso cerrado, consulta
            de precios, contratación directa y modalidades excluidas. Genera los
            documentos de cada fase con los datos que cargas una sola vez, y en
            los primeros meses te acompañan especialistas de Universitas con más
            de 25 años de experiencia en contrataciones públicas.{' '}
            <a
              href={CONTRATARVE_PRO_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_CLASS}
            >
              Escríbenos por WhatsApp
            </a>{' '}
            para agendar una demo y recibir un presupuesto.
          </p>
        ),
      },
    ],
  },
  {
    id: 'item-3',
    title: 'Funcionalidades y uso',
    questions: [
      {
        question:
          '¿Puedo trabajar otras modalidades de contratación en ContratarVE Express?',
        answer:
          'No. ContratarVE Express solo trabaja con el concurso abierto de bienes (acto único, apertura única). Las demás modalidades (concurso cerrado, consulta de precios, contratación directa y modalidades excluidas) están en ContratarVE Pro.',
      },
      {
        question: '¿Cómo recibo el manual de procedimientos que generé?',
        answer:
          'Cuando completas el formulario, ContratarVE Express genera el manual en PDF y lo envía al correo electrónico que indicaste. Llega en pocos minutos. Si no lo ves en tu bandeja de entrada, revisa la carpeta de spam.',
      },
    ],
  },
  {
    id: 'item-4',
    title: 'Datos y seguridad',
    questions: [
      {
        question: '¿Están protegidos mis datos y los de mis proveedores?',
        answer:
          'Sí. Protegemos con protocolos de seguridad la información que registras en ContratarVE Express.',
      },
    ],
  },
  {
    id: 'item-5',
    title: 'Soporte y contacto',
    questions: [
      {
        question: '¿Dónde reporto un error o hago una sugerencia?',
        answer: (
          <p>
            Escríbenos a{' '}
            <a
              href={`mailto:${CONTRATARVE_CONTACT_EMAIL}`}
              className={LINK_CLASS}
            >
              {CONTRATARVE_CONTACT_EMAIL}
            </a>
            . Tus comentarios nos ayudan a mejorar ContratarVE Express.
          </p>
        ),
      },
    ],
  },
];

export const FAQView: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#E8EDF2] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="app-title text-center mb-10 mt-6">
          Preguntas frecuentes
        </h1>

        <div className="space-y-4">
          <Accordion type="single" collapsible className="w-full space-y-4">
            {faqItems.map((item) => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="bg-white border-0 rounded-md shadow-sm overflow-hidden"
              >
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-gray-50 text-[#14476F] font-semibold text-sm transition-colors text-left data-[state=open]:border-b data-[state=open]:border-gray-100">
                  {item.title}
                </AccordionTrigger>
                <AccordionContent className="px-6 py-4 bg-white border-t border-gray-50">
                  <div className="space-y-6">
                    {item.questions.map((q, idx) => (
                      <div key={idx} className="space-y-2">
                        <h4 className="faq-question-title">{q.question}</h4>
                        <div className="faq-question-text">{q.answer}</div>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
};
