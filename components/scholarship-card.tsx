'use client';

import Link from 'next/link';
import { ArrowUpRight, FileCheck2, ShieldCheck } from 'lucide-react';
import type { ScholarshipScheme } from '@/lib/scholarships';
import { SaveSchemeButton } from '@/components/save-scheme-button';

export function ScholarshipCard({
  scheme,
  onQuickView,
}: {
  scheme: ScholarshipScheme;
  index?: number;
  onQuickView?: (scheme: ScholarshipScheme) => void;
}) {
  const category = scheme.category.split('·')[0].trim();
  const deadline = scheme.studentDeadline
    ? new Date(scheme.studentDeadline + 'T00:00:00').toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <article className="sch-card">
      <div className="sch-card-head">
        <div className="sch-card-badges">
          <span className="m3-badge m3-badge-primary">{category}</span>
          <span className="m3-badge m3-badge-neutral">
            <ShieldCheck size={12} aria-hidden="true" /> Official source linked
          </span>
        </div>
        <SaveSchemeButton schemeId={scheme.id} schemeTitle={scheme.shortName} variant="icon" />
      </div>

      <div>
        <p className="sch-card-provider">{scheme.provider}</p>
        <h3 style={{ marginTop: 4 }}>{scheme.name}</h3>
        <p className="sch-card-summary" style={{ marginTop: 8 }}>
          {scheme.summary}
        </p>
      </div>

      <div className="sch-card-facts">
        <div>
          <span>Indicative support</span>
          <b>{scheme.amount}</b>
        </div>
        <div>
          <span>Reference deadline</span>
          <b>{deadline || 'Confirm on NSP portal'}</b>
        </div>
      </div>

      <div className="sch-card-foot">
        <span className="sch-card-docs-count">
          <FileCheck2 size={15} aria-hidden="true" />
          {scheme.required.length} document types
        </span>
        <div className="sch-card-actions">
          {onQuickView && (
            <button
              type="button"
              className="m3-btn m3-btn-tonal-neutral m3-btn-sm"
              onClick={() => onQuickView(scheme)}
            >
              Quick view
            </button>
          )}
          <Link href={`/scholarships/${scheme.id}`} className="m3-btn m3-btn-primary m3-btn-sm">
            View details <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
