'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, FileCheck2, Search, ShieldCheck, X } from 'lucide-react';
import { scholarshipSchemes, documentOptions, type ScholarshipScheme } from '@/lib/scholarships';
import { ScholarshipCard } from '@/components/scholarship-card';
import { SectionHeading } from '@/components/section-heading';

const filters = ['All schemes', 'Merit-based', 'Welfare-based', 'Technical'];

export default function ScholarshipsPage() {
  const [filter, setFilter] = useState('All schemes');
  const [query, setQuery] = useState('');
  const [selectedScheme, setSelectedScheme] = useState<ScholarshipScheme | null>(null);

  const filtered = useMemo(() => scholarshipSchemes.filter((scheme) => {
    const category = scheme.category.toLowerCase();
    const matchesFilter = filter === 'All schemes'
      || (filter === 'Technical' ? category.includes('technical') : category.includes(filter.toLowerCase().replace('-based', '')));
    const searchText = [scheme.name, scheme.shortName, scheme.provider, scheme.summary].join(' ').toLowerCase();
    return matchesFilter && searchText.includes(query.trim().toLowerCase());
  }), [filter, query]);

  useEffect(() => {
    if (!selectedScheme) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedScheme(null);
    };
    window.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', close);
    };
  }, [selectedScheme]);

  return (
    <div className="scholarship-directory-page">
      <SectionHeading
        eyebrow="SCHOLARSHIPS"
        title="Find scholarships."
        description="Search the current collection or check your eligibility to narrow it down."
        action={<Link href="/eligibility-checker" className="button button-primary">Check eligibility <ArrowUpRight size={15}/></Link>}
        variant="route"
        tone="blue"
      />
      <section className="directory-toolbar">
        <label className="directory-search">
          <Search size={17}/>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by scheme or provider" aria-label="Search scholarships"/>
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}
        </label>
        <div className="directory-filter-list" role="group" aria-label="Filter scholarships">
          {filters.map((item) => <button type="button" key={item} onClick={() => setFilter(item)} className={filter === item ? 'selected' : ''} aria-pressed={filter === item}>{item}</button>)}
        </div>
        <span className="directory-result-count">{filtered.length} schemes</span>
      </section>

      <div className="directory-listing-heading">
        <h2>Available schemes <span>{filtered.length}</span></h2>
        <Link href="https://scholarships.gov.in/All-Scholarships" target="_blank" rel="noreferrer">Official NSP catalogue <ArrowUpRight size={14}/></Link>
      </div>

      <section className="directory-card-grid" aria-live="polite">
        {filtered.map((scheme, index) => <ScholarshipCard key={scheme.id} scheme={scheme} index={index} onQuickView={setSelectedScheme}/>)}
        {filtered.length === 0 && (
          <div className="directory-empty">
            <Search size={23}/><h3>No matching scheme found.</h3>
            <p>Try a different search or clear the selected category.</p>
            <button type="button" className="button button-secondary" onClick={() => { setQuery(''); setFilter('All schemes'); }}>Clear filters</button>
          </div>
        )}
      </section>

      <div className="directory-source-note"><ShieldCheck size={15}/><p>CampusPulse is an independent guide. Scheme rules, dates, benefits and application decisions are controlled by the official provider. Confirm the current notification before applying.</p></div>

      {selectedScheme && (
        <div className="scheme-drawer-layer">
          <button type="button" className="scheme-drawer-scrim" onClick={() => setSelectedScheme(null)} aria-label="Close scholarship quick view"/>
          <aside className="scheme-quick-drawer" role="dialog" aria-modal="true" aria-labelledby="scheme-quick-title">
            <div className="scheme-drawer-head">
              <div><span className="page-eyebrow">SCHOLARSHIP QUICK VIEW</span><b>{selectedScheme.shortName}</b></div>
              <button type="button" onClick={() => setSelectedScheme(null)} aria-label="Close"><X size={18}/></button>
            </div>
            <div className="scheme-drawer-body">
              <span className="scholarship-category">{selectedScheme.category}</span>
              <h2 id="scheme-quick-title">{selectedScheme.name}</h2>
              <p className="scheme-drawer-provider">{selectedScheme.provider}</p>
              <p className="scheme-drawer-summary">{selectedScheme.summary}</p>
              <div className="scheme-drawer-amount"><span>INDICATIVE SUPPORT</span><b>{selectedScheme.amount}</b></div>
              <section className="scheme-drawer-section">
                <div className="scheme-drawer-section-head"><b>Who may qualify</b><span>{selectedScheme.criteria.length} conditions</span></div>
                <ol>{selectedScheme.criteria.map((item, index) => <li key={item}><span>{String(index + 1).padStart(2, '0')}</span>{item}</li>)}</ol>
              </section>
              <section className="scheme-drawer-section">
                <div className="scheme-drawer-section-head"><b>Documents to prepare</b><span>{selectedScheme.required.length} items</span></div>
                <div className="scheme-drawer-docs">{selectedScheme.required.map((id) => {
                  const item = documentOptions.find((option) => option.id === id);
                  return item ? <div key={id}><FileCheck2 size={15}/><span>{item.label}</span></div> : null;
                })}</div>
              </section>
              <div className="scheme-drawer-notice"><ShieldCheck size={15}/><p>Use this as a quick reference. The current scheme notification and official portal decide eligibility, documents and final approval.</p></div>
            </div>
            <div className="scheme-drawer-actions">
              <Link href={'/scholarships/' + selectedScheme.id} className="button button-primary">Open full details <ArrowUpRight size={15}/></Link>
              <a href={selectedScheme.sourceUrl} target="_blank" rel="noreferrer" className="button button-secondary">Official source <ExternalLink size={14}/></a>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
