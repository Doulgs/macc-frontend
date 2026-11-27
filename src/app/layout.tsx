import { Providers } from '@/providers/app-providers';
import { themeBootstrap } from '@/utils/theme-bootstrap';
import '@fontsource-variable/geist';
import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: { default: 'MACC Gestão', template: '%s | MACC Gestão' },
  description: 'Finanças, orçamentos e vendas no mesmo workspace.',
  icons: { icon: '/brand/icon.webp' },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body className="text-sm antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
