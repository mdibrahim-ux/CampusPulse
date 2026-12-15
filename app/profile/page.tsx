'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Download, GraduationCap, Save, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import { blankProfile } from '@/lib/data';
import {
  getProfile,
  getReminders,
  getTracker,
  saveProfile,
  saveReminders,
  saveTracker,
} from '@/lib/storage';
import { SectionHeading } from '@/components/section-heading';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/components/ui/toast';
import type { StudentProfile } from '@/lib/types';

export default function ProfilePage() {
  const { showToast } = useToast();
  const [p, setP] = useState<StudentProfile>(blankProfile);
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  useEffect(() => {
    setP(getProfile());
    setReady(true);
  }, []);

  const set = (k: keyof StudentProfile, v: string) => {
    setP((old) => ({ ...old, [k]: v }));
    setSaved(false);
  };

  const completion = [p.name, p.institution, p.degree, p.branch, p.year, p.state, p.city].filter(Boolean).length;
  const pct = Math.round((completion / 7) * 100);
  const initials = p.name.trim()
    ? p.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((x) => x[0])
        .join('')
        .toUpperCase()
    : '';

  const save = () => {
    saveProfile(p);
    setSaved(true);
    window.dispatchEvent(new Event('campuspulse-profile'));
    showToast('Academic profile saved in this browser', 'success');
  };

  const confirmClear = () => {
    setP(blankProfile);
    saveProfile(blankProfile);
    saveTracker([]);
    saveReminders([]);
    setSaved(false);
    setConfirmClearOpen(false);
    window.dispatchEvent(new Event('campuspulse-profile'));
    window.dispatchEvent(new Event('campuspulse-tracker'));
    window.dispatchEvent(new Event('campuspulse-reminders'));
    showToast('All local CampusPulse data cleared');
  };

  const exportData = () => {
    const data = {
      profile: p,
      tracker: getTracker(),
      reminders: getReminders(),
      exportedAt: new Date().toISOString(),
    };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'campuspulse-data.json';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Exported CampusPulse data as JSON', 'success');
  };

  if (!ready) {
    return (
      <div className="cp-page">
        <div className="cp-skeleton" style={{ height: 130 }} />
        <div className="cp-skeleton" style={{ height: 320 }} />
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="cp-page">
        <SectionHeading
          eyebrow="Profile & Settings"
          title="Your academic profile."
          description="Keep your basic study details here for quick reference. Sensitive eligibility inputs such as income, category and disability percentage are handled separately in the Eligibility Checker."
          tone="primary"
          icon={UserRound}
        />

        <section className="prof-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span className="prof-avatar-lg">{initials || <UserRound size={26} />}</span>
            <div>
              <span className="m3-eyebrow">Local Student Profile</span>
              <h2 style={{ font: 'var(--sys-type-headline-sm)', marginTop: 2 }}>
                {p.name.trim() || 'Add your name below'}
              </h2>
              <p style={{ font: 'var(--sys-type-body-sm)', marginTop: 2 }}>
                {[p.degree, p.branch, p.year].filter(Boolean).join(' · ') || 'No academic details added yet'}
              </p>
            </div>
          </div>

          <div style={{ minWidth: 200 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', font: 'var(--sys-type-label-md)', marginBottom: 6 }}>
              <span>Profile completion</span>
              <span>{pct}%</span>
            </div>
            <div className="m3-progress">
              <div className="m3-progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </section>

        <div className="doc-layout">
          <section className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <span className="m3-eyebrow">01 · Academic Details</span>
                <h2 style={{ font: 'var(--sys-type-headline-md)', marginTop: 4 }}>Education &amp; location</h2>
              </div>
              <GraduationCap size={22} color="var(--sys-color-primary)" />
            </div>

            <div className="prof-form-grid">
              <label className="m3-field prof-field-full">
                <span className="m3-field-label">Full name <small>optional</small></span>
                <input
                  className="m3-input"
                  value={p.name}
                  onChange={(e) => set('name', e.target.value)}
                  placeholder="Your name"
                />
              </label>

              <label className="m3-field prof-field-full">
                <span className="m3-field-label">College / University</span>
                <input
                  className="m3-input"
                  value={p.institution}
                  onChange={(e) => set('institution', e.target.value)}
                  placeholder="Institution name"
                />
              </label>

              <label className="m3-field">
                <span className="m3-field-label">Degree</span>
                <select className="m3-select" value={p.degree} onChange={(e) => set('degree', e.target.value)}>
                  <option value="">Select</option>
                  {['B.Tech', 'B.E.', 'B.Sc.', 'B.Com.', 'B.A.', 'BBA', 'BCA', 'M.Tech', 'M.Sc.', 'MBA', 'Other'].map(
                    (x) => (
                      <option key={x}>{x}</option>
                    )
                  )}
                </select>
              </label>

              <label className="m3-field">
                <span className="m3-field-label">Current year</span>
                <select className="m3-select" value={p.year} onChange={(e) => set('year', e.target.value)}>
                  <option value="">Select</option>
                  {[
                    '1st year',
                    '2nd year',
                    '3rd year',
                    '4th year',
                    'Postgraduate',
                    'Research scholar',
                    'Graduate',
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>

              <label className="m3-field prof-field-full">
                <span className="m3-field-label">Branch / programme</span>
                <input
                  className="m3-input"
                  value={p.branch}
                  onChange={(e) => set('branch', e.target.value)}
                  placeholder="e.g. Computer Science and Engineering"
                />
              </label>

              <label className="m3-field">
                <span className="m3-field-label">CGPA <small>optional</small></span>
                <input
                  className="m3-input"
                  value={p.cgpa}
                  onChange={(e) => set('cgpa', e.target.value)}
                  inputMode="decimal"
                  placeholder="Out of 10"
                />
              </label>

              <label className="m3-field">
                <span className="m3-field-label">City</span>
                <input
                  className="m3-input"
                  value={p.city}
                  onChange={(e) => set('city', e.target.value)}
                  placeholder="City"
                />
              </label>

              <label className="m3-field prof-field-full">
                <span className="m3-field-label">State</span>
                <input
                  className="m3-input"
                  value={p.state}
                  onChange={(e) => set('state', e.target.value)}
                  placeholder="State"
                />
              </label>
            </div>

            <div className="el-step-footer" style={{ marginTop: 4 }}>
              <span style={{ font: 'var(--sys-type-body-sm)', color: 'var(--sys-color-on-surface-muted)' }}>
                {saved ? 'All changes saved in this browser.' : 'Press Save to update your local profile.'}
              </span>
              <button type="button" className="m3-btn m3-btn-primary" onClick={save}>
                <Save size={16} /> {saved ? 'Saved' : 'Save profile'}
              </button>
            </div>
          </section>

          <aside className="detail-aside-sticky">
            <div className="m3-notice">
              <span className="m3-notice-icon"><ShieldCheck size={18} /></span>
              <div className="m3-notice-body">
                <b>Keep sensitive IDs off this app</b>
                <p>
                  Never enter Aadhaar, OTR, bank account numbers, portal passwords or OTPs. CampusPulse never requires
                  them.
                </p>
              </div>
            </div>

            <section className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span className="m3-eyebrow">Data Controls</span>
              <h3 style={{ font: 'var(--sys-type-title-md)' }}>Manage local browser data</h3>
              <p style={{ font: 'var(--sys-type-body-sm)' }}>
                Your profile, tracked applications and reminders are stored only in this browser. Export a JSON copy or
                reset your workspace anytime.
              </p>
              <button type="button" className="m3-btn m3-btn-outlined" onClick={exportData}>
                <Download size={15} /> Export my data (JSON)
              </button>
              <button
                type="button"
                className="m3-btn m3-btn-destructive"
                onClick={() => setConfirmClearOpen(true)}
              >
                <Trash2 size={15} /> Clear local data
              </button>
            </section>

            <Link href="/eligibility-checker" className="m3-btn m3-btn-tonal" style={{ width: '100%' }}>
              Start eligibility check <ArrowRight size={15} />
            </Link>
          </aside>
        </div>

        {confirmClearOpen && (
          <>
            <button
              type="button"
              className="m3-scrim"
              aria-label="Close dialog"
              onClick={() => setConfirmClearOpen(false)}
            />
            <div className="m3-dialog" role="alertdialog" aria-modal="true" aria-labelledby="clear-dialog-title">
              <h2 id="clear-dialog-title">Clear all local data?</h2>
              <p>
                This will remove your saved student profile, tracked scholarship applications, and personal reminders
                from this browser. This action cannot be undone.
              </p>
              <div className="m3-dialog-actions">
                <button
                  type="button"
                  className="m3-btn m3-btn-text"
                  onClick={() => setConfirmClearOpen(false)}
                >
                  Cancel
                </button>
                <button type="button" className="m3-btn m3-btn-destructive" onClick={confirmClear}>
                  Clear data
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </PageTransition>
  );
}