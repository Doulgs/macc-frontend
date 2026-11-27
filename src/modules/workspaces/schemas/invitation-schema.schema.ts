import { z } from 'zod';

export const invitationSchema = z.object({
  email: z.email('Informe um e-mail válido.'),
  role: z.enum(['ADMIN', 'FINANCE', 'SALES', 'VIEWER']),
});
