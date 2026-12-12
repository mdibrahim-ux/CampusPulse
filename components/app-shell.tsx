'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MotionConfig, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import {
  Bookmark, CalendarDays, FileSearch, GraduationCap, LayoutDashboard,
  ShieldCheck, UserRound, X, BriefcaseBusiness, BookOpenCheck,
  ChevronDown, MoreHorizontal, Compass, Menu, ArrowUpRight
} from 'lucide-react';
import { getProfile } from '@/lib/storage';
import { LanguageSelector } from '@/components/language-selector';
import type { StudentProfile } from '@/lib/types';

const primary = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/scholarships', label: 'Scholarships', icon: GraduationCap },
  { href: '/eligibility-checker', label: 'Eligibility', icon: ShieldCheck },
  { href: '/services', label: 'Student services', icon: BriefcaseBusiness }
];

const workspace = [
  { href: '/tracker', label: 'Saved schemes', icon: Bookmark },
  { href: '/planner', label: 'My planner', icon: CalendarDays },
  { href: '/document-review', label: 'Document review', icon: FileSearch },
  { href: '/rejection-analyzer', label: 'Rejection help', icon: ShieldCheck }
];

function activePath(path: string, href: string) {
  return path === href || path.startsWith(href + '/');
}

function Brand() {
  return <Link href="/dashboard" className="brand" aria-label="CampusPulse overview">
    <span className="brand-symbol"><BookOpenCheck size={21} strokeWidth={2} /></span>
    <span className="brand-wordmark">CampusPulse<small>YOUR STUDENT ADVANTAGE</small></span>
  </Link>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const mobilePanelRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const toolsWrapRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (toolsWrapRef.current && !toolsWrapRef.current.contains(event.target as Node)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const menuButton = menuButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    mobilePanelRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
      else menuButton?.focus();
    };
  }, [mobileOpen]);

  const renderLinks = (items: typeof primary | typeof workspace, className: string) => items.map((item) => {
    const Icon = item.icon;
    const active = activePath(path, item.href);
    return <Link
      key={item.href}
      href={item.href}
      onClick={() => { setMobileOpen(false); setToolsOpen(false); }}
      className={className + (active ? ' active' : '')}
      aria-current={active ? 'page' : undefined}
    >
      <span className="nav-link-icon"><Icon size={18} strokeWidth={1.9} /></span>
      <span className="nav-link-label">{item.label}</span>
      <span className="nav-active-dot" />
    </Link>;
  });

  const handleDrawerKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab' || !mobilePanelRef.current) return;
    const focusable = mobilePanelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), select, input, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  if (path === '/') return <>{children}</>;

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
              <div className="tools-menu-wrap" ref={toolsWrapRef}>
                <button
                  type="button"
                  className={'tools-toggle' + (toolsOpen ? ' open' : '')}
                  aria-expanded={toolsOpen}
                  aria-haspopup="true"
                  onClick={() => setToolsOpen((value) => !value)}
                >
                  <Compass size={17} /><span>Workspace</span><ChevronDown size={14} />
                </button>
                {toolsOpen && <div className="tools-dropdown" role="menu" aria-label="Workspace tools">
                  <span className="tools-dropdown-label">YOUR TOOLS</span>
                  {renderLinks(workspace, 'tools-dropdown-link')}
                  <Link href="/profile" className="tools-dropdown-link" role="menuitem" onClick={() => setToolsOpen(false)}>
                    <span className="nav-link-icon"><UserRound size={17}/></span><span className="nav-link-label">My profile</span>
                  </Link>
                </div>}
              </div>
              <LanguageSelector />
              <Link href="/profile" className={'shell-profile' + (path === '/profile' ? ' active' : '')} aria-label="Open profile">
                <span className="shell-avatar">{initials || <UserRound size={16} />}</span>
                <span className="shell-profile-name">{firstName}</span>
              </Link>
              <button
                ref={menuButtonRef}
                type="button"
                className="mobile-menu-button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open workspace menu"
                aria-expanded={mobileOpen}
                aria-controls="campuspulse-navigation-sheet"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
        </header>

        <div className="app-content-row">
          <aside className="adaptive-nav-rail" aria-label="Workspace navigation">
            <span className="rail-group-label">EXPLORE</span>
            <nav className="rail-links" aria-label="Primary navigation">
              {renderLinks(primary, 'rail-link')}
            </nav>
            <span className="rail-divider" aria-hidden="true"/>
            <span className="rail-group-label">YOUR WORK</span>
            <nav className="rail-links" aria-label="Workspace tools">
              {renderLinks(workspace, 'rail-link')}
            </nav>
            <Link href="/profile" className={'rail-link rail-profile-link' + (path === '/profile' ? ' active' : '')} aria-current={path === '/profile' ? 'page' : undefined}>
              <span className="nav-link-icon"><UserRound size={18}/></span>
              <span className="nav-link-label">Profile</span>
            </Link>
          </aside>

          <main className="app-main">
            <MotionConfig reducedMotion="user">
              <motion.div key={path} className="route-stage"
                initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: .16, ease: [.2, .8, .2, 1] }}>
                {children}
              </motion.div>
            </MotionConfig>
          </main>
        </div>

        {mobileOpen && <>
          <button className="mobile-nav-scrim" type="button" aria-label="Close workspace menu" onClick={() => setMobileOpen(false)} />
          <aside
            ref={mobilePanelRef}
            id="campuspulse-navigation-sheet"
            className="mobile-nav-panel"
            role="dialog"
            aria-modal="true"
            aria-label="CampusPulse navigation"
            tabIndex={-1}
            onKeyDown={handleDrawerKeyDown}
          >
            <div className="mobile-nav-head">
              <Brand />
              <button type="button" className="mobile-nav-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19} /></button>
            </div>
            <div className="mobile-nav-welcome">
              <span className="mobile-nav-avatar">{initials || <UserRound size={19} />}</span>
              <div><b>{firstName === 'Profile' ? 'Your student workspace' : 'Hello, ' + firstName}</b><small>Scholarships and student services</small></div>
            </div>
            <div className="mobile-nav-group">
              <span className="mobile-nav-label">EXPLORE</span>
              {renderLinks(primary, 'mobile-nav-link')}
            </div>
            <div className="mobile-nav-group">
              <span className="mobile-nav-label">YOUR WORKSPACE</span>
              {renderLinks(workspace, 'mobile-nav-link')}
              <Link href="/profile" onClick={() => setMobileOpen(false)} className={'mobile-nav-link' + (path === '/profile' ? ' active' : '')} aria-current={path === '/profile' ? 'page' : undefined}>
                <span className="nav-link-icon"><UserRound size={18} /></span><span className="nav-link-label">My profile</span><span className="nav-active-dot"/>
              </Link>
            </div>
            <div className="mobile-nav-language">
              <span className="mobile-nav-label">LANGUAGE</span>
              <LanguageSelector />
            </div>
            <div className="mobile-nav-foot"><ArrowUpRight size={16} /><span>Follow official scheme sources for application rules and final decisions.</span></div>
          </aside>
        </>}

        <footer className="shell-footer">
          <Brand />
          <span>Independent student guide · Verify scheme details with official sources</span>
          <span className="footer-local"><i /> MADE FOR STUDENTS ACROSS INDIA</span>
        </footer>

        <nav className="mobile-bottom-nav" aria-label="Primary navigation">
          {renderLinks(primary, 'mobile-bottom-link')}
          <button type="button" className={'mobile-bottom-more' + (mobileOpen ? ' active' : '')} onClick={() => setMobileOpen((value) => !value)} aria-expanded={mobileOpen} aria-controls="campuspulse-navigation-sheet" aria-label="Open more navigation">
            <span><MoreHorizontal size={20} /></span>
            <span>More</span>
          </button>
        </nav>
      </div>
    </div>
  </MotionConfig>;
}
