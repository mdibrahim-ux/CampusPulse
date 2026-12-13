'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  AlertCircle, Bookmark, BookOpenCheck, BriefcaseBusiness, CalendarDays,
  FileSearch, GraduationCap, House, Menu, MoreHorizontal, ShieldCheck, UserRound, X
} from 'lucide-react';
import { getProfile } from '@/lib/storage';
import type { StudentProfile } from '@/lib/types';
import { LanguageSelector } from '@/components/language-selector';
import { QuickSearch } from '@/components/quick-search';

const navigation = [
  { href: '/dashboard', label: 'Home', icon: House },
  { href: '/scholarships', label: 'Scholarships', icon: GraduationCap },
  { href: '/eligibility-checker', label: 'Eligibility', icon: ShieldCheck },
  { href: '/document-review', label: 'Documents', icon: FileSearch },
  { href: '/tracker', label: 'Saved', icon: Bookmark },
  { href: '/planner', label: 'Planner', icon: CalendarDays },
  { href: '/services', label: 'Services', icon: BriefcaseBusiness },
  { href: '/rejection-analyzer', label: 'Rejection help', icon: AlertCircle }
];

function isActive(path: string, href: string) {
  return path === href || path.startsWith(href + '/');
}

function Brand() {
  return (
    <Link href="/dashboard" className="rail-brand" aria-label="CampusPulse home">
      <span className="rail-brand-mark"><BookOpenCheck size={21} strokeWidth={2.1}/></span>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const current = navigation.find((item) => isActive(pathname, item.href));
  const title = current?.label || (pathname === '/profile' ? 'Profile' : 'Student workspace');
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

  const renderNav = (items: typeof navigation, mobile = false) => items.map((item) => {
    const Icon = item.icon;
    const active = isActive(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        className={(mobile ? 'mobile-nav-item' : 'rail-nav-item') + (active ? ' active' : '')}
        aria-current={active ? 'page' : undefined}
        title={item.label}
        onClick={() => setMoreOpen(false)}
      >
        <span className="rail-icon"><Icon size={19} strokeWidth={1.9}/></span>
        {mobile && <span>{item.label}</span>}
      </Link>
    );
  });

  return (
    <div className="student-app">
      <aside className="student-rail" aria-label="Main navigation">
        <Brand />
        <nav className="rail-navigation">{renderNav(navigation.slice(0, 7))}</nav>
        <div className="rail-bottom">
          {renderNav([navigation[7]])}
          <Link href="/profile" className={'rail-nav-item' + (pathname === '/profile' ? ' active' : '')} title="My profile" aria-label="My profile">
            <span className="rail-icon">{initials || <UserRound size={19}/>}</span>
          </Link>
        </div>
      </aside>

      <div className="student-workspace">
        <header className="student-topbar">
          <div className="topbar-page">
            <span>YOUR STUDENT SPACE</span>
            <b>{title}</b>
          </div>
          <div className="topbar-tools">
            <QuickSearch />
            <LanguageSelector />
            <Link href="/profile" className="topbar-avatar" aria-label="Open your profile">
              {initials || <UserRound size={17}/>}
            </Link>
          </div>
          <button type="button" className="topbar-mobile-menu" onClick={() => setMoreOpen(true)} aria-label="Open navigation">
            <Menu size={20}/>
          </button>
        </header>

        <main className="student-main">
          <div className="student-main-inner">{children}</div>
        </main>
      </div>

      <nav className="student-mobile-nav" aria-label="Primary navigation">
        {renderNav(navigation.slice(0, 4), true)}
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
            {renderNav(navigation.slice(4), true)}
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
