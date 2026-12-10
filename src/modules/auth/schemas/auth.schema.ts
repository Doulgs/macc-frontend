import { z } from 'zod';
import { type Mode } from '../types/auth-screen.types';
import { modes } from '../constants/auth-screen.constants';

export function createAuthSchema(mode: Mode, resend: boolean) {
  return z
    .object({
      accountSlug: z.string().trim(),
      fullName: z.string().trim(),
      workspaceName: z.string().trim(),
      email: z.string().trim(),
      password: z.string().max(72, 'Use no máximo 72 caracteres.'),
      confirmation: z.string(),
      terms: z.boolean(),
    })
    .superRefine((value, ctx) => {
      const fields = resend ? ['accountSlug', 'email'] : modes[mode].fields;
      const issue = (key: keyof typeof value, message: string) =>
        ctx.addIssue({ code: 'custom', path: [key], message });
      if (
        fields.includes('accountSlug') &&
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.accountSlug)
      )
        issue('accountSlug', 'Informe o identificador da conta.');
      if (fields.includes('email') && !z.email().safeParse(value.email).success)
        issue('email', 'Informe um e-mail válido.');
      if (fields.includes('password') && value.password.length < (mode === 'login' ? 1 : 10))
        issue(
          'password',
          mode === 'login' ? 'Informe sua senha.' : 'Use pelo menos 10 caracteres.',
        );
      if (mode === 'reset' && value.password !== value.confirmation)
        issue('confirmation', 'As senhas precisam ser iguais.');
      if (mode === 'register') {
        if (value.fullName.length < 2) issue('fullName', 'Informe seu nome.');
        if (value.workspaceName.length < 2) issue('workspaceName', 'Informe o nome da empresa.');
        if (!value.terms) issue('terms', 'Confirme o aceite para continuar.');
      }
    });
}
