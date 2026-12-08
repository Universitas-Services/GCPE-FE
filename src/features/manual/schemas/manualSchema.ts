import { z } from 'zod';

export const manualSchema = z.object({
  correo_electronico_manual: z
    .string()
    .min(1, 'El correo electrónico es obligatorio')
    .email('Escribe un correo electrónico válido.'),
  nombre_institucion_ente: z
    .string()
    .min(1, 'El nombre de la institución, ente u órgano es obligatorio'),
  siglas_institucion_ente: z.string().min(1, 'Las siglas son obligatorias'),
  nombre_unidad_admin_financiera: z
    .string()
    .min(
      1,
      'El nombre de la unidad administrativa y financiera es obligatorio'
    ),
  nombre_unidad_sistemas_tecnologia: z
    .string()
    .min(1, 'El nombre de la unidad de sistemas y tecnología es obligatorio'),
});

export type ManualFormSchema = z.infer<typeof manualSchema>;
