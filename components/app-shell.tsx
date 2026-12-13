'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  AlertCircle, Bookmark, TrainFront, BookOpenCheck, BriefcaseBusiness, CalendarDays,
  FileSearch, GraduationCap, House, MoreHorizontal, ShieldCheck, UserRound, X,
  Settings, Compass
} from 'lucide-react';
import { getProfile } from '@/lib/storage';
import type { StudentProfile } from '@/lib/types';
import { LanguageSelector } from '@/components/language-selector';
import { QuickSearch } from '@/components/quick-search';

const navigation = [
  { href: '/dashboard', label: 'Overview', icon: House },
  { href: '/scholarships', label: 'Scholarships', icon: GraduationCap },
  { href: '/eligibility-checker', label: 'Eligibility', icon: ShieldCheck },
  { href: '/document-review', label: 'Documents', icon: FileSearch },
  { href: '/tracker', label: 'My applications', icon: Bookmark },
  { href: '/planner', label: 'Planner', icon: CalendarDays },
  { href: '/services', label: 'Student services', icon: BriefcaseBusiness },
  { href: '/rejection-analyzer', label: 'Application help', icon: AlertCircle },
  { href: '/opportunities', label: 'Opportunities', icon: Compass },
  { href: '/sources', label: 'Official sources', icon: BookOpenCheck }
];

function isActive(path: string, href: string) {
  return path === href || path.startsWith(href + '/');
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const initials = profile?.name?.trim()
    ? profile.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    : '';

  useEffect(() => {
    const sync = () => setProfile(getProfile());
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('campuspulse-profile', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('campuspulse-profile', sync);
    };
  }, []);

  useEffect(() => setMoreOpen(false), [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', close);
    };
  }, [moreOpen]);

  const renderRail = (items: typeof navigation) => items.map((item) => {
    const Icon = item.icon;
    const active = isActive(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        className={'rail-nav-item' + (active ? ' active' : '')}
        aria-current={active ? 'page' : undefined}
        aria-label={item.label}
        title={item.label}
      >
        <Icon size={19} strokeWidth={1.85}/>
      </Link>
    );
  });

  const renderMobile = (items: typeof navigation) => items.map((item) => {
    const Icon = item.icon;
    const active = isActive(pathname, item.href);
    return (
      <Link key={item.href} href={item.href} className={'mobile-nav-item' + (active ? ' active' : '')} aria-current={active ? 'page' : undefined} onClick={() => setMoreOpen(false)}>
        <span className="rail-icon"><Icon size={19} strokeWidth={1.9}/></span>
        <span>{item.label}</span>
      </Link>
    );
  });

  const page = navigation.find((item) => isActive(pathname, item.href));
  const pageLabel = page?.label || (pathname === '/profile' ? 'My profile' : 'Student workspace');

  return (
    <div className="student-app">
      <aside className="student-rail" aria-label="Main navigation">
        <Link href="/dashboard" className="rail-brand" aria-label="CampusPulse home">
          <span className="rail-brand-mark"><TrainFront size={23} strokeWidth={2.1}/></span>
        </Link>
        <nav className="rail-navigation" aria-label="Student workspace">
          {renderRail(navigation.slice(0, 7))}
        </nav>
        <div className="rail-divider"/>
        <div className="rail-bottom">
          {renderRail(navigation.slice(7))}
          <Link href="/profile" className={'rail-nav-item rail-profile' + (pathname === '/profile' ? ' active' : '')} title="My profile" aria-label="My profile">
            {initials ? <span className="rail-initials">{initials}</span> : <UserRound size={19}/>}
          </Link>
        </div>
      </aside>

      <div className="student-workspace">
        <header className="student-topbar">
          <div className="topbar-page">
            <span>CAMPUSPULSE / STUDENT WORKSPACE</span>
            <b>{pageLabel}</b>
          </div>
          <div className="topbar-tools">
            <QuickSearch />
            <LanguageSelector />
            <Link href="/profile" className="topbar-settings" aria-label="Profile and settings"><Settings size={17}/></Link>
            <Link href="/profile" className="topbar-avatar" aria-label="Open your profile">
              {initials || <UserRound size={17}/>}
            </Link>
          </div>
        </header>

        <main className="student-main">
          <div className="student-main-inner">{children}</div>
        </main>
      </div>

      <nav className="student-mobile-nav" aria-label="Primary navigation">
        {renderMobile(navigation.slice(0, 4))}
        <button type="button" className={'mobile-nav-item' + (moreOpen ? ' active' : '')} onClick={() => setMoreOpen(true)} aria-expanded={moreOpen}>
          <span className="rail-icon"><MoreHorizontal size={20}/></span><span>More</span>
        </button>
      </nav>

      {moreOpen && (
        <>
          <button className="mobile-more-scrim" type="button" aria-label="Close navigation" onClick={() => setMoreOpen(false)}/>
          <section className="mobile-more-panel" role="dialog" aria-modal="true" aria-label="More CampusPulse pages">
            <div className="mobile-more-head">
              <div><b>More from CampusPulse</b><small>Choose a student service.</small></div>
              <button type="button" onClick={() => setMoreOpen(false)} aria-label="Close"><X size={19}/></button>
            </div>
            {renderMobile(navigation.slice(4))}
            <Link href="/profile" className="mobile-nav-item" onClick={() => setMoreOpen(false)}>
              <span className="rail-icon"><UserRound size={19}/></span><span>My profile</span>
            </Link>
            <div className="mobile-more-language"><LanguageSelector/></div>
          </section>
        </>
      )}
    </div>
  );
}
