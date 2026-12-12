'use client';

import Link from 'next/link';
import {useMemo,useState} from 'react';
import {ArrowRight,ArrowUpRight,Search,ShieldCheck,GraduationCap,BookOpenCheck,Landmark,FileCheck2,Scale} from 'lucide-react';
import {scholarshipSchemes} from '@/lib/scholarships';
import {ScholarshipCard} from '@/components/scholarship-card';

const filters=['All schemes','Merit-based','Welfare-based','Technical'];

export default function ScholarshipsPage(){
  const [filter,setFilter]=useState('All schemes');
  const [query,setQuery]=useState('');
  const filtered=useMemo(()=>scholarshipSchemes.filter(s=>{
    const matchesFilter=filter==='All schemes'
      ||(filter==='Technical'?s.category.toLowerCase().includes('technical'):s.category.toLowerCase().includes(filter.toLowerCase().replace('-based','')));
    const text=(s.name+' '+s.shortName+' '+s.provider+' '+s.summary).toLowerCase();
    return matchesFilter&&text.includes(query.toLowerCase().trim());
  }),[filter,query]);

  return <div className="scholarship-directory-page">
    <section className="directory-hero">
      <div className="directory-hero-copy">
        <span className="directory-hero-kicker"><GraduationCap size={16}/> THE SCHOLARSHIP LIBRARY</span>
        <h1>Find support that <em>fits your journey.</em></h1>
        <p>Explore curated schemes, understand the rules and follow the official source before you apply. Start with your situation, not a maze of forms.</p>
        <div className="directory-hero-actions">
          <Link href="/eligibility-checker" className="directory-hero-primary">Check my eligibility <ArrowRight size={16}/></Link>
          <a href="https://scholarships.gov.in/All-Scholarships" target="_blank" rel="noreferrer" className="directory-hero-secondary">Official NSP catalogue <ArrowUpRight size={15}/></a>
        </div>
        <div className="directory-hero-proof"><span><ShieldCheck size={14}/> Clear conditions</span><span><BookOpenCheck size={14}/> Official links</span><span><Scale size={14}/> Compare schemes</span></div>
      </div>
      <aside className="directory-hero-aside">
        <div className="directory-aside-total"><strong>{String(scholarshipSchemes.length).padStart(2,'0')}</strong><span>SCHEME RECORDS<br/>IN THIS COLLECTION</span></div>
        <div className="directory-aside-row"><span><FileCheck2 size={17}/></span><div><b>Conditions made clearer</b><small>Understand the rules before you begin.</small></div></div>
        <div className="directory-aside-row"><span><ShieldCheck size={17}/></span><div><b>Official sources linked</b><small>Continue to the provider for the final application.</small></div></div>
        <div className="directory-aside-row"><span><Landmark size={17}/></span><div><b>Student-focused reference</b><small>Curated information, not a government portal.</small></div></div>
      </aside>
    </section>

    <section className="directory-toolbar" aria-label="Scholarship search and filters">
      <label className="directory-search"><Search size={17}/>
        <input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search scheme, provider or keyword…" aria-label="Search scholarships"/>
        {query&&<button type="button" onClick={()=>setQuery('')} aria-label="Clear search">×</button>}
      </label>
      <div className="directory-filter-list">
        {filters.map(item=><button type="button" key={item} onClick={()=>setFilter(item)} className={filter===item?'selected':''} aria-pressed={filter===item}>{item}</button>)}
      </div>
      <div className="directory-result-count"><b>{filtered.length.toString().padStart(2,'0')}</b><span>SCHEMES</span></div>
    </section>

    <div className="directory-listing-heading"><div><span className="section-overline">THE REFERENCE COLLECTION</span><h2>Browse the possibilities.</h2></div><span>{filtered.length} matching schemes</span></div>
    <section className="directory-card-grid" aria-live="polite">
      {filtered.map((scheme,index)=><ScholarshipCard key={scheme.id} scheme={scheme} index={index}/>)}
      {filtered.length===0&&<div className="directory-empty"><Search size={22}/><h3>No matching scheme found.</h3><p>Try another keyword or choose “All schemes”.</p><button type="button" className="button button-secondary" onClick={()=>{setQuery('');setFilter('All schemes')}}>Clear filters</button></div>}
    </section>
    <div className="directory-source-note"><ShieldCheck size={16}/><p><b>Before you apply:</b> CampusPulse is a curated reference, not the government application portal. Scheme conditions, institutional lists, financial support and deadlines can change. Always verify the current specification on the linked official source.</p></div>
  </div>;
}
