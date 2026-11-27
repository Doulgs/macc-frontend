import { z } from 'zod';

export const companySchema = z.object({
  legalName: z.string().trim().min(2, 'Informe a razão social.').max(160),
  tradeName: z.string().trim().max(160),
  currency: z.literal('BRL'),
  timezone: z
    .string()
    .trim()
    .max(64)
    .refine((value) => {
      try {
        return !!new Intl.DateTimeFormat('pt-BR', { timeZone: value });
      } catch {
        return false;
      }
    }, 'Informe um fuso IANA válido.'),
});
