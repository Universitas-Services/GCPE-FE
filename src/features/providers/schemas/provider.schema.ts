import { z } from 'zod';

export const providerSchema = z.object({
  correo_proveedor: z
    .string({ message: 'El correo electrónico es obligatorio' })
    .email('Correo electrónico inválido'),
  nombre_proveedor: z
    .string({ message: 'El nombre o razón social es obligatorio' })
    .min(1, 'El nombre o razón social es obligatorio'),
  rif_proveedor: z
    .string({ message: 'El RIF es obligatorio' })
    .regex(/^[KVJEG]-\d{8}-\d$/, 'Formato de RIF inválido (Ej: J-12345678-9)'),
  tipo_persona: z.enum(['Natural', 'Juridica'], {
    message: 'El tipo de persona es obligatorio',
  }),
  tipo_entidad_juridica: z.string().optional(),
  estado: z
    .string({ message: 'El estado es obligatorio' })
    .min(1, 'El estado es obligatorio'),
  municipio: z
    .string({ message: 'El municipio es obligatorio' })
    .min(1, 'El municipio es obligatorio'),
  parroquia: z
    .string({ message: 'La parroquia es obligatoria' })
    .min(1, 'La parroquia es obligatoria'),
  direccion_fiscal: z
    .string({ message: 'La dirección fiscal es obligatoria' })
    .min(1, 'La dirección fiscal es obligatoria'),
  telefono_proveedor: z
    .string({ message: 'El teléfono es obligatorio' })
    .min(10, 'El teléfono debe tener mínimo 10 dígitos')
    .max(11, 'El teléfono no debe exceder 11 dígitos'),
  nombre_rep_legal: z
    .string({ message: 'El nombre del representante legal es obligatorio' })
    .min(1, 'El nombre del representante legal es obligatorio'),
  cedula_rep_legal: z
    .string({ message: 'La cédula es obligatoria' })
    .regex(/^[VE]-\d{1,8}(\.\d{3})?(\.\d{3})?$/, 'Formato de cédula inválido'),

  // Step 2
  tiene_rnc: z.boolean({ message: 'Este campo es obligatorio' }),
  tiene_solvencia_laboral: z.boolean({ message: 'Este campo es obligatorio' }),
  tiene_licencia_municipal: z.boolean({ message: 'Este campo es obligatorio' }),

  // Step 3
  actividad_comercial_principal: z
    .string({ message: 'La actividad comercial principal es obligatoria' })
    .min(1, 'La actividad comercial principal es obligatoria'),
  area_especialidad: z
    .string({ message: 'El área de especialidad es obligatoria' })
    .min(1, 'El área de especialidad es obligatoria'),
  anos_experiencia: z
    .number({
      message: 'Los años de experiencia son obligatorios',
    })
    .min(0, 'Los años de experiencia deben ser 0 o más'),
  fecha_estado_financiero: z
    .string({ message: 'La fecha del estado financiero es obligatoria' })
    .refine((date) => !isNaN(Date.parse(date)), {
      message: 'Fecha inválida',
    }),
  patrimonio_reportado: z
    .string({ message: 'El patrimonio reportado es obligatorio' })
    .min(1, 'El patrimonio es obligatorio')
    .regex(
      /^(0|[1-9]\d{0,2}([.,]?\d{3})*|\d+)([.,]\d{1,2})?$/,
      'Monto inválido. Ejemplo: 1.500,00'
    ),
  nivel_contratacion: z
    .string({ message: 'El nivel de contratación es obligatorio' })
    .min(1, 'El nivel de contratación es obligatorio'),

  // Step 4
  desea_version_pro_proveedores: z.boolean({
    message: 'Selecciona Sí o No para finalizar el registro.',
  }),
});

export type ProviderSchema = z.infer<typeof providerSchema>;

// Partial schemas for step validation could be derived if needed,
// or verified by checking specific fields in the context.
