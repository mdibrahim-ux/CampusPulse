import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, ExternalLink, FileCheck2, Info, ShieldCheck } from 'lucide-react';
import { documentOptions, scholarshipSchemes } from '@/lib/scholarships';
import { scholarshipBranding } from '@/lib/scholarship-branding';
import { ScholarshipOfficeFinder } from '@/components/scholarship-office-finder';
import { SaveSchemeButton } from '@/components/save-scheme-button';
import { PageTransition } from '@/components/ui/page-transition';

export function generateStaticParams() {
  return scholarshipSchemes.map((s) => ({ id: s.id }));
}

export default async function ScholarshipDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = scholarshipSchemes.find((x) => x.id === id);
  if (!s) notFound();
  const brand = scholarshipBranding[s.id];

  return (
    <PageTransition>
      <div className="cp-page">
        <div>
          <Link href="/scholarships" className="m3-btn m3-btn-text m3-btn-sm" style={{ paddingLeft: 0 }}>
            <ArrowLeft size={15} /> Back to Scholarship Explorer
          </Link>
        </div>

        <section className="detail-hero">
          <div>
            <div className="detail-brand-row">
              {brand && (
                <img
                  src={brand.imageUrl}
                  alt={brand.imageAlt}
                  loading="eager"
                  decoding="async"
                  className="detail-brand-logo"
                />
              )}
              <div>
                <span className="m3-badge m3-badge-primary">{s.category}</span>
                <div style={{ font: 'var(--sys-type-label-md)', color: 'var(--sys-color-on-surface-muted)', marginTop: 4 }}>
                  {s.provider}
                </div>
              </div>
            </div>

            <h1>{s.name}</h1>
            <p className="detail-hero-summary">{s.summary}</p>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
              <SaveSchemeButton schemeId={s.id} schemeTitle={s.shortName} variant="pill" />
              <a href={s.sourceUrl} target="_blank" rel="noreferrer" className="m3-btn m3-btn-primary">
                Official scheme portal <ExternalLink size={15} />
              </a>
            </div>

            {brand && (
              <a
                href={brand.imageUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  marginTop: 14,
                  font: 'var(--sys-type-label-sm)',
                  color: 'var(--sys-color-on-surface-muted)',
                }}
              >
                Visual identity: {brand.imageSource} <ExternalLink size={11} />
              </a>
            )}
          </div>

          <aside className="detail-support-box">
            <span>Indicative Support</span>
            <b>{s.amount}</b>
            <small>Refer to the current official scheme guideline for applicable components and limits.</small>
          </aside>
        </section>

        <div className="detail-grid">
          <div className="detail-main">
            <section className="m3-card">
              <span className="m3-eyebrow">01 · Eligibility Requirements</span>
              <h2 style={{ font: 'var(--sys-type-headline-md)', marginTop: 6 }}>What the published scheme rules say</h2>
              <ol className="detail-criteria-list">
                {s.criteria.map((criterion, index) => (
                  <li key={criterion}>
                    <span className="detail-step-num">{String(index + 1).padStart(2, '0')}</span>
                    <p style={{ color: 'var(--sys-color-on-surface)' }}>{criterion}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="m3-card">
              <span className="m3-eyebrow">02 · Required Documents</span>
              <h2 style={{ font: 'var(--sys-type-headline-md)', marginTop: 6 }}>Documents to prepare</h2>
              <div className="detail-doc-grid">
                {s.required.map((docId) => {
                  const doc = documentOptions.find((x) => x.id === docId);
                  if (!doc) return null;
                  return (
                    <div className="detail-doc-item" key={docId}>
                      <FileCheck2 size={17} color="var(--sys-color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>
                        <b>{doc.label}</b>
                        <small>{doc.detail}</small>
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="m3-notice" style={{ marginTop: 16 }}>
                <span className="m3-notice-icon">
                  <Info size={16} />
                </span>
                <div className="m3-notice-body">
                  <p>
                    Preparation checklist only. Exact certificate format, validity period, issuing authority and upload
                    specifications must be verified from the current official notification.
                  </p>
                </div>
              </div>
            </section>

            <section className="m3-card">
              <span className="m3-eyebrow">03 · Important Caveats</span>
              <h2 style={{ font: 'var(--sys-type-headline-md)', marginTop: 6 }}>Read before relying on a match</h2>
              <ul style={{ margin: '14px 0 0', paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {s.caveats.map((caveat) => (
                  <li key={caveat} style={{ font: 'var(--sys-type-body-md)', color: 'var(--sys-color-on-surface-variant)' }}>
                    {caveat}
                  </li>
                ))}
              </ul>
            </section>

            <ScholarshipOfficeFinder
              schemeId={s.id}
              schemeName={s.name}
              provider={s.provider}
              category={s.category}
            />
          </div>

          <aside className="detail-aside-sticky">
            <div className="m3-card">
              <span className="m3-eyebrow">Source &amp; Status</span>
              <h3 style={{ font: 'var(--sys-type-title-lg)', marginTop: 6, marginBottom: 8 }}>{s.shortName}</h3>

              <div className="detail-fact-row">
                <span>Rule source</span>
                <b>{s.ruleSource}</b>
              </div>
              <div className="detail-fact-row">
                <span>Snapshot checked</span>
                <b>{s.sourceDate}</b>
              </div>
              <div className="detail-fact-row">
                <span>Application timeline</span>
                <b>{s.deadlineNote}</b>
              </div>
              <div className="detail-fact-row">
                <span>Support amount</span>
                <b>{s.amount}</b>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
                <a href={s.sourceUrl} target="_blank" rel="noreferrer" className="m3-btn m3-btn-primary">
                  Open official scheme source <ExternalLink size={15} />
                </a>
                <Link href="/eligibility-checker" className="m3-btn m3-btn-tonal">
                  Check my eligibility <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>

            <div className="m3-notice">
              <span className="m3-notice-icon">
                <ShieldCheck size={17} />
              </span>
              <div className="m3-notice-body">
                <b>Official authority decides</b>
                <p>CampusPulse is independent. Only the awarding authority can confirm eligibility and grant aid.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </PageTransition>
  );
}
