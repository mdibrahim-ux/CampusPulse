'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  AlertCircle, Bookmark, BookOpenCheck, BriefcaseBusiness, CalendarDays,
  FileSearch, GraduationCap, House, MoreHorizontal, ShieldCheck, UserRound, X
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
  { href: '/tracker', label: 'Saved', icon: Bookmark },
  { href: '/planner', label: 'Planner', icon: CalendarDays },
  { href: '/services', label: 'Services', icon: BriefcaseBusiness },
  { href: '/rejection-analyzer', label: 'Application help', icon: AlertCircle }
];

function isActive(path: string, href: string) {
  return path === href || path.startsWith(href + '/');
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const current = navigation.find((item) => isActive(pathname, item.href));
  const activeInMore = navigation.slice(5).some((item) => isActive(pathname, item.href));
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

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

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

  const renderNav = (items: typeof navigation, mode: 'mobile' | 'desktop') => items.map((item) => {
    const Icon = item.icon;
    const active = isActive(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        className={mode === 'mobile'
          ? 'mobile-nav-item' + (active ? ' active' : '')
          : 'topbar-nav-item' + (active ? ' active' : '')}
        aria-current={active ? 'page' : undefined}
        title={item.label}
        onClick={() => setMoreOpen(false)}
      >
        {mode === 'mobile'
          ? <><span className="rail-icon"><Icon size={19} strokeWidth={1.9}/></span><span>{item.label}</span></>
          : <><Icon size={16} strokeWidth={1.9}/><span>{item.label}</span></>}
      </Link>
    );
  });

  return (
    <div className="student-app">
      <div className="student-workspace">
        <header className="student-topbar">
          <Link href="/dashboard" className="topbar-brand" aria-label="CampusPulse overview">
            <span className="topbar-brand-mark"><BookOpenCheck size={20} strokeWidth={2.1}/></span>
            <span className="topbar-brand-copy"><b>CampusPulse</b><small>STUDENT SUPPORT</small></span>
          </Link>

          <nav className="topbar-navigation" aria-label="Main navigation">
            {renderNav(navigation.slice(0, 5), 'desktop')}
          </nav>

          <div className="topbar-tools">
            <QuickSearch />
            <LanguageSelector />
            <button
              type="button"
              className={'topbar-more-button' + ((moreOpen || activeInMore) ? ' active' : '')}
              onClick={() => setMoreOpen(true)}
              aria-label="Open more pages"
              aria-expanded={moreOpen}
            >
              <MoreHorizontal size={19}/>
            </button>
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
        {renderNav(navigation.slice(0, 4), 'mobile')}
        <button type="button" className={'mobile-nav-item' + (moreOpen ? ' active' : '')} onClick={() => setMoreOpen(true)} aria-expanded={moreOpen}>
          <span className="rail-icon"><MoreHorizontal size={20}/></span><span>More</span>
        </button>
      </nav>

      {moreOpen && (
        <>
          <button className="mobile-more-scrim" type="button" aria-label="Close navigation" onClick={() => setMoreOpen(false)}/>
          <section className="mobile-more-panel" role="dialog" aria-modal="true" aria-label="More CampusPulse pages">
            <div className="mobile-more-head">
              <div><b>More from CampusPulse</b><small>Choose what you need next.</small></div>
              <button type="button" onClick={() => setMoreOpen(false)} aria-label="Close"><X size={19}/></button>
            </div>
            {renderNav(navigation.slice(4), 'mobile')}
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
