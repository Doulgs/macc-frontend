'use client';
import { submitAuthentication } from '../services/auth.service';
import Image from 'next/image';
import hourTechBackground from '../../../../public/brand/auth-background.webp';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  CheckCircle2,
  Building2,
  Eye,
  EyeOff,
  LayoutGrid,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/fields';
import { errorFields, errorMessage } from '@/api';
import { BrandMark, brandStyle, useBranding } from '@/modules/branding';
import { type Mode, type FieldName } from '../types/auth-screen.types';
import { modes, endpoints, labels } from '../constants/auth-screen.constants';
import { createAuthSchema } from '../schemas/auth.schema';
import { AuthLanding } from '../components/auth-landing';

const fieldIcons = {
  workspaceSlug: Building2,
  fullName: UserRound,
  companyName: Building2,
  email: Mail,
  password: LockKeyhole,
  confirmation: LockKeyhole,
};

export function AuthScreen({
  mode,
  workspace = '',
  token = '',
}: {
  mode: Mode;
  workspace?: string;
  token?: string;
}) {
  const brand = useBranding();
  const router = useRouter();
  const cache = useQueryClient();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  const [idempotency, setIdempotency] = useState<{
    key: string;
    fingerprint: string;
  }>();
  const configuration = modes[mode];
  const landing = mode === 'login' || mode === 'register';
  const resend = mode === 'verify' && !token;
  const fields = resend ? (['workspaceSlug', 'email'] as const) : configuration.fields;
  const form = useForm({
    resolver: zodResolver(createAuthSchema(mode, resend)),
    defaultValues: {
      workspaceSlug: workspace,
      fullName: '',
      companyName: '',
      email: '',
      password: '',
      confirmation: '',
      terms: false,
    },
  });
  const submit = form.handleSubmit(async (values) => {
    setError('');
    const { workspaceSlug, email, password, fullName, companyName } = values;
    if ((mode === 'invite' || mode === 'reset') && !token) {
      setError('Abra o link recebido para continuar.');
      return;
    }
    const payloads = {
      login: { workspaceSlug, email, password },
      register: {
        fullName,
        email,
        password,
        company: {
          legalName: companyName,
          currency: 'BRL',
          timezone: 'America/Sao_Paulo',
        },
      },
      forgot: { workspaceSlug, email },
      reset: { workspaceSlug, token, password },
      invite: {
        workspaceSlug,
        token,
        password,
        ...(fullName ? { fullName } : {}),
      },
      verify: resend ? { workspaceSlug, email } : { workspaceSlug, token },
    };
    try {
      const fingerprint = JSON.stringify(payloads[mode]);
      const key = idempotency?.fingerprint === fingerprint ? idempotency.key : crypto.randomUUID();
      setIdempotency({ key, fingerprint });
      const { data } = await submitAuthentication<{
        authenticated?: boolean;
        workspaceSlug?: string;
        activeCompanyId?: string;
      }>(resend ? '/auth/resend-verification' : endpoints[mode], payloads[mode], {
        headers: { 'Idempotency-Key': key },
      });
      if (data?.authenticated) {
        await cache.cancelQueries();
        cache.clear();
        const target =
          data.workspaceSlug === 'almach-platform'
            ? '/plataforma'
            : mode === 'register'
              ? '/configuracao-inicial'
              : '/dashboard';
        const company =
          data.activeCompanyId && /^[0-9a-f-]{36}$/i.test(data.activeCompanyId)
            ? '?empresa=' + data.activeCompanyId
            : '';
        router.replace(target + company);
        return;
      }
      const messages = {
        register:
          'Conta criada. Confira seu e-mail para verificar o endereço.' +
          (data?.workspaceSlug ? ' Identificador da conta: ' + data.workspaceSlug : ''),
        forgot: 'Se os dados estiverem corretos, você receberá um link para redefinir sua senha.',
        verify: resend
          ? 'Se houver uma conta pendente, você receberá outro link.'
          : 'E-mail confirmado. Você já pode entrar na sua conta.',
        reset: 'Senha atualizada. Entre novamente para continuar.',
        login: 'Sessão iniciada.',
        invite: 'Convite aceito.',
      };
      form.reset();
      setResult(messages[mode]);
    } catch (failure) {
      for (const [field, messages] of Object.entries(errorFields(failure))) {
        const name = field === 'company.legalName' ? 'companyName' : field;
        if (fields.some((key) => key === name) && messages[0])
          form.setError(name as FieldName, { message: messages[0] });
      }
      setError(errorMessage(failure));
    }
  });

  const formContent = (
    <>
      <h1 id="auth-title" className={mode === 'login' ? 'sr-only' : undefined}>
        {configuration.title}
      </h1>
      <p className="auth-subtitle text-muted-foreground">{configuration.subtitle}</p>
      {result ? (
        <div
          className="auth-result mt-6 grid justify-items-start gap-3 rounded-2xl bg-card p-5 [&>svg]:text-success"
          role="status"
        >
          <CheckCircle2 size={22} />
          <p>{result}</p>
          <Button asChild>
            <Link href="/login">Ir para o login</Link>
          </Button>
        </div>
      ) : (
        <form className="form-stack grid gap-4" onSubmit={submit} noValidate>
          {fields.map((name) => {
            const FieldIcon = fieldIcons[name];

            return (
              <Field
                key={name}
                label={
                  name === 'fullName' && mode === 'invite'
                    ? 'Nome completo (se for novo)'
                    : labels[name]
                }
                error={form.formState.errors[name]?.message}
              >
                {(props) => (
                  <div
                    className={
                      name === 'password'
                        ? 'password-wrap relative [&_input]:pr-12 [&_button]:absolute [&_button]:top-0.5 [&_button]:right-1 [&_button]:text-muted-foreground'
                        : landing
                          ? 'auth-input-wrap'
                          : undefined
                    }
                  >
                    {landing && (
                      <FieldIcon className="auth-input-icon" size={19} aria-hidden="true" />
                    )}
                    <Input
                      {...props}
                      {...form.register(name)}
                      type={
                        name === 'email'
                          ? 'email'
                          : name === 'password' || name === 'confirmation'
                            ? passwordVisible
                              ? 'text'
                              : 'password'
                            : 'text'
                      }

                      autoComplete={
                        name === 'email'
                          ? 'email'
                          : name === 'fullName'
                            ? 'name'
                            : name === 'password' || name === 'confirmation'
                              ? mode === 'login'
                                ? 'current-password'
                                : 'new-password'
                              : 'off'
                      }
                      placeholder={
                        name === 'workspaceSlug'
                          ? landing
                            ? 'Identificador da conta'
                            : 'minha-empresa'
                          : name === 'email'
                            ? landing
                              ? 'Seu e-mail'
                              : 'voce@email.com'
                            : landing && name === 'password'
                              ? 'Sua senha'
                              : undefined
                      }
                      maxLength={
                        name === 'password' || name === 'confirmation'
                          ? 72
                          : name === 'email'
                            ? 254
                            : 160
                      }
                    />
                    {name === 'password' && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setPasswordVisible(!passwordVisible)}
                        aria-label={passwordVisible ? 'Ocultar senha' : 'Mostrar senha'}
                      >
                        {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
                      </Button>
                    )}
                  </div>
                )}
              </Field>
            );
          })}
          {mode === 'register' && (
            <>
              <label className="checkbox flex items-start gap-2.5 text-sm leading-5 text-muted-foreground [&_input]:mt-0.5 [&_input]:size-4 [&_input]:shrink-0 [&_input]:accent-primary">
                <input
                  type="checkbox"
                  {...form.register('terms')}
                  aria-invalid={!!form.formState.errors.terms}
                  aria-describedby={form.formState.errors.terms ? 'terms-error' : undefined}
                />{' '}
                Aceito o uso da plataforma para administrar minha conta e os dados da empresa.
              </label>
              {form.formState.errors.terms && (
                <small id="terms-error" className="field-error text-xs leading-5 text-danger">
                  {form.formState.errors.terms.message}
                </small>
              )}
            </>
          )}
          {mode === 'login' && (
            <Link
              className="auth-recover justify-self-end text-xs text-primary underline underline-offset-4"
              href="/recuperar-senha"
            >
              Esqueci minha senha
            </Link>
          )}
          {error && (
            <p
              className="inline-error rounded-lg border border-danger/30 bg-danger-surface px-3 py-2 text-sm text-danger"
              role="alert"
            >
              {error}
            </p>
          )}
          <Button disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting
              ? 'Aguarde…'
              : resend
                ? 'Reenviar confirmação'
                : configuration.action}
            {!landing && <ArrowRight size={17} />}
          </Button>
        </form>
      )}
      <p className="auth-links [&_a+a]:mt-2 [&_a+a]:block pt-3 text-sm text-muted-foreground [&_a]:text-primary">
        {mode === 'login' ? (
          <>
            Novo por aqui? <Link href="/cadastro">Criar conta</Link>{' '}
            <Link href="/confirmar-email">Confirme seu e-mail</Link>
          </>
        ) : mode === 'register' ? (
          <>
            Já tem uma conta? <Link href="/login">Entrar</Link>
          </>
        ) : (
          <Link href="/login">Voltar para o login</Link>
        )}
      </p>
    </>
  );

  if (landing) {
    return <AuthLanding brand={brand}>{formContent}</AuthLanding>;
  }

  return (
    <main
      className="auth-layout grid min-h-svh grid-cols-1 bg-background text-foreground lg:grid-cols-[minmax(390px,.95fr)_minmax(0,1.05fr)]"
      style={brandStyle(brand)}
    >
      <section className="auth-side grid grid-rows-[auto_1fr_auto] px-6 py-8 sm:px-12 xl:px-20">
        <Link
          href="/login"
          className="auth-logo justify-self-start [&_.brand-lockup_small]:text-muted-foreground"
          aria-label={brand.name}
        >
          {brand.logoUrl ? (
            <BrandMark branding={brand} />
          ) : (
            <Image
              src="/brand/logo.webp"
              alt={brand.name}
              width={116}
              height={98}
              className="rounded-md"
              priority
            />
          )}
        </Link>
        <div className="auth-form [&>p]:mt-3 [&>form]:mt-7 [&_form>.button]:w-full [&_input]:min-h-11 w-full max-w-[420px] self-center justify-self-center py-10 [&_h1]:text-[32px] [&_h1]:leading-[1.2] [&_h1]:tracking-[-.035em]">
          <span className="auth-icon mb-5 inline-grid size-12 place-items-center rounded-2xl border border-border bg-accent text-primary">
            <LayoutGrid size={24} />
          </span>
          {formContent}
        </div>
        <footer className="text-xs text-muted-foreground">HourTech</footer>
      </section>
      <aside className="auth-art sticky top-0 hidden h-svh items-end overflow-hidden bg-sidebar lg:grid">
        <span className="auth-art-image absolute inset-0 [&_img]:object-cover [&_img]:object-[61%_50%] after:absolute after:inset-0 after:bg-linear-to-t after:from-sidebar after:via-sidebar/40 after:to-transparent">
          <Image
            src={hourTechBackground}
            alt=""
            fill
            sizes="(min-width: 900px) 50vw, 1px"
            priority
          />
        </span>
        <div className="auth-art-copy relative z-10 p-[clamp(2rem,5vw,6rem)] text-sidebar-foreground [&>span]:text-sm [&>span]:font-medium [&>span]:text-sidebar-muted [&>p]:my-4 [&>p]:text-[clamp(2.5rem,4.5vw,4.5rem)] [&>p]:leading-[1.05] [&>p]:font-semibold [&>p]:tracking-[-.045em] [&>small]:text-base [&>small]:text-sidebar-muted">
          <Image
            src="/brand/wordmark-tagline.webp"
            alt="HourTech"
            width={551}
            height={130}
            className="h-auto w-44"
          />
          <p>
            Controle financeiro.
            <br />
            Clareza para decidir.
          </p>
          <small>Todos os seus workspaces em um só lugar.</small>
        </div>
      </aside>
    </main>
  );
}
