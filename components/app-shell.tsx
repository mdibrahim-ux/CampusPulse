'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Bell,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  CalendarDays,
  CheckCheck,
  ChevronRight,
  FileSearch,
  GraduationCap,
  House,
  MoreHorizontal,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import { getProfile, getReminders, getTracker } from '@/lib/storage';
import { scholarshipSchemes } from '@/lib/scholarships';
import type { Reminder, StudentProfile, TrackerItem } from '@/lib/types';
import { LanguageSelector } from '@/components/language-selector';
import { QuickSearch } from '@/components/quick-search';

const navigation = [
  {
    label: 'Workspace',
    items: [
      { href: '/dashboard', label: 'Overview', icon: House },
      { href: '/scholarships', label: 'Scholarships', icon: GraduationCap },
      { href: '/tracker', label: 'My Applications', icon: Bookmark },
    ],
  },
  {
    label: 'My Student Space',
    items: [
      { href: '/eligibility-checker', label: 'Eligibility Checker', icon: ShieldCheck },
      { href: '/document-review', label: 'Document Review', icon: FileSearch },
      { href: '/services', label: 'Student Services', icon: BriefcaseBusiness },
    ],
  },
  {
    label: 'Guidance & Offices',
    items: [
      { href: '/planner', label: 'Planner & Reminders', icon: CalendarDays },
      { href: '/rejection-analyzer', label: 'Rejection Help', icon: AlertCircle },
      { href: '/sources', label: 'Offices & Sources', icon: Building2 },
    ],
  },
];

const mobilePrimary = [
  { href: '/dashboard', label: 'Overview', icon: House },
  { href: '/scholarships', label: 'Scholarships', icon: GraduationCap },
  { href: '/tracker', label: 'Applications', icon: Bookmark },
  { href: '/document-review', label: 'Documents', icon: FileSearch },
];

const READ_NOTIFS_KEY = 'campuspulse.read-notifs.v1';

type AppNotification = {
  id: string;
  title: string;
  detail: string;
  href: string;
  kind: 'reminder' | 'deadline' | 'action';
};

function isActive(path: string, href: string) {
  return path === href || path.startsWith(href + '/');
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [tracker, setTracker] = useState<TrackerItem[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [moreOpen, setMoreOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => {
      setProfile(getProfile());
      setReminders(getReminders());
      setTracker(getTracker());
      try {
        const raw = window.localStorage.getItem(READ_NOTIFS_KEY);
        if (raw) setReadIds(JSON.parse(raw) as string[]);
      } catch {
        // Ignore storage read errors.
      }
    };
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('campuspulse-profile', sync);
    window.addEventListener('campuspulse-tracker', sync);
    window.addEventListener('campuspulse-reminders', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('campuspulse-profile', sync);
      window.removeEventListener('campuspulse-tracker', sync);
      window.removeEventListener('campuspulse-reminders', sync);
    };
  }, []);

  useEffect(() => {
    setMoreOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!moreOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [moreOpen]);

  const notifications: AppNotification[] = useMemo(() => {
    const list: AppNotification[] = [];

    for (const item of tracker) {
      if (item.status === 'Defected') {
        const scheme = scholarshipSchemes.find((s) => s.id === item.opportunityId);
        list.push({
          id: `defected-${item.opportunityId}`,
          title: `${scheme?.shortName || 'Application'} needs correction`,
          detail: item.nextAction || 'Marked Defected in your tracker. Review the portal remark.',
          href: '/tracker',
          kind: 'action',
        });
      }
    }

    for (const rem of reminders.filter((r) => !r.done).slice(0, 4)) {
      const dateStr = new Date(rem.date + 'T00:00:00').toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      });
      list.push({
        id: `rem-${rem.id}`,
        title: rem.title,
        detail: `Personal reminder · ${dateStr}`,
        href: '/planner',
        kind: 'reminder',
      });
    }

    for (const scheme of scholarshipSchemes.filter((s) => s.studentDeadline).slice(0, 2)) {
      const dateStr = new Date(scheme.studentDeadline! + 'T00:00:00').toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      list.push({
        id: `deadline-${scheme.id}`,
        title: `${scheme.shortName} reference date`,
        detail: `${scheme.deadlineStage || 'Application window'} · ${dateStr}`,
        href: `/scholarships/${scheme.id}`,
        kind: 'deadline',
      });
    }

    return list;
  }, [reminders, tracker]);

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const markRead = (id: string) => {
    if (readIds.includes(id)) return;
    const next = [...readIds, id];
    setReadIds(next);
    try {
      window.localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors.
    }
  };

  const markAllRead = () => {
    const next = Array.from(new Set([...readIds, ...notifications.map((n) => n.id)]));
    setReadIds(next);
    try {
      window.localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors.
    }
  };

  const initials = profile?.name?.trim()
    ? profile.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase()
    : '';

  const profileCompleted = profile
    ? [
        profile.name,
        profile.institution,
        profile.degree,
        profile.branch,
        profile.year,
        profile.state,
        profile.city,
      ].filter(Boolean).length
    : 0;
  const profilePct = Math.round((profileCompleted / 7) * 100);

  const currentMatch = navigation
    .flatMap((group) => group.items.map((item) => ({ ...item, group: group.label })))
    .find((item) => isActive(pathname, item.href));

  const pageLabel = currentMatch?.label || (pathname === '/profile' ? 'Profile & Settings' : 'Student Workspace');
  const groupLabel = currentMatch?.group || (pathname === '/profile' ? 'Account' : 'CampusPulse');

  return (
    <div className="cp-app">
      <aside className="cp-sidebar" aria-label="CampusPulse navigation">
        <Link href="/dashboard" className="cp-brand" aria-label="CampusPulse overview">
          <span className="cp-brand-mark">
            <GraduationCap size={22} strokeWidth={2} />
          </span>
          <span className="cp-brand-copy">
            <b>CampusPulse</b>
            <small>Student Scholarship Companion</small>
          </span>
        </Link>

        <div className="cp-nav-groups">
          {navigation.map((group) => (
            <section className="cp-nav-group" key={group.label}>
              <h2>{group.label}</h2>
              <nav aria-label={group.label}>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`cp-nav-link ${active ? 'active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                    >
                      {active && (
                        <motion.span
                          layoutId="cp-nav-active-pill"
                          className="cp-nav-active-pill"
                          transition={
                            reduced
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 460, damping: 36 }
                          }
                        />
                      )}
                      <span className="cp-nav-icon">
                        <Icon size={18} strokeWidth={active ? 2.2 : 1.85} />
                      </span>
                      <span className="cp-nav-label">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </section>
          ))}
        </div>

        <div className="cp-sidebar-bottom">
          <Link
            href="/profile"
            className={`cp-sidebar-profile ${pathname === '/profile' ? 'active' : ''}`}
            aria-current={pathname === '/profile' ? 'page' : undefined}
          >
            <span className="cp-profile-avatar">{initials || <UserRound size={17} />}</span>
            <span className="cp-sidebar-profile-copy">
              <b>{profile?.name?.trim() || 'Student Profile'}</b>
              <small>{profilePct}% details completed</small>
            </span>
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </aside>

      <div className="cp-content-shell">
        <header className="cp-topbar">
          <div className="cp-topbar-left">
            <Link href="/dashboard" className="cp-topbar-brand-mobile" aria-label="CampusPulse home">
              <GraduationCap size={19} strokeWidth={2} />
            </Link>
            <div className="cp-topbar-title">
              <span>{groupLabel}</span>
              <b>{pageLabel}</b>
            </div>
          </div>

          <div className="cp-topbar-tools">
            <QuickSearch />
            <LanguageSelector />

            <div className="cp-popover-wrap" ref={notifRef}>
              <button
                type="button"
                className="cp-topbar-icon-btn"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                aria-expanded={notifOpen}
                aria-label="Open notifications and reminders"
              >
                <Bell size={18} />
                {unreadCount > 0 && <span className="cp-notif-dot">{unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="cp-popover" role="dialog" aria-label="Notifications">
                  <div className="cp-popover-head">
                    <b>Notifications</b>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="m3-btn m3-btn-text m3-btn-sm"
                        onClick={markAllRead}
                      >
                        <CheckCheck size={14} /> Mark all read
                      </button>
                    )}
                  </div>
                  <div className="cp-popover-list">
                    {notifications.length ? (
                      notifications.map((item) => {
                        const isUnread = !readIds.includes(item.id);
                        return (
                          <Link
                            key={item.id}
                            href={item.href}
                            className={`cp-notif-item ${isUnread ? 'unread' : ''}`}
                            onClick={() => {
                              markRead(item.id);
                              setNotifOpen(false);
                            }}
                          >
                            <span className={`cp-notif-icon ${item.kind === 'action' ? 'warning' : ''}`}>
                              {item.kind === 'action' ? (
                                <AlertCircle size={15} />
                              ) : (
                                <CalendarClock size={15} />
                              )}
                            </span>
                            <span className="cp-notif-copy">
                              <b>{item.title}</b>
                              <small>{item.detail}</small>
                            </span>
                          </Link>
                        );
                      })
                    ) : (
                      <div className="quick-search-empty">
                        All caught up. Add personal reminders in your planner to see them here.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="cp-popover-wrap" ref={profileRef}>
              <button
                type="button"
                className="cp-topbar-profile-btn"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                aria-expanded={profileOpen}
                aria-label="Open student profile menu"
              >
                {initials || <UserRound size={17} />}
              </button>

              {profileOpen && (
                <div className="cp-popover" role="dialog" aria-label="Profile menu">
                  <div className="cp-profile-menu-head">
                    <span className="cp-profile-avatar">{initials || <UserRound size={17} />}</span>
                    <div>
                      <b>{profile?.name?.trim() || 'Student Workspace'}</b>
                      <small>{profile?.institution || `Profile ${profilePct}% completed`}</small>
                    </div>
                  </div>
                  <div className="cp-popover-list">
                    <Link href="/profile" className="cp-profile-menu-link" onClick={() => setProfileOpen(false)}>
                      <UserRound size={16} /> Profile &amp; Local Data
                    </Link>
                    <Link href="/tracker" className="cp-profile-menu-link" onClick={() => setProfileOpen(false)}>
                      <Bookmark size={16} /> My Applications ({tracker.length})
                    </Link>
                    <Link href="/eligibility-checker" className="cp-profile-menu-link" onClick={() => setProfileOpen(false)}>
                      <ShieldCheck size={16} /> Eligibility Checker
                    </Link>
                    <Link href="/sources" className="cp-profile-menu-link" onClick={() => setProfileOpen(false)}>
                      <Building2 size={16} /> Scholarship Offices &amp; Sources
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="cp-main">
          <div className="cp-main-inner">{children}</div>
        </main>

        <footer className="cp-footer">
          <span>
            <strong>CampusPulse</strong> · Independent student scholarship guidance. Always confirm details on official portals.
          </span>
          <Link href="/sources">Official sources &amp; offices ↗</Link>
        </footer>
      </div>

      <nav className="cp-mobile-nav" aria-label="Primary mobile navigation">
        {mobilePrimary.map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`cp-mobile-link ${active ? 'active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <span className="cp-mobile-icon-pill">
                <Icon size={19} strokeWidth={active ? 2.2 : 1.85} />
              </span>
              <span className="cp-mobile-label">{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          className={`cp-mobile-link ${moreOpen ? 'active' : ''}`}
          onClick={() => setMoreOpen(true)}
          aria-expanded={moreOpen}
        >
          <span className="cp-mobile-icon-pill">
            <MoreHorizontal size={19} />
          </span>
          <span className="cp-mobile-label">More</span>
        </button>
      </nav>

      {moreOpen && (
        <>
          <button
            className="m3-scrim"
            type="button"
            aria-label="Close navigation sheet"
            onClick={() => setMoreOpen(false)}
          />
          <section className="cp-mobile-sheet" role="dialog" aria-modal="true" aria-label="More CampusPulse pages">
            <div className="cp-sheet-handle" aria-hidden="true" />
            <div className="cp-mobile-sheet-head">
              <div>
                <b>More from CampusPulse</b>
                <small>Student tools, guidance and settings</small>
              </div>
              <button
                type="button"
                className="m3-btn m3-btn-icon"
                onClick={() => setMoreOpen(false)}
                aria-label="Close navigation sheet"
              >
                <X size={18} />
              </button>
            </div>

            {navigation.slice(1).map((group) => (
              <section className="cp-mobile-sheet-group" key={group.label}>
                <h2>{group.label}</h2>
                <div className="cp-mobile-sheet-list">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`cp-mobile-sheet-link ${active ? 'active' : ''}`}
                        onClick={() => setMoreOpen(false)}
                      >
                        <Icon size={18} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}

            <section className="cp-mobile-sheet-group">
              <h2>Account</h2>
              <div className="cp-mobile-sheet-list">
                <Link
                  href="/profile"
                  className={`cp-mobile-sheet-link ${pathname === '/profile' ? 'active' : ''}`}
                  onClick={() => setMoreOpen(false)}
                >
                  <UserRound size={18} />
                  <span>Profile &amp; Local Data</span>
                </Link>
              </div>
            </section>

            <div className="cp-mobile-language">
              <LanguageSelector />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
