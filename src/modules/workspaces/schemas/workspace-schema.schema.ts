import { z } from 'zod';

export const documentTypes = ['CPF', 'CNPJ', 'PASSPORT', 'RG', 'NATIONAL_ID', 'TAX_ID', 'DRIVER_LICENSE', 'OTHER'] as const;

export const workspaceSchema = z.object({
  legalName: z.string().trim().min(2, 'Informe a razão social.').max(160),
  tradeName: z.string().trim().max(160),
  documentType: z.enum(['', ...documentTypes]),
  documentNumber: z.string().trim().max(32),
  currency: z.literal('BRL'),
  decimalPlaces: z.number().int().min(0).max(4),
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
}).refine(({ documentType, documentNumber }) => Boolean(documentType) === Boolean(documentNumber), {
  path: ['documentNumber'],
  message: 'Informe o tipo e o número do documento.',
});

export type WorkspaceForm = z.infer<typeof workspaceSchema>;
