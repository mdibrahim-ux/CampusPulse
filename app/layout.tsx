import type {Metadata,Viewport} from 'next';
import './globals.css';
import {AppShell} from '@/components/app-shell';
import {LanguageProvider} from '@/components/language-provider';

export const metadata:Metadata={
  title:'CampusPulse | Scholarships and student support, made clear',
  description:'Explore scholarships, check eligibility, prepare documents and discover practical student services across India with CampusPulse.',
};

export const viewport:Viewport={
  themeColor:'#3458E8',
};

export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en" data-theme="light">
    <body><LanguageProvider><AppShell>{children}</AppShell></LanguageProvider></body>
  </html>;
}
