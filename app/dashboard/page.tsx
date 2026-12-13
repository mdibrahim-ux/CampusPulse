'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, Bookmark, CalendarClock,
  CheckCircle2, FileSearch, GraduationCap, Landmark, ShieldCheck,
  UserRound, AlertCircle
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

export default function DashboardPage() {
  const [profile, setProfile] = useState<StudentProfile>(blankProfile);
  const [saved, setSaved] = useState<TrackerItem[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [today, setToday] = useState('');
  const [greeting, setGreeting] = useState('Good morning');

  useEffect(() => {
    const sync = () => {
      setProfile(getProfile());
      setSaved(getTracker());
      setReminders(getReminders());
    };
    sync();
    const now = new Date();
    setToday(now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }));
    const hour = now.getHours();
    setGreeting(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');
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

  const firstName = profile.name.trim().split(/\s+/)[0] || 'there';
  const upcoming: ScheduleItem[] = useMemo(() => {
    const todayKey = new Date();
    todayKey.setHours(0, 0, 0, 0);
    const minDate = todayKey.getTime();
    const personal: ScheduleItem[] = reminders
      .filter((item) => !item.done && new Date(item.date + 'T00:00:00').getTime() >= minDate)
      .map((item) => ({ id: item.id, title: item.title, date: item.date, kind: 'Personal reminder', href: '/planner' }));
    const schemeDates: ScheduleItem[] = scholarshipSchemes
      .filter((scheme) => scheme.studentDeadline && new Date(scheme.studentDeadline + 'T00:00:00').getTime() >= minDate)
      .map((scheme) => ({
        id: scheme.id,
        title: scheme.shortName + ' application date',
        date: scheme.studentDeadline!,
        kind: 'Scheme deadline',
        href: '/scholarships/' + scheme.id
      }));
    return [...personal, ...schemeDates].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  }, [reminders]);

  const profileCompleted = [profile.name, profile.institution, profile.degree, profile.branch, profile.year, profile.state, profile.city].filter(Boolean).length;
  const profileProgress = Math.round((profileCompleted / 7) * 100);
  const firstPriority = profileCompleted < 4
    ? { title: 'Add your study details', detail: 'A few basics make your workspace more useful.', href: '/profile', icon: UserRound }
    : { title: 'Check your scholarship eligibility', detail: 'Compare your details with the scheme conditions.', href: '/eligibility-checker', icon: ShieldCheck };

  const attention = [
    firstPriority,
    { title: 'Review a required document', detail: 'Understand what it proves and what to check.', href: '/document-review', icon: FileSearch },
    { title: 'Save a scheme to your list', detail: 'Keep useful scholarships easy to find.', href: '/scholarships', icon: Bookmark }
  ];

  const initials = profile.name.trim()
    ? profile.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    : '';

  return (
    <div className="dashboard-page">
      <header className="dashboard-greeting">
        <div>
          <span className="dashboard-date">{today || 'YOUR STUDENT WORKSPACE'}</span>
          <h1>{greeting}, {firstName}</h1>
          <p>Here’s what you can take care of today.</p>
        </div>
        <Link href="/profile" className="dashboard-user" aria-label="Open your student profile">
          <span>{initials || <UserRound size={19}/>}</span>
          <small>My profile</small>
          <ArrowUpRight size={14}/>
        </Link>
      </header>

      <div className="dashboard-top-grid">
        <section className="dashboard-welcome-card">
          <div className="welcome-mark"><GraduationCap size={22}/></div>
          <span className="welcome-overline">CAMPUSPULSE STUDENT SUPPORT</span>
          <h2>What do you need<br/>help with today?</h2>
          <p>Find a scholarship, check if you may qualify, or get help with your application documents.</p>
          <div className="welcome-actions">
            <Link href="/eligibility-checker" className="welcome-primary">Check eligibility <ArrowRight size={16}/></Link>
            <Link href="/scholarships" className="welcome-secondary">Browse scholarships <ArrowUpRight size={15}/></Link>
          </div>
          <div className="welcome-foot"><ShieldCheck size={14}/> Clear guidance with official scheme links.</div>
        </section>

        <aside className="dashboard-attention-card">
          <div className="dashboard-card-heading">
            <div><span>YOUR NEXT STEPS</span><h2>Start here</h2></div>
            <span className="attention-count">{attention.length}</span>
          </div>
          <div className="attention-list">
            {attention.map((item, index) => {
              const Icon = item.icon;
              return <Link className="attention-item" href={item.href} key={item.title}>
                <span className={'attention-item-icon attention-tone-' + index}><Icon size={17}/></span>
                <span><b>{item.title}</b><small>{item.detail}</small></span>
                <ArrowUpRight size={15}/>
              </Link>;
            })}
          </div>
          <div className="attention-note"><CheckCircle2 size={14}/> You can do these whenever you are ready.</div>
        </aside>
      </div>

      <div className="dashboard-stat-grid" aria-label="Your scholarship activity">
        <Link href="/scholarships" className="dashboard-stat stat-mint">
          <span className="stat-topline"><span>SCHEME DIRECTORY</span><span className="stat-icon"><GraduationCap size={17}/></span></span>
          <strong>{String(scholarshipSchemes.length).padStart(2, '0')}</strong>
          <span className="stat-description">Scholarship schemes in the current collection</span>
          <span className="stat-link">View scholarships <ArrowUpRight size={14}/></span>
        </Link>
        <Link href="/tracker" className="dashboard-stat stat-apricot">
          <span className="stat-topline"><span>YOUR SHORTLIST</span><span className="stat-icon"><Bookmark size={17}/></span></span>
          <strong>{String(saved.length).padStart(2, '0')}</strong>
          <span className="stat-description">Schemes you have saved for later</span>
          <span className="stat-link">Open saved list <ArrowUpRight size={14}/></span>
        </Link>
        <Link href="/profile" className="dashboard-stat stat-cyan">
          <span className="stat-topline"><span>PROFILE SETUP</span><span className="stat-icon"><UserRound size={17}/></span></span>
          <strong>{profileCompleted}<small>/7</small></strong>
          <span className="stat-progress-track" role="progressbar" aria-label="Profile completion" aria-valuemin={0} aria-valuemax={7} aria-valuenow={profileCompleted}>
            <i style={{ width: profileProgress + '%' }} />
          </span>
          <span className="stat-description">Core study and contact details added</span>
          <span className="stat-link">Complete your profile <ArrowUpRight size={14}/></span>
        </Link>
      </div>

      <div className="dashboard-lower-grid">
        <section className="dashboard-panel dashboard-schedule-card">
          <div className="dashboard-card-heading">
            <div><span>DATES AND FOLLOW-UPS</span><h2>Coming up</h2></div>
            <Link href="/planner" className="panel-link">Open planner <ArrowUpRight size={14}/></Link>
          </div>
          {upcoming.length ? (
            <div className="schedule-list">
              {upcoming.map((item, index) => (
                <Link href={item.href} className="schedule-row" key={item.id}>
                  <span className={'schedule-date schedule-date-' + (index % 3)}><b>{new Date(item.date + 'T00:00:00').getDate()}</b><small>{new Date(item.date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short' })}</small></span>
                  <span><b>{item.title}</b><small>{item.kind}</small></span>
                  <ArrowUpRight size={15}/>
                </Link>
              ))}
            </div>
          ) : (
            <div className="schedule-empty">
              <span><CalendarClock size={21}/></span>
              <div><b>Your schedule is clear.</b><p>Add a personal reminder when you have a document or application task to follow up.</p></div>
              <Link href="/planner">Add reminder <ArrowRight size={14}/></Link>
            </div>
          )}
          <div className="schedule-footnote"><AlertCircle size={13}/> Scheme dates are shown only when a date is present in the current reference record. Always confirm on the official portal.</div>
        </section>

        <section className="dashboard-panel dashboard-priority-card">
          <div className="dashboard-card-heading">
            <div><span>QUICK ACTIONS</span><h2>Today’s priorities</h2></div>
            <span className="priority-checkmark"><CheckCircle2 size={17}/></span>
          </div>
          <div className="priority-list">
            <Link href="/eligibility-checker"><span className="priority-number">01</span><span><b>Check your eligibility</b><small>Compare your study details with scheme rules.</small></span><span className="priority-go">Open</span></Link>
            <Link href="/document-review"><span className="priority-number">02</span><span><b>Check a document</b><small>Review a redacted document before uploading.</small></span><span className="priority-go">Open</span></Link>
            <Link href="/rejection-analyzer"><span className="priority-number">03</span><span><b>Understand a portal remark</b><small>Find out what a defect or rejection means.</small></span><span className="priority-go">Open</span></Link>
          </div>
          <Link href="/services" className="priority-footer">Explore other student services <ArrowUpRight size={14}/></Link>
        </section>
      </div>

      <section className="dashboard-help-strip">
        <div className="help-strip-icon"><Landmark size={21}/></div>
        <div><b>Need something beyond scholarships?</b><p>Find transport support, academic resources and student tools.</p></div>
        <Link href="/services">Browse student services <ArrowRight size={15}/></Link>
      </section>
    </div>
  );
}
