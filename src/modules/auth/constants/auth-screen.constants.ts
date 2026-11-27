import { type Mode, type FieldName } from '../types/auth-screen.types';

export const modes: Record<
  Mode,
  { title: string; subtitle: string; action: string; fields: FieldName[] }
> = {
  login: {
    title: 'Entrar na sua conta',
    subtitle: 'Acesse finanças, orçamentos e vendas.',
    action: 'Entrar',
    fields: ['workspaceSlug', 'email', 'password'],
  },
  register: {
    title: 'Crie sua conta',
    subtitle: 'Comece com uma empresa. Adicione outros workspaces depois.',
    action: 'Criar conta',
    fields: ['fullName', 'companyName', 'email', 'password'],
  },
  forgot: {
    title: 'Recuperar senha',
    subtitle: 'Informe a conta e o e-mail usados no cadastro.',
    action: 'Enviar link',
    fields: ['workspaceSlug', 'email'],
  },
  reset: {
    title: 'Redefinir senha',
    subtitle: 'Escolha uma senha nova para sua conta.',
    action: 'Salvar senha',
    fields: ['workspaceSlug', 'password', 'confirmation'],
  },
  invite: {
    title: 'Aceitar convite',
    subtitle: 'Use a senha da sua conta. Se for novo por aqui, informe seu nome e crie uma senha.',
    action: 'Aceitar e entrar',
    fields: ['workspaceSlug', 'fullName', 'password'],
  },
  verify: {
    title: 'Confirme seu e-mail',
    subtitle: 'Use o link enviado para confirmar o endereço ou solicite outro.',
    action: 'Confirmar e-mail',
    fields: ['workspaceSlug'],
  },
};

export const labels: Record<FieldName, string> = {
  workspaceSlug: 'Identificador da conta',
  fullName: 'Nome completo',
  companyName: 'Nome da empresa',
  email: 'E-mail',
  password: 'Senha',
  confirmation: 'Confirme a senha',
};

export const endpoints: Record<Mode, string> = {
  login: '/auth/login',
  register: '/auth/register',
  forgot: '/auth/forgot-password',
  reset: '/auth/reset-password',
  invite: '/invitations/accept',
  verify: '/auth/verify-email',
};
