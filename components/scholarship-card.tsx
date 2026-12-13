'use client';

import Link from 'next/link';
import { ArrowUpRight, FileCheck2, GraduationCap, ShieldCheck } from 'lucide-react';
import type { ScholarshipScheme } from '@/lib/scholarships';

export function ScholarshipCard({ scheme, onQuickView }: { scheme: ScholarshipScheme; index?: number; onQuickView?: (scheme: ScholarshipScheme) => void }) {
  const category = scheme.category.split('·')[0].trim();
  const deadline = scheme.studentDeadline
    ? new Date(scheme.studentDeadline + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;

  return (
    <article className="scholarship-card">
      <div className="scholarship-card-top">
        <span className="scholarship-card-symbol"><GraduationCap size={21}/></span>
        <div className="scholarship-card-top-meta">
          <span className="scholarship-category">{category}</span>
          <span className="scholarship-source-label"><ShieldCheck size={12}/> Source linked</span>
        </div>
      </div>
      <p className="scholarship-provider">{scheme.provider}</p>
      <h3>{scheme.name}</h3>
      <p className="scholarship-description">{scheme.summary}</p>
      <div className="scholarship-facts">
        <div><span>Indicative support</span><b>{scheme.amount}</b></div>
        <div><span>Student deadline</span><b>{deadline || 'Check current portal'}</b></div>
      </div>
      <div className="scholarship-card-bottom">
        <span><FileCheck2 size={13}/> {scheme.required.length} document types</span>
        <div className="scholarship-card-actions">
          {onQuickView && <button type="button" className="scholarship-quick-view" onClick={() => onQuickView(scheme)}>Quick view</button>}
          <Link href={'/scholarships/' + scheme.id}>Full details <ArrowUpRight size={15}/></Link>
        </div>
      </div>
    </article>
  );
}
