'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookOpenCheck,
  BriefcaseBusiness,
  CalendarDays,
  FileSearch,
  GraduationCap,
  House,
  MoreHorizontal,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import { getProfile } from '@/lib/storage';
import type { StudentProfile } from '@/lib/types';
import { LanguageSelector } from '@/components/language-selector';
import { QuickSearch } from '@/components/quick-search';

const navigation = [
  {
    label: 'Workspace',
    items: [
      { href: '/dashboard', label: 'Overview', icon: House },
      { href: '/scholarships', label: 'Scholarships', icon: GraduationCap },
      { href: '/eligibility-checker', label: 'Eligibility check', icon: ShieldCheck },
      { href: '/tracker', label: 'My applications', icon: Bookmark },
    ],
  },
  {
    label: 'Preparation',
    items: [
      { href: '/document-review', label: 'Document review', icon: FileSearch },
      { href: '/planner', label: 'Planner & reminders', icon: CalendarDays },
      { href: '/services', label: 'Student services', icon: BriefcaseBusiness },
    ],
  },
  {
    label: 'Guidance',
    items: [
      { href: '/rejection-analyzer', label: 'Application help', icon: AlertCircle },
      { href: '/opportunities', label: 'Other opportunities', icon: BookOpenCheck },
      { href: '/sources', label: 'Official sources', icon: BookOpenCheck },
    ],
  },
];

const primaryMobile = navigation[0].items;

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

  const currentPage = navigation.flatMap((group) => group.items).find((item) => isActive(pathname, item.href));
  const pageLabel = currentPage?.label || (pathname === '/profile' ? 'My profile' : 'Student workspace');

  const renderLinks = (items: typeof navigation[number]['items'], mobile = false) =>
    items.map((item) => {
      const Icon = item.icon;
      const active = isActive(pathname, item.href);
      return (
        <Link
          key={item.href}
          href={item.href}
          className={(mobile ? 'cp-mobile-link' : 'cp-nav-link') + (active ? ' active' : '')}
          aria-current={active ? 'page' : undefined}
          onClick={mobile ? () => setMoreOpen(false) : undefined}
        >
          <span className="cp-nav-icon"><Icon size={18} strokeWidth={1.9} /></span>
          <span className="cp-nav-label">{item.label}</span>
        </Link>
      );
    });

  return (
    <div className="student-app cp-app">
      <aside className="cp-sidebar" aria-label="CampusPulse navigation">
        <Link href="/dashboard" className="cp-brand" aria-label="CampusPulse overview">
          <span className="cp-brand-mark"><GraduationCap size={22} strokeWidth={2} /></span>
          <span className="cp-brand-copy"><b>CampusPulse</b><small>Scholarship support</small></span>
        </Link>

        <div className="cp-sidebar-rule" />

        {navigation.map((group) => (
          <section className="cp-nav-group" key={group.label}>
            <h2>{group.label}</h2>
            <nav aria-label={group.label}>
              {renderLinks(group.items)}
            </nav>
          </section>
        ))}

        <div className="cp-sidebar-bottom">
          <div className="cp-source-note">
            <span><ShieldCheck size={17} /></span>
            <div><b>Guidance you can verify</b><small>Always check the official scheme notice before applying.</small></div>
          </div>
          <Link href="/profile" className={'cp-sidebar-profile' + (pathname === '/profile' ? ' active' : '')}>
            <span className="cp-profile-avatar">{initials || <UserRound size={17} />}</span>
            <span><b>{profile?.name?.trim() || 'Your profile'}</b><small>Student details</small></span>
            <span className="cp-profile-chevron">›</span>
          </Link>
        </div>
      </aside>

      <div className="cp-content-shell">
        <header className="cp-topbar">
          <div className="cp-topbar-title">
            <span>STUDENT WORKSPACE</span>
            <b>{pageLabel}</b>
          </div>
          <div className="cp-topbar-tools">
            <QuickSearch />
            <LanguageSelector />
            <Link href="/profile" className="cp-topbar-profile" aria-label="Open your profile">
              {initials || <UserRound size={17} />}
            </Link>
          </div>
        </header>

        <main className="student-main cp-main">
          <div className="student-main-inner cp-main-inner">{children}</div>
        </main>

        <footer className="cp-footer">
          <span>CampusPulse</span>
          <span>Independent student guidance · Verify details with the official provider.</span>
          <Link href="/sources">Official sources <span aria-hidden="true">↗</span></Link>
        </footer>
      </div>

      <nav className="cp-mobile-nav" aria-label="Primary navigation">
        {renderLinks(primaryMobile, true)}
        <button type="button" className={'cp-mobile-link cp-mobile-more' + (moreOpen ? ' active' : '')} onClick={() => setMoreOpen(true)} aria-expanded={moreOpen}>
          <span className="cp-nav-icon"><MoreHorizontal size={19} /></span>
          <span className="cp-nav-label">More</span>
        </button>
      </nav>

      {moreOpen && (
        <>
          <button className="cp-mobile-scrim" type="button" aria-label="Close navigation" onClick={() => setMoreOpen(false)} />
          <section className="cp-mobile-sheet" role="dialog" aria-modal="true" aria-label="More CampusPulse pages">
            <div className="cp-mobile-sheet-head">
              <div><b>More from CampusPulse</b><small>Tools and student support</small></div>
              <button type="button" onClick={() => setMoreOpen(false)} aria-label="Close navigation"><X size={19} /></button>
            </div>
            {navigation.slice(1).map((group) => (
              <section className="cp-mobile-group" key={group.label}>
                <h2>{group.label}</h2>
                {renderLinks(group.items, true)}
              </section>
            ))}
            <Link href="/profile" className="cp-mobile-link" onClick={() => setMoreOpen(false)}>
              <span className="cp-nav-icon"><UserRound size={18} /></span><span className="cp-nav-label">My profile</span>
            </Link>
            <div className="cp-mobile-language"><LanguageSelector /></div>
          </section>
        </>
      )}
    </div>
  );
}
