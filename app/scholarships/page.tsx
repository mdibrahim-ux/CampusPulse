'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, FileCheck2, GraduationCap, Search, ShieldCheck, X } from 'lucide-react';
import { documentOptions, scholarshipSchemes, type ScholarshipScheme } from '@/lib/scholarships';
import { ScholarshipCard } from '@/components/scholarship-card';
import { SectionHeading } from '@/components/section-heading';
import { SaveSchemeButton } from '@/components/save-scheme-button';
import { PageTransition } from '@/components/ui/page-transition';

const filters = ['All schemes', 'Merit-based', 'Welfare-based', 'Technical', 'Deadline listed'];

export default function ScholarshipsPage() {
  const [filter, setFilter] = useState('All schemes');
  const [query, setQuery] = useState('');
  const [selectedScheme, setSelectedScheme] = useState<ScholarshipScheme | null>(null);

  const filtered = useMemo(
    () =>
      scholarshipSchemes.filter((scheme) => {
        const category = scheme.category.toLowerCase();
        const matchesFilter =
          filter === 'All schemes' ||
          (filter === 'Technical'
            ? category.includes('technical')
            : filter === 'Deadline listed'
              ? Boolean(scheme.studentDeadline)
              : category.includes(filter.toLowerCase().replace('-based', '')));
        const searchText = [scheme.name, scheme.shortName, scheme.provider, scheme.category, scheme.summary]
          .join(' ')
          .toLowerCase();
        return matchesFilter && searchText.includes(query.trim().toLowerCase());
      }),
    [filter, query]
  );

  useEffect(() => {
    if (!selectedScheme) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedScheme(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedScheme]);

  return (
    <PageTransition>
      <div className="cp-page">
        <SectionHeading
          eyebrow="Scholarship Explorer"
          title="Discover financial support opportunities."
          description="Browse verified scholarship schemes, inspect published eligibility conditions, and shortlist opportunities that match your academic journey."
          icon={GraduationCap}
          tone="primary"
          action={
            <Link href="/eligibility-checker" className="m3-btn m3-btn-primary">
              Check eligibility <ArrowUpRight size={16} />
            </Link>
          }
        />

        <section className="sch-toolbar" aria-label="Search and filter scholarships">
          <div className="sch-toolbar-top">
            <label className="m3-search-field">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by scholarship name, provider, or category"
                aria-label="Search scholarships"
              />
              {query && (
                <button
                  type="button"
                  className="m3-search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </label>
            <span className="m3-badge m3-badge-neutral">
              {filtered.length} {filtered.length === 1 ? 'scheme' : 'schemes'}
            </span>
          </div>

          <div className="m3-chip-group" role="group" aria-label="Filter by category">
            {filters.map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => setFilter(item)}
                className={`m3-chip ${filter === item ? 'selected' : ''}`}
                aria-pressed={filter === item}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <div className="m3-section-header">
          <div>
            <span className="m3-eyebrow">Reference Directory</span>
            <h2>Available schemes ({filtered.length})</h2>
          </div>
          <a
            href="https://scholarships.gov.in/All-Scholarships"
            target="_blank"
            rel="noreferrer"
            className="m3-btn m3-btn-text m3-btn-sm"
          >
            Official NSP catalogue <ExternalLink size={14} />
          </a>
        </div>

        {filtered.length > 0 ? (
          <section className="sch-grid" aria-live="polite">
            {filtered.map((scheme, index) => (
              <ScholarshipCard key={scheme.id} scheme={scheme} index={index} onQuickView={setSelectedScheme} />
            ))}
          </section>
        ) : (
          <div className="m3-empty">
            <span className="m3-empty-icon">
              <Search size={22} />
            </span>
            <h3>No matching scholarships found</h3>
            <p>Try a broader keyword or clear your selected category filter.</p>
            <button
              type="button"
              className="m3-btn m3-btn-tonal"
              onClick={() => {
                setQuery('');
                setFilter('All schemes');
              }}
            >
              Clear filters
            </button>
          </div>
        )}

        <div className="m3-notice">
          <span className="m3-notice-icon">
            <ShieldCheck size={18} />
          </span>
          <div className="m3-notice-body">
            <b>Independent reference catalogue</b>
            <p>
              Scheme rules, closing dates, benefits and final award decisions are controlled by the official provider.
              Confirm the current year&apos;s notification on NSP before applying.
            </p>
          </div>
        </div>

        {selectedScheme && (
          <>
            <button
              type="button"
              className="m3-scrim"
              onClick={() => setSelectedScheme(null)}
              aria-label="Close scholarship quick view"
            />
            <aside
              className="sch-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="scheme-quick-title"
            >
              <div className="sch-drawer-head">
                <div>
                  <span className="m3-eyebrow">Quick View</span>
                  <div style={{ font: 'var(--sys-type-title-md)', marginTop: 2 }}>{selectedScheme.shortName}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <SaveSchemeButton schemeId={selectedScheme.id} schemeTitle={selectedScheme.shortName} variant="icon" />
                  <button
                    type="button"
                    className="m3-btn m3-btn-icon"
                    onClick={() => setSelectedScheme(null)}
                    aria-label="Close quick view"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="sch-drawer-body">
                <div>
                  <span className="m3-badge m3-badge-primary">{selectedScheme.category}</span>
                  <h2 id="scheme-quick-title" style={{ font: 'var(--sys-type-headline-sm)', marginTop: 10 }}>
                    {selectedScheme.name}
                  </h2>
                  <p style={{ font: 'var(--sys-type-label-md)', color: 'var(--sys-color-primary)', marginTop: 6 }}>
                    {selectedScheme.provider}
                  </p>
                  <p style={{ font: 'var(--sys-type-body-sm)', marginTop: 10 }}>{selectedScheme.summary}</p>
                </div>

                <div className="detail-support-box" style={{ padding: 16 }}>
                  <span>Indicative support</span>
                  <b style={{ font: 'var(--sys-type-title-md)' }}>{selectedScheme.amount}</b>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <b style={{ font: 'var(--sys-type-title-sm)' }}>Published conditions</b>
                    <span className="m3-badge m3-badge-neutral">{selectedScheme.criteria.length} items</span>
                  </div>
                  <ol className="detail-criteria-list">
                    {selectedScheme.criteria.map((item, idx) => (
                      <li key={item}>
                        <span className="detail-step-num">{String(idx + 1).padStart(2, '0')}</span>
                        <span style={{ font: 'var(--sys-type-body-sm)' }}>{item}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <b style={{ font: 'var(--sys-type-title-sm)' }}>Documents to prepare</b>
                    <span className="m3-badge m3-badge-neutral">{selectedScheme.required.length} items</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {selectedScheme.required.map((id) => {
                      const doc = documentOptions.find((option) => option.id === id);
                      if (!doc) return null;
                      return (
                        <div className="detail-doc-item" key={id}>
                          <FileCheck2 size={16} color="var(--sys-color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                          <span>
                            <b>{doc.label}</b>
                            <small>{doc.detail}</small>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="m3-notice">
                  <span className="m3-notice-icon">
                    <ShieldCheck size={16} />
                  </span>
                  <div className="m3-notice-body">
                    <p>
                      Use this summary as a quick reference. The official scheme notification decides eligibility,
                      required formats and final approval.
                    </p>
                  </div>
                </div>
              </div>

              <div className="sch-drawer-foot">
                <Link href={`/scholarships/${selectedScheme.id}`} className="m3-btn m3-btn-primary" style={{ flex: 1 }}>
                  Open full details <ArrowUpRight size={16} />
                </Link>
                <a href={selectedScheme.sourceUrl} target="_blank" rel="noreferrer" className="m3-btn m3-btn-outlined">
                  Official portal <ExternalLink size={15} />
                </a>
              </div>
            </aside>
          </>
        )}
      </div>
    </PageTransition>
  );
}
