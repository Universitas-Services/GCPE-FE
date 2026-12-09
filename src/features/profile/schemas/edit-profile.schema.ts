import { z } from 'zod';

export const editProfileSchema = z.object({
  firstName: z.string().min(1, { message: 'El nombre es obligatorio' }),
  lastName: z.string().min(1, { message: 'El apellido es obligatorio' }),
  phone: z.string().min(1, { message: 'El teléfono es obligatorio' }),
  institution: z.string().min(1, { message: 'La institución es obligatoria' }),
  role: z.string().min(1, { message: 'El cargo es obligatorio' }),
});

export type EditProfileFormValues = z.infer<typeof editProfileSchema>;
