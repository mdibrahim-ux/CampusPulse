import type { Metadata, Viewport } from 'next';
import { Inter, Roboto_Flex } from 'next/font/google';
import './globals.css';
import { AppShell } from '@/components/app-shell';
import { LanguageProvider } from '@/components/language-provider';
import { ToastProvider } from '@/components/ui/toast';

const robotoFlex = Roboto_Flex({
  subsets: ['latin'],
  variable: '--font-roboto-flex',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'CampusPulse | Scholarship and student support',
  description:
    'Find scholarships, understand eligibility, prepare documents and organise student support with clear links to official sources.',
};

export const viewport: Viewport = {
  themeColor: '#F6F7F3',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${robotoFlex.variable} ${inter.variable}`}>
      <body>
        <LanguageProvider>
          <ToastProvider>
            <AppShell>{children}</AppShell>
          </ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
