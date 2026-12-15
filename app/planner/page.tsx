'use client';

import { useEffect, useState } from 'react';
import { CalendarClock, Check, Info, Plus, Trash2 } from 'lucide-react';
import { getReminders, saveReminders } from '@/lib/storage';
import { SectionHeading } from '@/components/section-heading';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/components/ui/toast';
import type { Reminder } from '@/lib/types';

export default function PlannerPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Reminder[]>([]);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(getReminders());
    setReady(true);
  }, []);

  const persist = (next: Reminder[]) => {
    setItems(next);
    saveReminders(next);
    window.dispatchEvent(new Event('campuspulse-reminders'));
  };

  const add = () => {
    if (!title.trim() || !date) return;
    const id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : String(Date.now());
    persist([...items, { id, title: title.trim(), date, kind: 'Personal reminder', done: false }]);
    setTitle('');
    setDate('');
    showToast('Personal reminder added', 'success');
  };

  const sorted = [...items].sort((a, b) => a.date.localeCompare(b.date));
  const pending = sorted.filter((x) => !x.done);
  const completed = sorted.filter((x) => x.done);

  if (!ready) {
    return (
      <div className="cp-page">
        <div className="cp-skeleton" style={{ height: 130 }} />
        <div className="cp-skeleton" style={{ height: 220 }} />
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="cp-page">
        <SectionHeading
          eyebrow="Planner & Reminders"
          title="Keep your next steps on schedule."
          description="Save personal follow-ups for document collection, college verification and portal checks. Confirm official closing dates directly on the provider portal."
          tone="tertiary"
          icon={CalendarClock}
        />

        <div className="two-col-layout">
          <section className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <span className="m3-eyebrow">New Reminder</span>
              <h2 style={{ font: 'var(--sys-type-headline-md)', marginTop: 4 }}>Add a personal follow-up</h2>
            </div>

            <label className="m3-field">
              <span className="m3-field-label">What needs doing?</span>
              <input
                className="m3-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Collect signed bonafide from department office"
              />
            </label>

            <label className="m3-field">
              <span className="m3-field-label">Reminder date</span>
              <input
                className="m3-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>

            <button
              type="button"
              className="m3-btn m3-btn-primary"
              onClick={add}
              disabled={!title.trim() || !date}
            >
              <Plus size={16} /> Add reminder
            </button>

            <p style={{ font: 'var(--sys-type-body-sm)', color: 'var(--sys-color-on-surface-muted)' }}>
              Reminders are stored locally in this browser and appear in your Overview and Notifications panel.
            </p>
          </section>

          <section className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="m3-section-header">
              <div>
                <span className="m3-eyebrow">Your Schedule</span>
                <h2>Reminders ({pending.length} active)</h2>
              </div>
              {completed.length > 0 && (
                <span className="m3-badge m3-badge-success">{completed.length} done</span>
              )}
            </div>

            {sorted.length === 0 ? (
              <div className="m3-empty">
                <span className="m3-empty-icon">
                  <CalendarClock size={22} />
                </span>
                <h3>No personal reminders yet</h3>
                <p>Add a follow-up on the left whenever you have a scholarship document or verification task.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {sorted.map((item) => (
                  <div className={`rem-row ${item.done ? 'done' : ''}`} key={item.id}>
                    <button
                      type="button"
                      className="rem-check-btn"
                      onClick={() =>
                        persist(items.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)))
                      }
                      aria-label={item.done ? 'Mark reminder as not done' : 'Mark reminder as done'}
                    >
                      {item.done ? <Check size={14} strokeWidth={2.6} /> : null}
                    </button>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <b style={{ display: 'block', font: 'var(--sys-type-title-sm)' }}>{item.title}</b>
                      <small style={{ color: 'var(--sys-color-on-surface-muted)' }}>
                        {new Date(item.date + 'T00:00:00').toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        · {item.kind}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="m3-btn m3-btn-icon"
                      onClick={() => {
                        persist(items.filter((x) => x.id !== item.id));
                        showToast('Reminder deleted');
                      }}
                      aria-label="Delete reminder"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="m3-notice">
          <span className="m3-notice-icon"><Info size={17} /></span>
          <div className="m3-notice-body">
            <b>Official deadlines are not automatically synced</b>
            <p>
              NSP and state portals publish student submission, institute verification, and defect-correction cut-offs
              separately. Always verify the live deadline on the official portal.
            </p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}