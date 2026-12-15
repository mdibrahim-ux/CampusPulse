import type {Metadata, Viewport} from 'next';
import './globals.css';
import {AppShell} from '@/components/app-shell';
import {LanguageProvider} from '@/components/language-provider';

export const metadata: Metadata = {
  title: 'CampusPulse | Scholarship and student support',
  description: 'Find scholarships, understand eligibility, prepare documents and organise student support with clear links to official sources.',
};

export const viewport: Viewport = {
  themeColor: '#F5F7F4',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" data-theme="light">
      <body>
        <LanguageProvider>
          <AppShell>{children}</AppShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
