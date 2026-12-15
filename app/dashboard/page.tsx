'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  FileSearch,
  GraduationCap,
  ShieldCheck,
  UserRound,
  BriefcaseBusiness,
  AlertCircle,
} from 'lucide-react';
import { scholarshipSchemes } from '@/lib/scholarships';
import { getProfile, getReminders, getTracker } from '@/lib/storage';
import { blankProfile } from '@/lib/data';
import type { Reminder, StudentProfile, TrackerItem } from '@/lib/types';

type ScheduleItem = {
  id: string;
  title: string;
  date: string;
  kind: 'Personal reminder' | 'Scheme deadline';
  href: string;
};

const quickLinks = [
  { href: '/scholarships', title: 'Find scholarships', detail: 'Browse schemes and official application links.', icon: GraduationCap },
  { href: '/eligibility-checker', title: 'Check eligibility', detail: 'Compare your details with published conditions.', icon: ShieldCheck },
  { href: '/document-review', title: 'Review documents', detail: 'Understand what a document should contain.', icon: FileSearch },
  { href: '/services', title: 'Student services', detail: 'Explore transport and education support.', icon: BriefcaseBusiness },
];

function formatDate(value: string) {
  return new Date(value + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<StudentProfile>(blankProfile);
  const [saved, setSaved] = useState<TrackerItem[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [today, setToday] = useState('');

  useEffect(() => {
    const sync = () => {
      setProfile(getProfile());
      setSaved(getTracker());
      setReminders(getReminders());
    };
    sync();
    setToday(new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }));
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

  const upcoming: ScheduleItem[] = useMemo(() => {
    const todayKey = new Date();
    todayKey.setHours(0, 0, 0, 0);
    const minDate = todayKey.getTime();

    const personal: ScheduleItem[] = reminders
      .filter((item) => !item.done && new Date(item.date + 'T00:00:00').getTime() >= minDate)
      .map((item) => ({
        id: item.id,
        title: item.title,
        date: item.date,
        kind: 'Personal reminder',
        href: '/planner',
      }));

    const schemeDates: ScheduleItem[] = scholarshipSchemes
      .filter((scheme) => scheme.studentDeadline && new Date(scheme.studentDeadline + 'T00:00:00').getTime() >= minDate)
      .map((scheme) => ({
        id: scheme.id,
        title: scheme.shortName + ' application date',
        date: scheme.studentDeadline!,
        kind: 'Scheme deadline',
        href: '/scholarships/' + scheme.id,
      }));

    return [...personal, ...schemeDates].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  }, [reminders]);

  const profileCompleted = [
    profile.name,
    profile.institution,
    profile.degree,
    profile.branch,
    profile.year,
    profile.state,
    profile.city,
  ].filter(Boolean).length;
  const profileProgress = Math.round((profileCompleted / 7) * 100);

  const statusCounts = saved.reduce<Record<string, number>>((counts, item) => {
    counts[item.status] = (counts[item.status] || 0) + 1;
    return counts;
  }, {});

  return (
    <div className="cp-dashboard">
      <section className="cp-welcome">
        <div className="cp-welcome-copy">
          <span className="cp-eyebrow"><span /> STUDENT SUPPORT, MADE CLEAR</span>
          <h1>Make your next step<br /><em>towards support.</em></h1>
          <p>Find scholarships, check the requirements, prepare your documents and keep your applications organised — all in one place.</p>
          <div className="cp-welcome-actions">
            <Link href="/scholarships" className="cp-button cp-button-primary">Explore scholarships <ArrowRight size={16} /></Link>
            <Link href="/eligibility-checker" className="cp-button cp-button-secondary">Check eligibility</Link>
          </div>
        </div>
        <aside className="cp-welcome-aside">
          <div className="cp-welcome-date"><span>Today</span><b>{today || 'Your student workspace'}</b></div>
          <div className="cp-welcome-divider" />
          <div className="cp-trust-note">
            <span><ShieldCheck size={20} /></span>
            <div><b>Start with verified information</b><p>We link to official scheme sources. The provider makes the final eligibility and award decision.</p></div>
          </div>
        </aside>
      </section>

      <section className="cp-stat-grid" aria-label="Your scholarship workspace">
        <article className="cp-stat-card">
          <span className="cp-stat-icon"><GraduationCap size={19} /></span>
          <div><b>{scholarshipSchemes.length}</b><span>Listed schemes</span><small>In the current directory</small></div>
          <Link href="/scholarships" aria-label="Browse scholarships"><ArrowUpRight size={17} /></Link>
        </article>
        <article className="cp-stat-card">
          <span className="cp-stat-icon"><Bookmark size={18} /></span>
          <div><b>{saved.length}</b><span>Saved applications</span><small>Your personal shortlist</small></div>
          <Link href="/tracker" aria-label="View saved applications"><ArrowUpRight size={17} /></Link>
        </article>
        <article className="cp-stat-card">
          <span className="cp-stat-icon"><UserRound size={18} /></span>
          <div><b>{profileProgress}%</b><span>Profile completed</span><small>{profileCompleted} of 7 student details added</small></div>
          <Link href="/profile" aria-label="Complete your profile"><ArrowUpRight size={17} /></Link>
        </article>
      </section>

      <div className="cp-dashboard-grid">
        <div className="cp-dashboard-main">
          <section className="cp-section-card">
            <div className="cp-section-heading">
              <div><span className="cp-eyebrow">A GOOD PLACE TO START</span><h2>What would you like to do?</h2><p>Choose a task and CampusPulse will guide you through the next step.</p></div>
            </div>
            <div className="cp-quick-grid">
              {quickLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link href={item.href} className="cp-quick-card" key={item.href}>
                    <span><Icon size={19} /></span>
                    <b>{item.title}</b>
                    <small>{item.detail}</small>
                    <i><ArrowUpRight size={15} /></i>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="cp-section-card cp-deadline-card">
            <div className="cp-section-heading cp-heading-row">
              <div><span className="cp-eyebrow">DATES & FOLLOW-UPS</span><h2>Coming up</h2><p>Personal reminders and scheme dates recorded in the directory.</p></div>
              <Link href="/planner" className="cp-text-link">Open planner <ArrowRight size={15} /></Link>
            </div>
            {upcoming.length ? (
              <div className="cp-upcoming-list">
                {upcoming.map((item) => (
                  <Link href={item.href} className="cp-upcoming-item" key={item.id}>
                    <span className="cp-date-icon"><CalendarClock size={17} /></span>
                    <span className="cp-upcoming-copy"><b>{item.title}</b><small>{item.kind}</small></span>
                    <span className="cp-upcoming-date">{formatDate(item.date)}</span>
                    <ArrowUpRight size={15} />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="cp-empty-state">
                <CalendarClock size={21} />
                <div><b>No upcoming reminders</b><p>Add a personal follow-up in your planner. Check official portals for current scheme dates.</p></div>
                <Link href="/planner">Add reminder <ArrowRight size={14} /></Link>
              </div>
            )}
            <p className="cp-source-disclaimer"><AlertCircle size={14} /> Scheme dates are reference information. Confirm the current deadline with the official provider.</p>
          </section>

          <section className="cp-section-card">
            <div className="cp-section-heading cp-heading-row">
              <div><span className="cp-eyebrow">SCHOLARSHIP DIRECTORY</span><h2>Explore schemes</h2><p>A few entries from the current reference collection.</p></div>
              <Link href="/scholarships" className="cp-text-link">View all schemes <ArrowRight size={15} /></Link>
            </div>
            <div className="cp-featured-schemes">
              {scholarshipSchemes.slice(0, 3).map((scheme) => (
                <Link href={'/scholarships/' + scheme.id} className="cp-scheme-row" key={scheme.id}>
                  <span className="cp-scheme-icon"><GraduationCap size={18} /></span>
                  <span><b>{scheme.shortName}</b><small>{scheme.provider}</small></span>
                  <ArrowUpRight size={15} />
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className="cp-dashboard-side">
          <section className="cp-section-card cp-profile-card">
            <div className="cp-side-heading"><span className="cp-eyebrow">YOUR DETAILS</span><Link href="/profile" aria-label="Edit profile"><ArrowUpRight size={16} /></Link></div>
            <div className="cp-profile-summary">
              <span className="cp-profile-large-avatar">{profile.name.trim() ? profile.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() : <UserRound size={20} />}</span>
              <div><b>{profile.name.trim() || 'Complete your profile'}</b><small>{profile.institution || 'Add your college or institution'}</small></div>
            </div>
            <div className="cp-progress-heading"><span>Profile progress</span><b>{profileProgress}%</b></div>
            <div className="cp-progress-track"><span style={{ width: profileProgress + '%' }} /></div>
            <p className="cp-profile-hint">{profileProgress === 100 ? 'Your basic student details are filled in.' : 'A few details can make scheme comparisons more useful.'}</p>
            <Link href="/profile" className="cp-inline-action">Update student details <ArrowRight size={14} /></Link>
          </section>

          <section className="cp-section-card cp-applications-card">
            <div className="cp-side-heading"><div><span className="cp-eyebrow">APPLICATION TRACKER</span><h2>Your shortlist</h2></div><Link href="/tracker" aria-label="Open application tracker"><ArrowUpRight size={16} /></Link></div>
            {saved.length ? (
              <>
                <div className="cp-tracker-total"><b>{saved.length}</b><span>{saved.length === 1 ? 'scheme saved' : 'schemes saved'}</span></div>
                <div className="cp-status-list">
                  {Object.entries(statusCounts).slice(0, 4).map(([status, count]) => (
                    <div key={status}><span>{status}</span><b>{count}</b></div>
                  ))}
                </div>
                <Link href="/tracker" className="cp-inline-action">Manage applications <ArrowRight size={14} /></Link>
              </>
            ) : (
              <div className="cp-shortlist-empty">
                <Bookmark size={20} />
                <b>No saved scholarships yet</b>
                <p>Save a scheme from the directory to keep it here.</p>
                <Link href="/scholarships">Browse scholarships <ArrowRight size={14} /></Link>
              </div>
            )}
          </section>

          <div className="cp-help-card">
            <span><CheckCircle2 size={19} /></span>
            <b>Use official sources for final confirmation</b>
            <p>CampusPulse is an independent guide, not a government portal. Always verify eligibility, dates and documents with the issuing authority.</p>
            <Link href="/sources">View official sources <ArrowUpRight size={14} /></Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
