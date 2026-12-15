'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  Bus,
  CalendarClock,
  CheckCircle2,
  Code2,
  FileCheck2,
  FileSearch,
  GraduationCap,
  ShieldCheck,
  UserRound,
  Wallet,
} from 'lucide-react';
import { documentOptions, scholarshipSchemes } from '@/lib/scholarships';
import { studentServices } from '@/lib/services';
import { getDocumentChecks, getProfile, getReminders, getTracker } from '@/lib/storage';
import { blankProfile } from '@/lib/data';
import type { OpportunityStatus, Reminder, StudentProfile, TrackerItem } from '@/lib/types';

type ScheduleItem = {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  daysLeft: number;
  kind: 'Personal reminder' | 'Scheme deadline';
  href: string;
};

const quickActions = [
  { href: '/eligibility-checker', title: 'Check Eligibility', detail: 'Compare your details with scheme rules', icon: ShieldCheck },
  { href: '/scholarships', title: 'Find Scholarships', detail: 'Browse schemes and official links', icon: GraduationCap },
  { href: '/document-review', title: 'Review Documents', detail: 'Inspect scans and track readiness', icon: FileSearch },
  { href: '/tracker', title: 'Track Applications', detail: 'Update status and next steps', icon: Bookmark },
  { href: '/services', title: 'Bus Pass & Services', detail: 'Transport, finance and student tools', icon: Bus },
  { href: '/rejection-analyzer', title: 'Rejection Help', detail: 'Decode portal remarks and defects', icon: AlertCircle },
];

function getGreeting(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate(value: string) {
  return new Date(value + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function progressForStatus(status: OpportunityStatus) {
  switch (status) {
    case 'Interested': return 20;
    case 'Preparing': return 40;
    case 'Applied': return 60;
    case 'Under verification': return 80;
    case 'Defected': return 55;
    case 'Approved':
    case 'Awarded': return 100;
    case 'Rejected':
    case 'Withdrawn': return 100;
    default: return 20;
  }
}

function badgeToneForStatus(status: OpportunityStatus) {
  if (status === 'Approved' || status === 'Awarded') return 'm3-badge-success';
  if (status === 'Defected') return 'm3-badge-warning';
  if (status === 'Rejected') return 'm3-badge-error';
  if (status === 'Applied' || status === 'Under verification') return 'm3-badge-info';
  return 'm3-badge-primary';
}

function urgencyBadge(daysLeft: number) {
  if (daysLeft <= 3) return { label: daysLeft === 0 ? 'Today' : `${daysLeft}d left`, className: 'm3-badge-error' };
  if (daysLeft <= 14) return { label: `${daysLeft}d left`, className: 'm3-badge-warning' };
  return { label: `${daysLeft}d left`, className: 'm3-badge-neutral' };
}

export default function DashboardPage() {
  const reduced = useReducedMotion();
  const [profile, setProfile] = useState<StudentProfile>(blankProfile);
  const [saved, setSaved] = useState<TrackerItem[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [readyDocIds, setReadyDocIds] = useState<string[]>([]);
  const [todayLabel, setTodayLabel] = useState('');
  const [greeting, setGreeting] = useState('Welcome');

  useEffect(() => {
    const sync = () => {
      setProfile(getProfile());
      setSaved(getTracker());
      setReminders(getReminders());
      const checks = getDocumentChecks();
      setReadyDocIds(checks.general || []);
    };
    sync();

    const now = new Date();
    setGreeting(getGreeting(now.getHours()));
    setTodayLabel(
      now.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    );

    window.addEventListener('storage', sync);
    window.addEventListener('campuspulse-profile', sync);
    window.addEventListener('campuspulse-tracker', sync);
    window.addEventListener('campuspulse-reminders', sync);
    window.addEventListener('campuspulse-documents', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('campuspulse-profile', sync);
      window.removeEventListener('campuspulse-tracker', sync);
      window.removeEventListener('campuspulse-reminders', sync);
      window.removeEventListener('campuspulse-documents', sync);
    };
  }, []);

  const upcoming: ScheduleItem[] = useMemo(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const minMs = todayStart.getTime();
    const dayMs = 86400000;

    const personal: ScheduleItem[] = reminders
      .filter((item) => !item.done && new Date(item.date + 'T00:00:00').getTime() >= minMs)
      .map((item) => {
        const diff = Math.round((new Date(item.date + 'T00:00:00').getTime() - minMs) / dayMs);
        return {
          id: `rem-${item.id}`,
          title: item.title,
          subtitle: 'Personal reminder',
          date: item.date,
          daysLeft: diff,
          kind: 'Personal reminder',
          href: '/planner',
        };
      });

    const schemeDates: ScheduleItem[] = scholarshipSchemes
      .filter((scheme) => scheme.studentDeadline && new Date(scheme.studentDeadline + 'T00:00:00').getTime() >= minMs)
      .map((scheme) => {
        const diff = Math.round((new Date(scheme.studentDeadline! + 'T00:00:00').getTime() - minMs) / dayMs);
        return {
          id: `scheme-${scheme.id}`,
          title: scheme.shortName,
          subtitle: `${scheme.provider} · ${scheme.deadlineStage || 'Student applications'}`,
          date: scheme.studentDeadline!,
          daysLeft: diff,
          kind: 'Scheme deadline',
          href: `/scholarships/${scheme.id}`,
        };
      });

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

  const docTotal = documentOptions.length;
  const docReadyCount = readyDocIds.length;
  const docPct = Math.round((docReadyCount / docTotal) * 100);
  const ringRadius = 30;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - docPct / 100);

  const featuredServices = studentServices.filter((s) => s.featured).slice(0, 3);
  const firstName = profile.name.trim().split(/\s+/)[0];
  const fade = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.24, delay, ease: [0.2, 0, 0, 1] as const },
        };

  return (
    <div className="cp-page">
      {/* 9.1 Welcome Section */}
      <motion.section className="ov-welcome" {...fade(0)}>
        <div className="ov-welcome-copy">
          <h1>{firstName ? `${greeting}, ${firstName}` : `${greeting}`}</h1>
          <p>Your education journey, organised in one place.</p>
        </div>
        <div className="ov-welcome-meta">
          {todayLabel && (
            <span className="ov-meta-pill">
              <CalendarClock size={14} aria-hidden="true" /> {todayLabel}
            </span>
          )}
          {profile.degree && (
            <span className="ov-meta-pill">
              <GraduationCap size={14} aria-hidden="true" />
              {[profile.degree, profile.year].filter(Boolean).join(' · ')}
            </span>
          )}
        </div>
      </motion.section>

      {/* 9.2 Main Scholarship Discovery Hero */}
      <motion.section className="ov-hero" {...fade(0.04)}>
        <div className="ov-hero-copy">
          <span className="m3-eyebrow">
            <span className="m3-eyebrow-dot" /> Scholarship Discovery
          </span>
          <h2>Find scholarships that match your journey.</h2>
          <p>
            Explore verified financial support opportunities, check published eligibility criteria before applying, and
            keep your documents and portal deadlines in sync.
          </p>
          <div className="ov-hero-actions">
            <Link href="/scholarships" className="m3-btn m3-btn-primary m3-btn-lg">
              Explore Scholarships <ArrowRight size={17} />
            </Link>
            <Link href="/eligibility-checker" className="m3-btn m3-btn-tonal m3-btn-lg">
              Check My Eligibility
            </Link>
          </div>
        </div>

        <div className="ov-hero-art" aria-hidden="true">
          <div className="ov-hero-art-shape-1" />
          <div className="ov-hero-art-shape-2" />
          <div className="ov-hero-art-card">
            <span className="ov-hero-art-icon">
              <ShieldCheck size={19} />
            </span>
            <div>
              <b>Official sources linked</b>
              <small>Every scheme links directly to NSP or ministry notices.</small>
            </div>
          </div>
          <div className="ov-hero-art-card">
            <span className="ov-hero-art-icon tertiary">
              <FileCheck2 size={19} />
            </span>
            <div>
              <b>Privacy-first workspace</b>
              <small>No Aadhaar, OTR, or bank numbers ever requested.</small>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 9.3 Compact Expressive Statistics */}
      <motion.section className="ov-stats" aria-label="Workspace overview metrics" {...fade(0.08)}>
        <Link href="/scholarships" className="ov-stat-card">
          <div className="ov-stat-top">
            <span className="ov-stat-icon">
              <GraduationCap size={19} />
            </span>
            <ArrowUpRight size={16} color="var(--sys-color-on-surface-muted)" />
          </div>
          <div>
            <div className="ov-stat-value">{scholarshipSchemes.length}</div>
            <div className="ov-stat-label">Available Scholarships</div>
            <div className="ov-stat-sub">Verified reference directory</div>
          </div>
        </Link>

        <Link href="/tracker" className="ov-stat-card">
          <div className="ov-stat-top">
            <span className="ov-stat-icon secondary">
              <Bookmark size={19} />
            </span>
            <ArrowUpRight size={16} color="var(--sys-color-on-surface-muted)" />
          </div>
          <div>
            <div className="ov-stat-value">{saved.length}</div>
            <div className="ov-stat-label">Saved Applications</div>
            <div className="ov-stat-sub">
              {saved.length ? 'Tracked in your shortlist' : 'Shortlist schemes to track'}
            </div>
          </div>
        </Link>

        <Link href="/planner" className="ov-stat-card">
          <div className="ov-stat-top">
            <span className="ov-stat-icon tertiary">
              <CalendarClock size={19} />
            </span>
            <ArrowUpRight size={16} color="var(--sys-color-on-surface-muted)" />
          </div>
          <div>
            <div className="ov-stat-value">{upcoming.length}</div>
            <div className="ov-stat-label">Upcoming Dates</div>
            <div className="ov-stat-sub">Reminders &amp; scheme windows</div>
          </div>
        </Link>

        <Link href="/profile" className="ov-stat-card">
          <div className="ov-stat-top">
            <span className="ov-stat-icon">
              <UserRound size={19} />
            </span>
            <ArrowUpRight size={16} color="var(--sys-color-on-surface-muted)" />
          </div>
          <div>
            <div className="ov-stat-value">{profileProgress}%</div>
            <div className="ov-stat-label">Profile Readiness</div>
            <div className="ov-stat-sub">{profileCompleted} of 7 academic fields</div>
          </div>
        </Link>
      </motion.section>

      {/* Main 2-Column Workspace Grid */}
      <motion.div className="ov-grid" {...fade(0.12)}>
        <div className="ov-col">
          {/* 9.4 Deadlines Approaching */}
          <section className="m3-card">
            <div className="m3-section-header">
              <div>
                <span className="m3-eyebrow">Dates &amp; Follow-ups</span>
                <h2>Deadlines approaching</h2>
                <p>Personal reminders and reference dates from the scholarship directory.</p>
              </div>
              <Link href="/planner" className="m3-btn m3-btn-text m3-btn-sm">
                View all <ArrowRight size={15} />
              </Link>
            </div>

            {upcoming.length ? (
              <div className="ov-list">
                {upcoming.map((item) => {
                  const urgency = urgencyBadge(item.daysLeft);
                  return (
                    <Link href={item.href} key={item.id} className="ov-deadline-row">
                      <span className="ov-stat-icon" style={{ width: 38, height: 38 }}>
                        <CalendarClock size={17} />
                      </span>
                      <div className="ov-deadline-copy">
                        <b>{item.title}</b>
                        <small>{item.subtitle}</small>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <span className={`m3-badge ${urgency.className}`}>{urgency.label}</span>
                        <div style={{ font: 'var(--sys-type-label-sm)', color: 'var(--sys-color-on-surface-muted)', marginTop: 4 }}>
                          {formatDate(item.date)}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="m3-empty" style={{ marginTop: 16 }}>
                <span className="m3-empty-icon">
                  <CalendarClock size={22} />
                </span>
                <h3>No upcoming dates recorded</h3>
                <p>
                  Add personal follow-up reminders in your planner, or check the official NSP portal for current
                  academic-year application windows.
                </p>
                <Link href="/planner" className="m3-btn m3-btn-tonal m3-btn-sm">
                  Add a reminder <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </section>

          {/* 9.5 Application Progress */}
          <section className="m3-card">
            <div className="m3-section-header">
              <div>
                <span className="m3-eyebrow">Application Progress</span>
                <h2>Your active applications</h2>
                <p>Track preparation, submission and verification stages in one place.</p>
              </div>
              <Link href="/tracker" className="m3-btn m3-btn-text m3-btn-sm">
                Open tracker <ArrowRight size={15} />
              </Link>
            </div>

            {saved.length ? (
              <div className="ov-list">
                {saved.slice(0, 3).map((item) => {
                  const scheme = scholarshipSchemes.find((s) => s.id === item.opportunityId);
                  if (!scheme) return null;
                  const pct = progressForStatus(item.status);
                  return (
                    <Link href="/tracker" key={item.opportunityId} className="ov-app-row">
                      <div className="ov-app-row-top">
                        <div>
                          <b>{scheme.shortName}</b>
                          <div style={{ font: 'var(--sys-type-body-sm)', color: 'var(--sys-color-on-surface-muted)' }}>
                            {scheme.provider}
                          </div>
                        </div>
                        <span className={`m3-badge ${badgeToneForStatus(item.status)}`}>{item.status}</span>
                      </div>
                      <div className="m3-progress" aria-label={`Progress ${pct}%`}>
                        <div className="m3-progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="ov-app-row-meta">
                        <span>Next: {item.nextAction || 'Review official requirements'}</span>
                        <span>Updated {new Date(item.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="m3-empty" style={{ marginTop: 16 }}>
                <span className="m3-empty-icon">
                  <Bookmark size={22} />
                </span>
                <h3>No scholarships saved yet</h3>
                <p>Explore available scholarships and save the opportunities that fit your academic profile.</p>
                <Link href="/scholarships" className="m3-btn m3-btn-primary m3-btn-sm">
                  Explore scholarships <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </section>

          {/* 9.7 Quick Actions */}
          <section className="m3-card">
            <div className="m3-section-header">
              <div>
                <span className="m3-eyebrow">Quick Actions</span>
                <h2>Jump right into a task</h2>
              </div>
            </div>
            <div className="ov-quick-grid">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link href={action.href} key={action.href} className="ov-quick-tile">
                    <span className="ov-quick-tile-icon">
                      <Icon size={18} />
                    </span>
                    <b>{action.title}</b>
                    <small>{action.detail}</small>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="ov-col">
          {/* 9.6 Document Readiness Widget */}
          <section className="m3-card">
            <div className="m3-section-header">
              <div>
                <span className="m3-eyebrow">Document Readiness</span>
                <h2>Preparation checklist</h2>
              </div>
            </div>

            <div className="ov-doc-ring-row">
              <svg width="74" height="74" viewBox="0 0 74 74" aria-hidden="true" style={{ flexShrink: 0 }}>
                <circle
                  cx="37"
                  cy="37"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--sys-color-surface-container-high)"
                  strokeWidth="7"
                />
                <circle
                  cx="37"
                  cy="37"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--sys-color-primary)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 37 37)"
                  style={{ transition: 'stroke-dashoffset 380ms cubic-bezier(0.2, 0, 0, 1)' }}
                />
                <text
                  x="37"
                  y="41"
                  textAnchor="middle"
                  fill="var(--sys-color-on-surface)"
                  fontSize="14"
                  fontWeight="700"
                >
                  {docPct}%
                </text>
              </svg>

              <div className="ov-doc-counts">
                <div className="ov-doc-count-box">
                  <b>{docReadyCount}</b>
                  <span>Marked ready</span>
                </div>
                <div className="ov-doc-count-box">
                  <b>{docTotal - docReadyCount}</b>
                  <span>Still to check</span>
                </div>
              </div>
            </div>

            <p style={{ font: 'var(--sys-type-body-sm)', marginBottom: 14 }}>
              Track standard scholarship certificates and upload redacted scans for a quick visual check before portal
              submission.
            </p>
            <Link href="/document-review" className="m3-btn m3-btn-tonal" style={{ width: '100%' }}>
              Review Documents <ArrowRight size={15} />
            </Link>
          </section>

          {/* Profile Completion Card */}
          <section className="m3-card">
            <div className="m3-section-header">
              <div>
                <span className="m3-eyebrow">Student Profile</span>
                <h2>{profile.name.trim() || 'Add your details'}</h2>
                <p>{profile.institution || 'Local to this browser only'}</p>
              </div>
            </div>
            <div style={{ marginTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', font: 'var(--sys-type-label-md)', marginBottom: 6 }}>
                <span>Completion</span>
                <span>{profileProgress}%</span>
              </div>
              <div className="m3-progress">
                <div className="m3-progress-fill" style={{ width: `${profileProgress}%` }} />
              </div>
            </div>
            <Link href="/profile" className="m3-btn m3-btn-outlined" style={{ width: '100%', marginTop: 16 }}>
              Update academic profile <ArrowRight size={15} />
            </Link>
          </section>

          {/* Verification Trust Note */}
          <div className="m3-notice">
            <span className="m3-notice-icon">
              <CheckCircle2 size={18} />
            </span>
            <div className="m3-notice-body">
              <b>Independent student guide</b>
              <p>
                CampusPulse is not a government portal. Always confirm eligibility, closing dates and document formats
                on the official issuing portal.
              </p>
              <Link
                href="/sources"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  marginTop: 8,
                  font: 'var(--sys-type-label-md)',
                  color: 'var(--sys-color-primary)',
                }}
              >
                View official sources &amp; offices <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </aside>
      </motion.div>

      {/* 9.8 Student Services Preview */}
      <motion.section className="m3-card m3-card-tonal" {...fade(0.16)}>
        <div className="m3-section-header">
          <div>
            <span className="m3-eyebrow">
              <BriefcaseBusiness size={13} aria-hidden="true" /> Student Services
            </span>
            <h2>Beyond scholarships</h2>
            <p>Verified transport passes, academic record wallets and free student software directories.</p>
          </div>
          <Link href="/services" className="m3-btn m3-btn-outlined m3-btn-sm">
            Explore all services <ArrowRight size={15} />
          </Link>
        </div>

        <div className="ov-services-grid">
          {featuredServices.map((service) => {
            const Icon =
              service.category === 'Transport'
                ? Bus
                : service.category === 'Education finance'
                  ? Wallet
                  : Code2;
            return (
              <article key={service.id} className="ov-service-mini">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span className="ov-stat-icon" style={{ width: 38, height: 38 }}>
                    <Icon size={18} />
                  </span>
                  <span className="m3-badge m3-badge-neutral">{service.category}</span>
                </div>
                <b>{service.name}</b>
                <p>{service.summary}</p>
                <a
                  href={service.url}
                  target="_blank"
                  rel="noreferrer"
                  className="m3-btn m3-btn-text m3-btn-sm"
                  style={{ alignSelf: 'flex-start', paddingLeft: 0 }}
                >
                  {service.urlLabel} <ArrowUpRight size={14} />
                </a>
              </article>
            );
          })}
        </div>
      </motion.section>
    </div>
  );
}
