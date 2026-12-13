'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, FileSearch, GraduationCap, Search, ShieldCheck, BriefcaseBusiness, CalendarDays, X } from 'lucide-react';
import { scholarshipSchemes } from '@/lib/scholarships';

const tools = [
  { href: '/eligibility-checker', label: 'Check eligibility', detail: 'See which scheme rules may fit', icon: ShieldCheck },
  { href: '/document-review', label: 'Review a document', detail: 'Understand a document before applying', icon: FileSearch },
  { href: '/services', label: 'Student services', detail: 'Transport, learning and useful tools', icon: BriefcaseBusiness },
  { href: '/planner', label: 'My reminders', detail: 'Keep track of your next steps', icon: CalendarDays }
];

export function QuickSearch() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    return scholarshipSchemes
      .filter((scheme) => [scheme.name, scheme.shortName, scheme.provider, scheme.category, scheme.summary].join(' ').toLowerCase().includes(term))
      .slice(0, 5);
  }, [query]);

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
        inputRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const visit = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  return (
    <div className="quick-search" ref={rootRef}>
      <Search size={17} aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && results[0]) visit('/scholarships/' + results[0].id);
        }}
        placeholder="Search scholarships or quick actions"
        aria-label="Search scholarships and student help"
        aria-expanded={open}
        aria-controls="quick-search-results"
      />
      {query && <button type="button" className="quick-search-clear" onClick={() => setQuery('')} aria-label="Clear search"><X size={14}/></button>}
      <kbd>Ctrl K</kbd>

      {open && (
        <div className="quick-search-popover" id="quick-search-results">
          {query.trim() ? (
            <>
              <span className="quick-search-label">SCHOLARSHIP RESULTS</span>
              {results.length ? results.map((scheme) => (
                <button type="button" className="quick-search-result" key={scheme.id} onClick={() => visit('/scholarships/' + scheme.id)}>
                  <span className="quick-search-result-icon"><GraduationCap size={17}/></span>
                  <span><b>{scheme.shortName}</b><small>{scheme.provider}</small></span>
                  <ArrowUpRight size={15}/>
                </button>
              )) : <div className="quick-search-empty">No matching scholarship found. Try another name or browse the full directory.</div>}
              <button type="button" className="quick-search-all" onClick={() => visit('/scholarships')}>Open scholarship directory <ArrowUpRight size={14}/></button>
            </>
          ) : (
            <>
              <span className="quick-search-label">GO STRAIGHT TO A TASK</span>
              {tools.map((tool) => {
                const Icon = tool.icon;
                return <button type="button" className="quick-search-result" key={tool.href} onClick={() => visit(tool.href)}>
                  <span className="quick-search-result-icon"><Icon size={17}/></span>
                  <span><b>{tool.label}</b><small>{tool.detail}</small></span>
                  <ArrowUpRight size={15}/>
                </button>;
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
}
