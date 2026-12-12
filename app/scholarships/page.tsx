'use client';

import Link from 'next/link';
import {useMemo,useState} from 'react';
import {ArrowRight,ArrowUpRight,Search,ShieldCheck,GraduationCap,Sparkles,BookOpenCheck,Landmark} from 'lucide-react';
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
        <span className="directory-hero-kicker"><GraduationCap size={15}/> THE SCHOLARSHIP LIBRARY</span>
        <h1>Find support that <em>fits your journey.</em></h1>
        <p>Explore curated schemes, understand the rules and follow the official source before you apply. Start with your situation, not a maze of forms.</p>
        <div className="directory-hero-actions">
          <Link href="/eligibility-checker" className="directory-hero-primary">Check my eligibility <ArrowRight size={16}/></Link>
          <a href="https://scholarships.gov.in/All-Scholarships" target="_blank" rel="noreferrer" className="directory-hero-secondary">Official NSP catalogue <ArrowUpRight size={15}/></a>
        </div>
        <div className="directory-hero-proof"><span><ShieldCheck size={14}/> Clear conditions</span><span><BookOpenCheck size={14}/> Official links</span><span><Sparkles size={14}/> Easy comparison</span></div>
      </div>
      <div className="directory-hero-art" aria-hidden="true">
        <div className="directory-art-orbit orbit-a"/><div className="directory-art-orbit orbit-b"/>
        <div className="directory-art-medallion"><Landmark size={48}/></div>
        <div className="directory-art-card art-card-top"><span>MERIT + NEED BASED</span><b>Find your match.</b><small>One clear comparison at a time.</small></div>
        <div className="directory-art-card art-card-bottom"><span className="directory-art-check"><ShieldCheck size={17}/></span><div><b>Rules made clearer</b><small>Compare before you apply</small></div></div>
        <span className="directory-art-spark">✳</span>
      </div>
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
