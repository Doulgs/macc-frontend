'use client';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { SearchInput } from '@/components/ui/search-input';
import { type Company } from '@/api';
import { BrandMark, useBranding } from '@/modules/branding';
import { usePreferences } from '@/stores/preferences.store';
import { cn } from '@/utils';
import { useWorkspace } from '@/contexts/workspace';
import { Bell, PanelLeftClose, PanelLeftOpen, Menu, Search, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dialog as Sheet } from 'radix-ui';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { subscribeCompactViewport } from '../utils/subscribe-compact-viewport';
import { compactViewport } from '../constants/workspace-shell.constants';
import { visibleNavigation } from '../utils/visible-navigation';
import { CompanySwitcher } from './company-switcher';
import { NavigationModule } from './navigation-module';
import { AccountMenu } from './account-menu';

export function Frame({
  children,
  company,
  logout,
}: {
  children: React.ReactNode;
  company: Company;
  logout: () => Promise<void>;
}) {
  const pathname = usePathname();
  const branding = useBranding();
  const { session, can, feature } = useWorkspace();
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState<string | null>(null);
  const surface = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function openSearch(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k' &&
        !event.altKey &&
        !event.shiftKey &&
        !event.isComposing
      ) {
        event.preventDefault();
        if (event.repeat) return;
        setSearch((current) => current ?? '');
        searchInput.current?.focus();
      }
    }
    window.addEventListener('keydown', openSearch);
    return () => window.removeEventListener('keydown', openSearch);
  }, []);

  useEffect(() => {
    surface.current?.scrollTo({ top: 0 });
  }, [pathname]);

  const savedCollapsed = usePreferences((state) => state.collapsed);
  const sidebarManual = usePreferences((state) => state.sidebarManual);
  const tablet = useSyncExternalStore(
    subscribeCompactViewport,
    () => window.matchMedia(compactViewport).matches,
    () => false,
  );
  const collapsed = sidebarManual ? savedCollapsed : savedCollapsed || tablet;
  const toggleCollapsed = usePreferences((state) => state.toggleCollapsed);
  const groups = visibleNavigation(can, feature);
  const links = groups.flatMap((group) => group.links);
  const initials = session.user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join('')
    .toUpperCase();
  const sidebarToggle = useRef<HTMLButtonElement>(null);
  const restoreToggleFocus = useRef(false);

  useEffect(() => {
    if (!restoreToggleFocus.current) return;
    restoreToggleFocus.current = false;
    sidebarToggle.current?.focus();
  }, [collapsed]);

  function toggleSidebar() {
    restoreToggleFocus.current = true;
    toggleCollapsed(collapsed);
  }

  function sidebarContent(compact: boolean, isMobile: boolean) {
    return (
      <>
        <div
          className={cn(
            'sidebar-brand flex min-h-10 items-center justify-between gap-2 px-1',
            compact && 'justify-center px-0',
          )}
        >
          {compact ? (
            <button
              type="button"
              className="group/expand relative grid size-10 place-items-center rounded-lg text-sidebar-foreground hover:bg-sidebar-accent focus-visible:bg-sidebar-accent"
              aria-label="Expandir menu"
              title="Expandir menu"
              aria-expanded={false}
              aria-controls="desktop-sidebar"
              ref={sidebarToggle}
              onClick={toggleSidebar}
            >
              <div className="group-hover/expand:invisible group-focus-visible/expand:invisible [&_.brand-mark]:size-8 [&_.brand-mark]:p-1">
                <BrandMark branding={branding} compact />
              </div>
              <PanelLeftOpen
                size={20}
                aria-hidden="true"
                className="invisible absolute group-hover/expand:visible group-focus-visible/expand:visible"
              />
            </button>
          ) : (
            <Link
              href="/dashboard"
              aria-label={branding.name}
              className="min-w-0 [&_.brand-mark]:size-8 [&_.brand-mark]:overflow-visible [&_.brand-mark]:p-1 [&_.brand-lockup_strong]:text-xl"
              onClick={() => setMobile(false)}
            >
              <BrandMark branding={branding} showSubtitle={false} />
            </Link>
          )}
          {!isMobile && !compact && (
            <button
              type="button"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-transparent text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground motion-reduce:transition-none"
              aria-label="Recolher menu"
              title="Recolher menu"
              aria-expanded
              aria-controls="desktop-sidebar"
              ref={sidebarToggle}
              onClick={toggleSidebar}
            >
              <PanelLeftClose size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
          {isMobile && (
            <Sheet.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Fechar menu">
                <X size={20} />
              </Button>
            </Sheet.Close>
          )}
        </div>
        <CompanySwitcher company={company} compact={compact} />
        <nav
          className="navigation grid min-h-0 flex-1 content-start gap-6 overflow-y-auto px-0.5"
          aria-label="Navegação principal"
        >
          {groups.map((group) => (
            <NavigationModule
              key={group.label}
              group={group}
              pathname={pathname}
              compact={compact}
              onNavigate={() => setMobile(false)}
            />
          ))}
        </nav>
      </>
    );
  }
  return (
    <div
      className={cn(
        'app-frame group/shell grid min-h-svh grid-cols-1 bg-sidebar lg:h-svh lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)] [&.is-collapsed]:lg:grid-cols-[72px_minmax(0,1fr)]',
        collapsed && 'is-collapsed',
      )}
    >
      <a
        href="#main-content"
        className="skip-link fixed top-2 left-2 z-[100] -translate-y-[150%] rounded-lg border border-border bg-card px-4 py-3 text-foreground shadow-popover focus:translate-y-0"
      >
        Ir para conteúdo
      </a>
      <aside
        id="desktop-sidebar"
        className="sidebar group-[.is-collapsed]/shell:px-2 flex min-w-0 flex-col gap-5 bg-sidebar px-4 py-5 text-sidebar-foreground [--ring:var(--sidebar-ring)] desktop-sidebar hidden lg:static lg:flex lg:h-svh lg:w-auto lg:translate-x-0 lg:visible"
      >
        {sidebarContent(collapsed, false)}
      </aside>
      <Sheet.Root open={mobile} onOpenChange={setMobile}>
        <Sheet.Portal>
          <Sheet.Overlay className="mobile-overlay fixed inset-0 z-40 block bg-overlay lg:hidden" />
          <Sheet.Content
            id="app-navigation"
            className="sidebar group-[.is-collapsed]/shell:px-2 flex min-w-0 flex-col gap-5 bg-sidebar px-4 py-5 text-sidebar-foreground [--ring:var(--sidebar-ring)] sidebar-open mobile-sheet fixed inset-y-0 left-0 z-50 flex h-svh w-[min(300px,88vw)] translate-x-0 flex-col visible lg:hidden"
            aria-describedby={undefined}
          >
            <Sheet.Title className="sr-only">Menu do workspace</Sheet.Title>
            {sidebarContent(false, true)}
          </Sheet.Content>
        </Sheet.Portal>
        <div className="app-main flex min-h-0 min-w-0 flex-col">
          <header className="app-header sticky top-0 z-20 flex min-h-[var(--header-height)] shrink-0 items-center justify-between gap-3 bg-sidebar px-4 py-3 text-sidebar-foreground [--ring:var(--sidebar-ring)] sm:px-5 lg:pr-6 lg:pl-0">
            <div className="header-left flex min-w-0 flex-1 items-center gap-2 dark:lg:ml-6">
              <Sheet.Trigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="mobile-only inline-flex rounded-2xl bg-sidebar-accent text-sidebar-foreground hover:bg-sidebar-border hover:text-sidebar-foreground lg:hidden"
                  aria-label="Abrir menu"
                >
                  <Menu size={20} />
                </Button>
              </Sheet.Trigger>
              <Button
                variant="ghost"
                className="search-trigger inline-flex h-12 min-h-12 w-12 items-center justify-center rounded-2xl bg-sidebar-accent p-0 text-sidebar-muted hover:bg-sidebar-border hover:text-sidebar-foreground sm:w-[min(38vw,480px)] sm:justify-start sm:gap-3 sm:px-4 [&>span]:hidden [&>span]:sm:inline"
                aria-label="Buscar páginas"
                aria-keyshortcuts="Meta+K Control+K"
                onClick={() => setSearch('')}
              >
                <Search size={17} className="shrink-0" />
                <span>Buscar páginas</span>
                <kbd
                  aria-hidden="true"
                  className="ml-auto hidden min-w-14 shrink-0 items-center justify-center rounded-lg bg-primary/20 px-3 py-1 font-mono text-xs font-semibold leading-5 text-primary sm:inline-flex"
                >
                  ⌘ K
                </kbd>
              </Button>
            </div>
            <div className="header-right flex shrink-0 items-center gap-2 sm:gap-3">
              <Link
                href="/notificacoes"
                aria-label="Notificações"
                className="inline-flex size-12 min-h-12 items-center justify-center rounded-2xl bg-sidebar-accent text-sidebar-foreground transition-colors hover:bg-sidebar-border motion-reduce:transition-none"
              >
                <Bell size={21} aria-hidden="true" />
              </Link>
              <AccountMenu initials={initials} logout={logout} />
            </div>
          </header>
          <main
            id="main-content"
            ref={surface}
            className="app-surface min-h-0 min-w-0 flex-1 rounded-tl-[28px] bg-background outline-offset-[-3px] lg:overflow-auto"
            tabIndex={-1}
          >
            <div className="app-content mx-auto w-full max-w-[1920px] p-4 sm:p-5 lg:p-6 lg:has-[[data-layout=list-page]]:h-full">
              {children}
            </div>
          </main>
        </div>
      </Sheet.Root>
      <Modal
        open={search !== null}
        onOpenChange={(open) => {
          if (!open) setSearch(null);
        }}
      >
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              searchInput.current?.focus();
            }}
          >
            <Modal.Header
              title="Buscar página"
              subtitle="Encontre e acesse as páginas do seu workspace."
            />
            <Modal.Body className="grid gap-4">
              <SearchInput
                ref={searchInput}
                aria-label="Nome da página"
                placeholder="Ex.: contas a pagar"
                value={search ?? ''}
                onChange={(event) => setSearch(event.target.value)}
              />
              <div className="search-results grid max-h-80 gap-1 overflow-y-auto pt-2 [&_a]:rounded-lg [&_a]:px-3 [&_a]:py-2 [&_a:hover]:bg-accent">
                {links
                  .filter((item) =>
                    item.label.toLowerCase().includes(search?.trim().toLowerCase() ?? ''),
                  )
                  .map((item) => (
                    <Link href={item.href} key={item.href} onClick={() => setSearch(null)}>
                      {item.label}
                    </Link>
                  ))}
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Modal.Close asChild>
                <Button type="button" variant="ghost">
                  Fechar
                </Button>
              </Modal.Close>
            </Modal.Footer>
          </Modal.Content>
        </Modal.Portal>
      </Modal>
    </div>
  );
}
