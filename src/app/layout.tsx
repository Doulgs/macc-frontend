import { Providers } from '@/providers/app-providers';
import { themeBootstrap } from '@/utils/theme-bootstrap';
import '@fontsource-variable/geist';
import type { Metadata } from 'next';
import hourTechIcon from '../../public/brand/icon.webp';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: { default: 'HourTech', template: '%s | HourTech' },
  description: 'Finanças, orçamentos e vendas no mesmo workspace.',
  icons: { icon: hourTechIcon.src },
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
