'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkPlus,
  CalendarClock,
  ChevronDown,
  ExternalLink,
  FileCheck2,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { opportunities } from '@/lib/data';
import { getTracker, saveTracker } from '@/lib/storage';
import { SectionHeading } from '@/components/section-heading';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/components/ui/toast';
import type { OpportunityStatus, TrackerItem } from '@/lib/types';

const statuses: OpportunityStatus[] = [
  'Interested',
  'Preparing',
  'Applied',
  'Under verification',
  'Defected',
  'Rejected',
  'Approved',
  'Awarded',
  'Withdrawn',
];

const stageLabels = ['Started', 'Preparing', 'Applied', 'Verification', 'Decision'];

function stageIndex(status: OpportunityStatus) {
  switch (status) {
    case 'Interested': return 0;
    case 'Preparing': return 1;
    case 'Applied': return 2;
    case 'Under verification':
    case 'Defected': return 3;
    case 'Approved':
    case 'Awarded':
    case 'Rejected':
    case 'Withdrawn': return 4;
    default: return 0;
  }
}

function badgeForStatus(status: OpportunityStatus) {
  if (status === 'Approved' || status === 'Awarded') return 'm3-badge-success';
  if (status === 'Defected') return 'm3-badge-warning';
  if (status === 'Rejected') return 'm3-badge-error';
  if (status === 'Applied' || status === 'Under verification') return 'm3-badge-info';
  return 'm3-badge-primary';
}

export default function TrackerPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<TrackerItem[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Defected' | 'Completed'>('All');
  const [query, setQuery] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setItems(getTracker());
    sync();
    setReady(true);
    window.addEventListener('storage', sync);
    window.addEventListener('campuspulse-tracker', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('campuspulse-tracker', sync);
    };
  }, []);

  const update = (id: string, patch: Partial<TrackerItem>) => {
    const next = items.map((x) =>
      x.opportunityId === id ? { ...x, ...patch, updatedAt: new Date().toISOString() } : x
    );
    setItems(next);
    saveTracker(next);
    window.dispatchEvent(new Event('campuspulse-tracker'));
  };

  const remove = (id: string, title: string) => {
    const next = items.filter((x) => x.opportunityId !== id);
    setItems(next);
    saveTracker(next);
    window.dispatchEvent(new Event('campuspulse-tracker'));
    showToast(`Removed ${title} from My Applications`);
  };

  const activeCount = items.filter((x) => !['Rejected', 'Approved', 'Awarded', 'Withdrawn'].includes(x.status)).length;
  const defectedCount = items.filter((x) => x.status === 'Defected').length;
  const awardedCount = items.filter((x) => x.status === 'Awarded' || x.status === 'Approved').length;

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const opp = opportunities.find((o) => o.id === item.opportunityId);
      if (!opp) return false;
      const matchesFilter =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && !['Rejected', 'Approved', 'Awarded', 'Withdrawn'].includes(item.status)) ||
        (statusFilter === 'Defected' && item.status === 'Defected') ||
        (statusFilter === 'Completed' && ['Rejected', 'Approved', 'Awarded', 'Withdrawn'].includes(item.status));
      const matchesQuery =
        !query.trim() ||
        [opp.title, opp.organization, item.status, item.nextAction, item.notes]
          .join(' ')
          .toLowerCase()
          .includes(query.trim().toLowerCase());
      return matchesFilter && matchesQuery;
    });
  }, [items, statusFilter, query]);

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
          eyebrow="My Applications"
          title="Track every scholarship application."
          description="Monitor your progress from preparation to verification, record portal remarks, and keep your next action in sight. All updates stay private to this browser."
          tone="secondary"
          icon={Bookmark}
          action={
            <Link href="/scholarships" className="m3-btn m3-btn-primary">
              Browse scholarships <ArrowUpRight size={16} />
            </Link>
          }
        />

        <section className="tr-summary" aria-label="Application status summary">
          <div className="ov-stat-card">
            <div className="ov-stat-value">{items.length}</div>
            <div className="ov-stat-label">Total Tracked</div>
            <div className="ov-stat-sub">Saved in your workspace</div>
          </div>
          <div className="ov-stat-card">
            <div className="ov-stat-value">{activeCount}</div>
            <div className="ov-stat-label">In Progress</div>
            <div className="ov-stat-sub">Preparing or under review</div>
          </div>
          <div className="ov-stat-card">
            <div className="ov-stat-value">{defectedCount}</div>
            <div className="ov-stat-label">Needs Attention</div>
            <div className="ov-stat-sub">Marked Defected</div>
          </div>
          <div className="ov-stat-card">
            <div className="ov-stat-value">{awardedCount}</div>
            <div className="ov-stat-label">Approved / Awarded</div>
            <div className="ov-stat-sub">Completed positive decisions</div>
          </div>
        </section>

        {items.length > 0 && (
          <section className="sch-toolbar">
            <div className="sch-toolbar-top">
              <label className="m3-search-field">
                <Search size={17} aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search tracked applications or notes"
                  aria-label="Search tracked applications"
                />
                {query && (
                  <button type="button" className="m3-search-clear" onClick={() => setQuery('')} aria-label="Clear search">
                    <X size={14} />
                  </button>
                )}
              </label>
              <div className="m3-chip-group" role="group" aria-label="Filter applications by status">
                {(['All', 'Active', 'Defected', 'Completed'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`m3-chip ${statusFilter === tab ? 'selected' : ''}`}
                    aria-pressed={statusFilter === tab}
                    onClick={() => setStatusFilter(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {items.length === 0 ? (
          <div className="m3-empty">
            <span className="m3-empty-icon">
              <BookmarkPlus size={24} />
            </span>
            <h3>Your application tracker is ready</h3>
            <p>
              Save a scholarship from the Scholarship Explorer to track its stage, next required action, personal
              reminder date and portal notes here.
            </p>
            <Link href="/scholarships" className="m3-btn m3-btn-primary">
              Explore scholarships <ArrowUpRight size={16} />
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="m3-empty">
            <span className="m3-empty-icon">
              <Search size={22} />
            </span>
            <h3>No applications match this filter</h3>
            <p>Try switching the status filter or clearing your search query.</p>
            <button
              type="button"
              className="m3-btn m3-btn-tonal"
              onClick={() => {
                setStatusFilter('All');
                setQuery('');
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {filtered.map((s) => {
              const opp = opportunities.find((x) => x.id === s.opportunityId);
              if (!opp) return null;
              const isOpen = expanded === s.opportunityId;
              const currentIdx = stageIndex(s.status);

              return (
                <article className="tr-card" key={s.opportunityId}>
                  <button
                    type="button"
                    className="tr-card-trigger"
                    onClick={() => setExpanded(isOpen ? null : s.opportunityId)}
                    aria-expanded={isOpen}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <b style={{ font: 'var(--sys-type-title-md)' }}>{opp.title}</b>
                        <span className={`m3-badge ${badgeForStatus(s.status)}`}>{s.status}</span>
                      </div>
                      <div style={{ font: 'var(--sys-type-body-sm)', color: 'var(--sys-color-on-surface-muted)', marginTop: 4 }}>
                        {opp.organization} · Next: {s.nextAction || 'Review requirements'}
                      </div>
                    </div>
                    <ChevronDown
                      size={18}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 180ms ease',
                      }}
                    />
                  </button>

                  <div className="tr-timeline" aria-label="Application progress stages">
                    {stageLabels.map((label, idx) => {
                      const done = idx <= currentIdx;
                      const stateClass =
                        idx === currentIdx && s.status === 'Defected'
                          ? 'warning'
                          : idx === currentIdx && s.status === 'Rejected'
                            ? 'error'
                            : done
                              ? 'done'
                              : '';
                      return (
                        <div className={`tr-stage ${stateClass}`} key={label}>
                          <div className="tr-stage-bar" />
                          <span>{label}</span>
                        </div>
                      );
                    })}
                  </div>

                  {isOpen && (
                    <div className="tr-card-details">
                      <div className="tr-edit-grid">
                        <label className="m3-field">
                          <span className="m3-field-label">Application status</span>
                          <select
                            className="m3-select"
                            value={s.status}
                            onChange={(e) => update(s.opportunityId, { status: e.target.value as OpportunityStatus })}
                          >
                            {statuses.map((st) => (
                              <option key={st}>{st}</option>
                            ))}
                          </select>
                        </label>

                        <label className="m3-field">
                          <span className="m3-field-label">Personal reminder date</span>
                          <input
                            className="m3-input"
                            type="date"
                            value={s.reminderDate}
                            onChange={(e) => update(s.opportunityId, { reminderDate: e.target.value })}
                          />
                        </label>

                        <label className="m3-field prof-field-full">
                          <span className="m3-field-label">Next required action</span>
                          <input
                            className="m3-input"
                            value={s.nextAction}
                            onChange={(e) => update(s.opportunityId, { nextAction: e.target.value })}
                            placeholder="e.g. Request updated bonafide certificate from college office"
                          />
                        </label>

                        <label className="m3-field prof-field-full">
                          <span className="m3-field-label">Notes &amp; portal remarks</span>
                          <textarea
                            className="m3-textarea"
                            rows={2}
                            value={s.notes}
                            onChange={(e) => update(s.opportunityId, { notes: e.target.value })}
                            placeholder="Record what the institute or portal displayed."
                          />
                        </label>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <Link href={`/scholarships/${opp.id}`} className="m3-btn m3-btn-tonal m3-btn-sm">
                            Scheme details <ArrowUpRight size={14} />
                          </Link>
                          <a href={opp.sourceUrl} target="_blank" rel="noreferrer" className="m3-btn m3-btn-outlined m3-btn-sm">
                            Official portal <ExternalLink size={14} />
                          </a>
                          {s.status === 'Defected' && (
                            <Link href="/rejection-analyzer" className="m3-btn m3-btn-tonal-neutral m3-btn-sm">
                              Decode defect remark
                            </Link>
                          )}
                        </div>
                        <button
                          type="button"
                          className="m3-btn m3-btn-destructive m3-btn-sm"
                          onClick={() => remove(opp.id, opp.title)}
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
          <div className="m3-notice">
            <span className="m3-notice-icon"><FileCheck2 size={17} /></span>
            <div className="m3-notice-body">
              <b>Keep documents verified separately</b>
              <p>Always confirm scheme-specific certificate formats on the official issuing portal.</p>
            </div>
          </div>
          <div className="m3-notice">
            <span className="m3-notice-icon"><CalendarClock size={17} /></span>
            <div className="m3-notice-body">
              <b>Personal dates vs official deadlines</b>
              <p>Dates you enter here are personal reminders, not live synced government closing dates.</p>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}