'use client';

import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Bus,
  Cloud,
  Code2,
  FileCheck2,
  GraduationCap,
  Landmark,
  Palette,
  Search,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import { serviceCategories, studentServices } from '@/lib/services';
import { SectionHeading } from '@/components/section-heading';
import { PageTransition } from '@/components/ui/page-transition';

function iconFor(category: string) {
  if (category === 'Transport') return Bus;
  if (category === 'Academic records') return FileCheck2;
  if (category === 'Education finance') return Wallet;
  if (category === 'Developer tools') return Code2;
  if (category === 'Design tools') return Palette;
  if (category === 'Cloud & learning') return Cloud;
  return GraduationCap;
}

export default function StudentServicesPage() {
  const [category, setCategory] = useState<(typeof serviceCategories)[number]>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () =>
      studentServices.filter(
        (service) =>
          (category === 'All' || service.category === category) &&
          [service.name, service.summary, service.benefit, ...service.tags]
            .join(' ')
            .toLowerCase()
            .includes(query.trim().toLowerCase())
      ),
    [category, query]
  );

  return (
    <PageTransition>
      <div className="cp-page">
        <SectionHeading
          eyebrow="Student Services"
          title="Practical student services & verified tools."
          description="Explore transport concessions, digital academic records, education finance portals and verified student software programmes—each with clear eligibility and verification guidance."
          tone="primary"
          icon={BriefcaseBusiness}
        />

        <section className="sch-toolbar" aria-label="Search and filter student services">
          <div className="sch-toolbar-top">
            <label className="m3-search-field">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search bus pass, DigiLocker, GitHub, Azure, Figma…"
                aria-label="Search student services"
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
              {filtered.length} {filtered.length === 1 ? 'resource' : 'resources'}
            </span>
          </div>

          <div className="m3-chip-group" role="group" aria-label="Filter services by category">
            {serviceCategories.map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => setCategory(item)}
                className={`m3-chip ${category === item ? 'selected' : ''}`}
                aria-pressed={category === item}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {filtered.length > 0 ? (
          <section className="srv-grid" aria-live="polite">
            {filtered.map((service) => {
              const Icon = iconFor(service.category);
              return (
                <article className="srv-card" key={service.id}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                    <span className="ov-stat-icon" style={{ width: 40, height: 40 }}>
                      <Icon size={19} />
                    </span>
                    <span className="m3-badge m3-badge-neutral">{service.category}</span>
                  </div>

                  <div>
                    <h3 style={{ font: 'var(--sys-type-title-lg)' }}>{service.name}</h3>
                    <p style={{ font: 'var(--sys-type-body-sm)', marginTop: 6 }}>{service.summary}</p>
                  </div>

                  <div className="srv-benefit-box">
                    <b>Student benefit</b>
                    <span>{service.benefit}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, font: 'var(--sys-type-body-sm)', color: 'var(--sys-color-on-surface-variant)' }}>
                    <ShieldCheck size={15} color="var(--sys-color-primary)" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{service.verification}</span>
                  </div>

                  {service.note && (
                    <div className="m3-notice m3-notice-warning" style={{ padding: '10px 14px' }}>
                      <div className="m3-notice-body">
                        <p>{service.note}</p>
                      </div>
                    </div>
                  )}

                  <div style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--sys-color-outline-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {service.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="m3-badge m3-badge-primary">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <a
                      className="m3-btn m3-btn-tonal m3-btn-sm"
                      href={service.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {service.urlLabel} <ArrowUpRight size={15} />
                    </a>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <div className="m3-empty">
            <span className="m3-empty-icon">
              <Search size={22} />
            </span>
            <h3>No matching services found</h3>
            <p>Try another keyword or clear your selected category filter.</p>
            <button
              type="button"
              className="m3-btn m3-btn-tonal"
              onClick={() => {
                setCategory('All');
                setQuery('');
              }}
            >
              Clear filters
            </button>
          </div>
        )}

        <div className="m3-notice">
          <span className="m3-notice-icon">
            <Landmark size={17} />
          </span>
          <div className="m3-notice-body">
            <b>External services</b>
            <p>
              CampusPulse is a discovery directory. Each external provider controls eligibility, student email
              verification, fees, privacy policies and final access decisions.
            </p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
