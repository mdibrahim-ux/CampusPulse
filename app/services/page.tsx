'use client';

import {useMemo,useState} from 'react';
import {
  ArrowUpRight,Bus,Cloud,Code2,FileCheck2,GraduationCap,
  Palette,Search,ShieldCheck,Wallet,ArrowRight,Compass,CheckCircle2,
  ChevronRight,RotateCcw
} from 'lucide-react';
import {serviceCategories,studentServices} from '@/lib/services';

const iconFor=(category:string)=>category==='Transport'?Bus:category==='Academic records'?FileCheck2:category==='Education finance'?Wallet:category==='Developer tools'?Code2:category==='Design tools'?Palette:category==='Cloud & learning'?Cloud:GraduationCap;

export default function StudentServicesPage(){
 const [category,setCategory]=useState<(typeof serviceCategories)[number]>('All');
 const [query,setQuery]=useState('');
 const filtered=useMemo(()=>studentServices.filter(s=>(category==='All'||s.category===category)&&[s.name,s.summary,...s.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase())),[category,query]);
 const featured=studentServices.filter(s=>s.featured);
 const heroCategories=serviceCategories.filter(item=>item!=='All'&&studentServices.some(service=>service.category===item)).slice(0,4);
 const categoryCount=(item:string)=>studentServices.filter(service=>service.category===item).length;
 const browseCategory=(item:(typeof serviceCategories)[number])=>{
  setCategory(item);
  document.getElementById('service-directory')?.scrollIntoView({behavior:'smooth',block:'start'});
 };

 return <div className="services-page">
  <section className="services-hero">
   <div className="services-hero-copy">
    <span className="services-hero-kicker"><Compass size={16}/> THE CAMPUS TOOLKIT</span>
    <h1>Useful things for<br/><em>student life.</em></h1>
    <p>Find official services, education resources and verified student offers. Browse by task, check who is eligible and continue with the provider.</p>
    <div className="services-hero-actions">
      <a href="#service-directory" className="services-hero-button">Explore all resources <ArrowRight size={16}/></a>
      <span><ShieldCheck size={14}/> External providers · Verified references</span>
    </div>
   </div>
   <nav className="services-hero-visual" aria-label="Filter student services by category">
    <div className="services-hero-visual-head"><span className="eyebrow">BROWSE BY NEED</span><b>Choose a category</b></div>
    <div className="services-category-mosaic">
     {heroCategories.map(item=>{
      const Icon=iconFor(item);
      return <button type="button" className={'services-category-tile'+(category===item?' active':'')} key={item} onClick={()=>browseCategory(item)} aria-pressed={category===item}>
       <span><Icon size={20}/></span><b>{item}</b><small>{categoryCount(item)} resources</small><ChevronRight size={16}/>
      </button>;
     })}
    </div>
    <div className="services-hero-note"><CheckCircle2 size={15}/> Selecting a category filters the directory below.</div>
   </nav>
  </section>

  <section className="services-featured">
   <div className="services-section-head">
    <div><span className="eyebrow">EDITOR&apos;S STARTING POINTS</span><h2>Useful places to begin.</h2></div>
    <span className="services-count">{featured.length} featured resources · {studentServices.length} total</span>
   </div>
   <div className="services-feature-grid">
    {featured.slice(0,4).map((service,i)=>{
     const Icon=iconFor(service.category);
     return <article className={'service-feature service-feature-'+i} key={service.id}>
      <span className="service-number">0{i+1} / {service.category.toUpperCase()}</span>
      <span className="service-feature-icon"><Icon size={22}/></span>
      <h3>{service.name}</h3>
      <p>{service.summary}</p>
      <a href={service.url} target="_blank" rel="noreferrer">{service.urlLabel} <ArrowUpRight size={14}/></a>
     </article>;
    })}
   </div>
  </section>

  <section className="services-catalogue" id="service-directory">
   <div className="services-section-head">
    <div><span className="eyebrow">THE SERVICE DIRECTORY</span><h2>Find the right resource.</h2><p className="services-result-summary">{filtered.length} of {studentServices.length} resources shown</p></div>
    <label className="services-search"><Search size={16}/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tools, transport, finance…" aria-label="Search student services"/></label>
   </div>
   <div className="service-categories" role="group" aria-label="Filter student services">
    {serviceCategories.map(item=><button type="button" key={item} onClick={()=>setCategory(item)} className={category===item?'active':''} aria-pressed={category===item}>{item}</button>)}
   </div>
   {filtered.length>0
    ? <div className="service-grid" aria-live="polite">
      {filtered.map(service=>{
       const Icon=iconFor(service.category);
       return <article className="service-card" key={service.id}>
        <div className="service-card-top"><span>{service.category}</span><span className="service-card-icon"><Icon size={19}/></span></div>
        <h3>{service.name}</h3>
        <p>{service.summary}</p>
        <div className="service-fact"><b>What you get</b><span>{service.benefit}</span></div>
        <div className="service-fact"><b>Who can use it</b><span>{service.eligibility}</span></div>
        <div className="service-verification"><ShieldCheck size={15}/><span>{service.verification}</span></div>
        {service.note&&<p className="service-extra-note">{service.note}</p>}
        <div className="service-tags">{service.tags.map(tag=><span key={tag}>{tag}</span>)}</div>
        <a className="service-open" href={service.url} target="_blank" rel="noreferrer">{service.urlLabel} <ArrowUpRight size={15}/></a>
       </article>;
      })}
     </div>
    : <div className="service-empty" role="status">
      <Search size={24}/>
      <h3>No resources match this search.</h3>
      <p>Try another phrase or clear the current category and search.</p>
      <button type="button" className="button button-secondary" onClick={()=>{setCategory('All');setQuery('')}}><RotateCcw size={14}/> Clear filters</button>
     </div>}
  </section>
  <div className="services-disclaimer"><ShieldCheck size={17}/><p><b>CampusPulse is a discovery guide, not the service provider.</b> Benefits, dates, fees, location coverage and eligibility can change. Always verify the current terms with the official provider before applying. We never ask for portal passwords, OTPs, Aadhaar numbers or bank details.</p></div>
 </div>;
}
