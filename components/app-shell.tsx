'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MotionConfig, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import {
  ArrowRight, Bookmark, CalendarDays, FileSearch, GraduationCap,
  LayoutDashboard, Menu, ShieldAlert, UserRound, X, BriefcaseBusiness,
  Zap, ChevronRight
} from 'lucide-react';
import { getProfile } from '@/lib/storage';
import { LanguageSelector } from '@/components/language-selector';
import type { StudentProfile } from '@/lib/types';

const primary = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/scholarships', label: 'Scholarships', icon: GraduationCap },
  { href: '/eligibility-checker', label: 'Eligibility check', icon: ShieldAlert },
  { href: '/services', label: 'Student services', icon: BriefcaseBusiness }
];

const workspace = [
  { href: '/tracker', label: 'Saved schemes', icon: Bookmark },
  { href: '/planner', label: 'My planner', icon: CalendarDays },
  { href: '/document-review', label: 'Document review', icon: FileSearch },
  { href: '/rejection-analyzer', label: 'Rejection help', icon: ShieldAlert },
  { href: '/profile', label: 'My profile', icon: UserRound }
];

function activePath(path: string, href: string) {
  return path === href || path.startsWith(href + '/');
}

function Brand() {
  return <Link href="/dashboard" className="brand" aria-label="CampusPulse overview">
    <span className="brand-symbol"><Zap size={19} strokeWidth={2.8} fill="currentColor" /></span>
    <span className="brand-wordmark">CampusPulse<small>STUDENT SUPPORT, MADE CLEAR</small></span>
  </Link>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pageLabel = [...primary, ...workspace].find((item) => activePath(path, item.href))?.label
    || (path.startsWith('/scholarships/') ? 'Scheme details' : 'Student workspace');
  const initials = profile?.name?.trim()
    ? profile.name.trim().split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    : null;
  const firstName = profile?.name?.trim().split(' ').filter(Boolean)[0] || 'Your profile';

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
    setMobileOpen(false);
  }, [path]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  if (path === '/') return <>{children}</>;

  const renderLinks = (items: typeof primary) => items.map((item) => {
    const Icon = item.icon;
    const active = activePath(path, item.href);
    return <Link key={item.href} href={item.href} className={'sidebar-link' + (active ? ' active' : '')} aria-current={active ? 'page' : undefined}>
      <span className="sidebar-link-icon"><Icon size={17} strokeWidth={2.2} /></span>
      <span>{item.label}</span>
      {active && <ChevronRight className="sidebar-current" size={15} />}
    </Link>;
  });

  return <MotionConfig reducedMotion="user">
    <div className="app-frame">
      <aside className={'cp-sidebar' + (mobileOpen ? ' mobile-open' : '')} aria-label="Main navigation">
        <div className="sidebar-brand-row">
          <Brand />
          <button type="button" className="sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>

        <div className="sidebar-section">
          <span className="sidebar-label">YOUR CAMPUS</span>
          <nav aria-label="Primary navigation">{renderLinks(primary)}</nav>
        </div>

        <div className="sidebar-section">
          <span className="sidebar-label">YOUR WORKSPACE</span>
          <nav aria-label="Workspace navigation">{renderLinks(workspace)}</nav>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-india-mark"><span>IN</span><div><b>Made for students</b><small>Across India</small></div></div>
          <div className="sidebar-local-note"><span className="local-dot" /> LOCAL-FIRST WORKSPACE</div>
        </div>
      </aside>

      {mobileOpen && <button className="sidebar-backdrop" type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}

      <div className="app-main-column">
        <header className="shell-header">
          <div className="topbar-left">
            <button type="button" className="mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
            <div className="topbar-heading">
              <span className="eyebrow">CAMPUSPULSE / STUDENT DESK</span>
              <h1>{pageLabel}</h1>
            </div>
          </div>

          <div className="shell-actions">
            <LanguageSelector />
            <Link href="/profile" className={'shell-profile' + (path === '/profile' ? ' active' : '')} aria-label="Open profile">
              <span className="shell-avatar">{initials || <UserRound size={16} />}</span>
              <span className="shell-profile-name">{firstName}</span>
            </Link>
          </div>
        </header>

        <main className="app-main">
          <MotionConfig reducedMotion="user">
            <motion.div
              key={path}
              className="route-stage"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: .2, ease: [.22, 1, .36, 1] }}
            >
              {children}
            </motion.div>
          </MotionConfig>
        </main>

        <footer className="shell-footer">
          <Brand />
          <span>Independent student guide · Always verify with official scheme sources</span>
          <span className="footer-local"><i /> LOCAL-FIRST</span>
        </footer>
      </div>
    </div>
  </MotionConfig>;
}
