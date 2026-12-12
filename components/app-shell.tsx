'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MotionConfig, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import {
  ArrowUpRight, Bookmark, CalendarDays, FileSearch, GraduationCap,
  LayoutDashboard, Menu, ShieldAlert, UserRound, X, BriefcaseBusiness,
  BookOpenCheck, ChevronDown, Sparkles, Compass
} from 'lucide-react';
import { getProfile } from '@/lib/storage';
import { LanguageSelector } from '@/components/language-selector';
import type { StudentProfile } from '@/lib/types';

const primary = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/scholarships', label: 'Scholarships', icon: GraduationCap },
  { href: '/eligibility-checker', label: 'Eligibility', icon: ShieldAlert },
  { href: '/services', label: 'Student services', icon: BriefcaseBusiness }
];

const workspace = [
  { href: '/tracker', label: 'Saved schemes', icon: Bookmark },
  { href: '/planner', label: 'My planner', icon: CalendarDays },
  { href: '/document-review', label: 'Document review', icon: FileSearch },
  { href: '/rejection-analyzer', label: 'Rejection help', icon: ShieldAlert }
];

function activePath(path: string, href: string) {
  return path === href || path.startsWith(href + '/');
}

function Brand() {
  return <Link href="/dashboard" className="brand" aria-label="CampusPulse overview">
    <span className="brand-symbol"><BookOpenCheck size={21} strokeWidth={2.1} /></span>
    <span className="brand-wordmark">CampusPulse<small>YOUR STUDENT ADVANTAGE</small></span>
  </Link>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const initials = profile?.name?.trim()
    ? profile.name.trim().split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    : null;
  const firstName = profile?.name?.trim().split(' ').filter(Boolean)[0] || 'Profile';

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
    setToolsOpen(false);
  }, [path]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setToolsOpen(false);
      }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  if (path === '/') return <>{children}</>;

  const renderLinks = (items: typeof primary, className: string) => items.map((item) => {
    const Icon = item.icon;
    const active = activePath(path, item.href);
    return <Link
      key={item.href}
      href={item.href}
      onClick={() => { setMobileOpen(false); setToolsOpen(false); }}
      className={className + (active ? ' active' : '')}
      aria-current={active ? 'page' : undefined}
    >
      <span className="nav-link-icon"><Icon size={17} strokeWidth={2} /></span>
      <span>{item.label}</span>
      {active && <span className="nav-active-dot" />}
    </Link>;
  });

  return <MotionConfig reducedMotion="user">
    <div className="app-frame">
      <div className="app-main-column">
        <header className="shell-header">
          <div className="header-inner">
            <Brand />
            <nav className="desktop-primary-nav" aria-label="Main navigation">
              {renderLinks(primary, 'desktop-nav-link')}
            </nav>
            <div className="shell-actions">
              <div className="tools-menu-wrap">
                <button
                  type="button"
                  className={'tools-toggle' + (toolsOpen ? ' open' : '')}
                  aria-expanded={toolsOpen}
                  aria-haspopup="true"
                  onClick={() => setToolsOpen((value) => !value)}
                >
                  <Compass size={17} /><span>My workspace</span><ChevronDown size={14} />
                </button>
                {toolsOpen && <div className="tools-dropdown" role="menu" aria-label="Workspace tools">
                  <span className="tools-dropdown-label">YOUR TOOLS</span>
                  {renderLinks(workspace, 'tools-dropdown-link')}
                </div>}
              </div>
              <LanguageSelector />
              <Link href="/profile" className={'shell-profile' + (path === '/profile' ? ' active' : '')} aria-label="Open profile">
                <span className="shell-avatar">{initials || <UserRound size={16} />}</span>
                <span className="shell-profile-name">{firstName}</span>
              </Link>
              <button type="button" className="mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
                <Menu size={21} />
              </button>
            </div>
          </div>
        </header>

        {mobileOpen && <>
          <button className="mobile-nav-scrim" type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />
          <aside className="mobile-nav-panel" aria-label="Mobile navigation">
            <div className="mobile-nav-head">
              <Brand />
              <button type="button" className="mobile-nav-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={19} /></button>
            </div>
            <div className="mobile-nav-welcome">
              <span className="mobile-nav-avatar">{initials || <UserRound size={19} />}</span>
              <div><b>Hello, {firstName}</b><small>Your student workspace</small></div>
            </div>
            <div className="mobile-nav-group">
              <span className="mobile-nav-label">EXPLORE</span>
              {renderLinks(primary, 'mobile-nav-link')}
            </div>
            <div className="mobile-nav-group">
              <span className="mobile-nav-label">YOUR WORKSPACE</span>
              {renderLinks(workspace, 'mobile-nav-link')}
              <Link href="/profile" onClick={() => setMobileOpen(false)} className={'mobile-nav-link' + (path === '/profile' ? ' active' : '')}>
                <span className="nav-link-icon"><UserRound size={17} /></span><span>My profile</span>
              </Link>
            </div>
            <div className="mobile-nav-foot"><Sparkles size={16} /><span>Student support, made clearer.</span></div>
          </aside>
        </>}

        <main className="app-main">
          <MotionConfig reducedMotion="user">
            <motion.div key={path} className="route-stage"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: .22, ease: [.22, 1, .36, 1] }}>
              {children}
            </motion.div>
          </MotionConfig>
        </main>
        <footer className="shell-footer">
          <Brand />
          <span>Independent student guide · Always verify with official scheme sources</span>
          <span className="footer-local"><i /> BUILT FOR STUDENTS ACROSS INDIA</span>
        </footer>
      </div>
    </div>
  </MotionConfig>;
}
