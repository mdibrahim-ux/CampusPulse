'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, Bookmark, CalendarClock,
  FileSearch, GraduationCap, Landmark, ShieldCheck, UserRound, TrainFront,
  AlertCircle, BookOpenCheck, BriefcaseBusiness, Globe2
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

const statusGroups = [
  { key: 'interested', label: 'Interested', color: 'chart-lime', statuses: ['Interested'] },
  { key: 'preparing', label: 'Preparing', color: 'chart-black', statuses: ['Preparing'] },
  { key: 'applied', label: 'Applied', color: 'chart-lime', statuses: ['Applied'] },
  { key: 'review', label: 'Under review', color: 'chart-black', statuses: ['Under verification'] },
  { key: 'approved', label: 'Approved', color: 'chart-lime', statuses: ['Approved', 'Awarded'] },
  { key: 'attention', label: 'Needs attention', color: 'chart-black', statuses: ['Defected', 'Rejected'] }
] as const;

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
    const now = new Date();
    setToday(now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }));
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
  const initials = profile.name.trim()
    ? profile.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    : '';

  const chartData = statusGroups.map((group) => ({
    ...group,
    value: saved.filter((item) => (group.statuses as readonly string[]).includes(item.status)).length
  }));
  const chartMax = Math.max(...chartData.map((item) => item.value), 1);
  const totalTracked = saved.length;

  const quickLinks = [
    { href: '/eligibility-checker', title: 'Eligibility checker', detail: 'See which schemes may fit your details.', icon: ShieldCheck, tone: 'quick-lime' },
    { href: '/document-review', title: 'Document review', detail: 'Check what your documents need to show.', icon: FileSearch, tone: 'quick-mint' },
    { href: '/services', title: 'Student services', detail: 'Explore transport and academic support.', icon: BriefcaseBusiness, tone: 'quick-neutral' },
    { href: '/sources', title: 'Official sources', detail: 'Open portals and department references.', icon: Globe2, tone: 'quick-neutral' }
  ];

  return (
    <div className="dashboard-page">
      <header className="dashboard-titlebar">
        <div className="dashboard-title-copy">
          <span className="dashboard-date">{today || 'STUDENT SUPPORT / OVERVIEW'} · CAMPUSPULSE TRANSIT</span>
          <h1>Your next opportunity<br/>is <span className="title-highlight">closer than you think.</span></h1>
          <p>One clear route through scholarships, documents and student services.</p>
        </div>
        <div className="dashboard-title-visual" aria-hidden="true">
          <span className="title-visual-sign">NEXT STOP <b>YOUR FUTURE</b></span>
          <svg viewBox="0 0 460 190" fill="none" role="presentation">
            <path d="M18 152H442" stroke="#17243D" strokeWidth="5" strokeLinecap="round"/>
            <path d="M18 162H442" stroke="#17243D" strokeWidth="2" strokeDasharray="4 9" strokeLinecap="round"/>
            <rect x="55" y="47" width="333" height="103" rx="24" fill="#F4C84A" stroke="#17243D" strokeWidth="5"/>
            <path d="M75 47V35C75 25 83 17 93 17H352C362 17 370 25 370 35V47" fill="#E85A43" stroke="#17243D" strokeWidth="5"/>
            <rect x="78" y="64" width="68" height="49" rx="9" fill="#E8EBDD" stroke="#17243D" strokeWidth="4"/>
            <rect x="155" y="64" width="68" height="49" rx="9" fill="#E8EBDD" stroke="#17243D" strokeWidth="4"/>
            <rect x="232" y="64" width="68" height="49" rx="9" fill="#E8EBDD" stroke="#17243D" strokeWidth="4"/>
            <rect x="309" y="64" width="55" height="49" rx="9" fill="#5279BA" stroke="#17243D" strokeWidth="4"/>
            <circle cx="110" cy="84" r="10" fill="#E85A43"/>
            <path d="M91 105C91 93 99 88 110 88C121 88 129 94 129 105" fill="#E85A43"/>
            <circle cx="188" cy="82" r="10" fill="#E85A43"/>
            <path d="M168 105C168 93 177 88 188 88C199 88 208 94 208 105" fill="#E85A43"/>
            <rect x="244" y="123" width="119" height="12" rx="6" fill="#17243D"/>
            <circle cx="112" cy="153" r="15" fill="#17243D" stroke="#E8EBDD" strokeWidth="5"/>
            <circle cx="333" cy="153" r="15" fill="#17243D" stroke="#E8EBDD" strokeWidth="5"/>
            <path d="M407 49L423 32L439 49M423 32V84" stroke="#17243D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="423" cy="96" r="6" fill="#E85A43" stroke="#17243D" strokeWidth="3"/>
          </svg>
          <span className="title-visual-route"><TrainFront size={14}/> STUDENT SUPPORT LINE <b>01 — 04</b></span>
          <i className="title-visual-halftone"/>
        </div>
        <div className="dashboard-title-actions">
          <Link href="/profile" className="dashboard-settings" aria-label="Edit your profile"><UserRound size={18}/></Link>
          <Link href="/eligibility-checker" className="dashboard-create-button"><span>+</span> Check Eligibility</Link>
        </div>
      </header>

      <nav className="dashboard-tabs" aria-label="Student workspace sections">
        <Link href="/dashboard" className="selected">Overview</Link>
        <Link href="/scholarships">Scholarships</Link>
        <Link href="/tracker">My Applications</Link>
        <Link href="/document-review">Documents</Link>
        <Link href="/services">Student Services</Link>
        <Link href="/sources">Official Sources</Link>
      </nav>

      <div className="dashboard-content-grid">
        <div className="dashboard-main-column">
          <div className="dashboard-feature-row">
            <Link href="/scholarships" className="dashboard-metric-card metric-directory">
              <div className="metric-card-top">
                <span className="metric-icon"><GraduationCap size={18}/></span>
                <span className="metric-label">SCHEME DIRECTORY</span>
                <ArrowUpRight size={16} className="metric-arrow"/>
              </div>
              <div className="metric-value">{String(scholarshipSchemes.length).padStart(2, '0')}</div>
              <p>Scholarship schemes in the current collection.</p>
              <div className="metric-card-foot"><span>Browse the directory</span><ArrowRight size={14}/></div>
            </Link>

            <Link href="/tracker" className="dashboard-metric-card metric-shortlist">
              <div className="metric-card-top">
                <span className="metric-icon"><Bookmark size={17}/></span>
                <span className="metric-label">MY SHORTLIST</span>
                <ArrowUpRight size={16} className="metric-arrow"/>
              </div>
              <div className="metric-value">{String(saved.length).padStart(2, '0')}</div>
              <p>Scholarship schemes you have saved to follow up.</p>
              <div className="metric-card-foot"><span>Open saved schemes</span><ArrowRight size={14}/></div>
            </Link>

            <section className="dashboard-spotlight">
              <div className="spotlight-orbit spotlight-orbit-one"/>
              <div className="spotlight-orbit spotlight-orbit-two"/>
              <div className="spotlight-mark"><BookOpenCheck size={21}/></div>
              <span className="spotlight-label">A SMARTER NEXT STEP</span>
              <h2>Find the support<br/>you can move<br/>forward with.</h2>
              <Link href="/eligibility-checker" className="spotlight-action">Check your eligibility <ArrowRight size={15}/></Link>
            </section>
          </div>

          <section className="dashboard-statistics">
            <div className="statistics-heading">
              <div className="statistics-title">
                <span className="statistics-icon"><Landmark size={17}/></span>
                <div><span className="statistics-eyebrow">YOUR APPLICATIONS</span><h2>Application overview</h2></div>
              </div>
              <div className="statistics-legend">
                <span><i className="legend-black"/> Saved stages</span>
                <span><i className="legend-lime"/> Active progress</span>
              </div>
            </div>

            {totalTracked > 0 ? (
              <div className="application-chart" role="img" aria-label={chartData.map((item) => item.label + ': ' + item.value).join(', ')}>
                <div className="chart-axis">
                  <span>{chartMax}</span><span>{Math.ceil(chartMax * .75)}</span><span>{Math.ceil(chartMax * .5)}</span><span>{Math.ceil(chartMax * .25)}</span><span>0</span>
                </div>
                <div className="chart-columns">
                  {chartData.map((item) => {
                    const height = item.value ? Math.max(12, (item.value / chartMax) * 100) : 0;
                    return (
                      <div className="chart-column" key={item.key}>
                        <b className="chart-count">{item.value}</b>
                        <div className="chart-track">
                          <span className={'chart-bar-fill ' + item.color} style={{ height: height + '%' }}>
                            {item.value > 0 && <i/>}
                          </span>
                        </div>
                        <span className="chart-label">{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="chart-empty">
                <span className="chart-empty-mark"><Bookmark size={19}/></span>
                <div><b>Your application activity will appear here.</b><p>Save a scholarship to your list and update its status as you progress.</p></div>
                <Link href="/scholarships">Explore scholarships <ArrowRight size={14}/></Link>
              </div>
            )}
            <div className="statistics-footer">
              <span><b>{saved.length}</b> saved {saved.length === 1 ? 'scheme' : 'schemes'}</span>
              <Link href="/tracker">Manage applications <ArrowUpRight size={14}/></Link>
            </div>
          </section>
        </div>

        <aside className="dashboard-side-column">
          <div className="dashboard-quick-panel">
            <div className="side-panel-heading"><span>QUICK ACCESS</span><b>What do you need?</b></div>
            <div className="quick-link-grid">
              {quickLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link href={item.href} className={'quick-link-card ' + item.tone} key={item.href}>
                    <span className="quick-link-icon"><Icon size={18}/></span>
                    <ArrowUpRight size={15} className="quick-link-arrow"/>
                    <b>{item.title}</b>
                    <small>{item.detail}</small>
                  </Link>
                );
              })}
            </div>
          </div>

          <section className="dashboard-profile-card">
            <div className="profile-mini-top">
              <span className="profile-mini-icon">{initials || <UserRound size={18}/>}</span>
              <span className="profile-mini-tag">PROFILE</span>
              <ArrowUpRight size={15}/>
            </div>
            <div className="profile-mini-copy"><b>{profile.name.trim() || 'Complete your profile'}</b><small>{profile.institution || 'Add your college and study details'}</small></div>
            <div className="profile-mini-progress"><span><i style={{ width: profileProgress + '%' }}/></span><b>{profileCompleted}/7</b></div>
            <Link href="/profile" className="profile-mini-link">Update student details <ArrowRight size={13}/></Link>
          </section>

          <section className="dashboard-upcoming">
            <div className="side-panel-heading"><span>DATES &amp; FOLLOW-UPS</span><Link href="/planner">Planner <ArrowUpRight size={13}/></Link></div>
            <h2>Coming up</h2>
            {upcoming.length ? (
              <div className="upcoming-list">
                {upcoming.map((item, index) => (
                  <Link href={item.href} className="upcoming-item" key={item.id}>
                    <span className={'upcoming-date upcoming-date-' + (index % 3)}>
                      <b>{new Date(item.date + 'T00:00:00').getDate()}</b>
                      <small>{new Date(item.date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short' })}</small>
                    </span>
                    <span className="upcoming-copy"><b>{item.title}</b><small>{item.kind}</small></span>
                    <ArrowUpRight size={14}/>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="upcoming-empty">
                <CalendarClock size={19}/>
                <b>No upcoming reminders</b>
                <p>Use your planner to add an application or document follow-up.</p>
                <Link href="/planner">Add a reminder <ArrowRight size={13}/></Link>
              </div>
            )}
            <p className="upcoming-note"><AlertCircle size={12}/> Confirm scheme dates on the official portal.</p>
          </section>

          <Link href="/services" className="dashboard-community-card">
            <span><BriefcaseBusiness size={18}/></span>
            <div><b>Explore student services</b><small>Find transport, academic and campus support.</small></div>
            <ArrowUpRight size={15}/>
          </Link>
        </aside>
      </div>
    </div>
  );
}
