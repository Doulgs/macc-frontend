'use client';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { PageHeading } from '@/components/layout/page-heading';
import { usePreferences } from '@/stores/preferences.store';

export function AppearanceScreen() {
  const theme = usePreferences((state) => state.theme);
  const setTheme = usePreferences((state) => state.setTheme);
  return (
    <>
      <PageHeading
        eyebrow="Configurações"
        title="Aparência"
        subtitle="Escolha o tema que prefere usar neste navegador."
      />
      <div className="card-grid grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-4 theme-grid max-w-4xl">
        <button
          className="panel min-w-0 rounded-2xl bg-card p-5 text-foreground shadow-card theme-option flex min-h-28 cursor-pointer items-center gap-3 rounded-2xl bg-card p-5 text-left text-foreground transition-colors aria-pressed:bg-accent/30 [&_small]:mt-1 [&_small]:text-xs"
          onClick={() => setTheme('light')}
          aria-pressed={theme === 'light'}
        >
          <Sun size={23} />
          <span>
            <strong>Tema claro</strong>
            <small>Superfícies claras com identidade HourTech.</small>
          </span>
          {theme === 'light' && <Check size={18} />}
        </button>
        <button
          className="panel min-w-0 rounded-2xl bg-card p-5 text-foreground shadow-card theme-option flex min-h-28 cursor-pointer items-center gap-3 rounded-2xl bg-card p-5 text-left text-foreground transition-colors aria-pressed:bg-accent/30 [&_small]:mt-1 [&_small]:text-xs"
          onClick={() => setTheme('dark')}
          aria-pressed={theme === 'dark'}
        >
          <Moon size={23} />
          <span>
            <strong>Tema escuro</strong>
            <small>Superfícies escuras com contraste equilibrado.</small>
          </span>
          {theme === 'dark' && <Check size={18} />}
        </button>
        <button
          className="panel min-w-0 rounded-2xl bg-card p-5 text-foreground shadow-card theme-option flex min-h-28 cursor-pointer items-center gap-3 rounded-2xl bg-card p-5 text-left text-foreground transition-colors aria-pressed:bg-accent/30 [&_small]:mt-1 [&_small]:text-xs"
          onClick={() => setTheme('system')}
          aria-pressed={theme === 'system'}
        >
          <Monitor size={23} />
          <span>
            <strong>Sistema</strong>
            <small>Acompanha a aparência do dispositivo.</small>
          </span>
          {theme === 'system' && <Check size={18} />}
        </button>
      </div>
      <p className="muted text-muted-foreground appearance-note mt-4 flex items-center gap-2 text-xs">
        <Monitor size={16} /> Preferência salva neste dispositivo.
      </p>
    </>
  );
}
