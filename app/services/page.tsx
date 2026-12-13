'use client';

import { useMemo, useState } from 'react';
import {
  ArrowUpRight, Bus, Cloud, Code2, FileCheck2, GraduationCap,
  Palette, Search, ShieldCheck, Wallet, Landmark
} from 'lucide-react';
import { serviceCategories, studentServices } from '@/lib/services';
import { SectionHeading } from '@/components/section-heading';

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
  const filtered = useMemo(() => studentServices.filter((service) =>
    (category === 'All' || service.category === category) &&
    [service.name, service.summary, ...service.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  ), [category, query]);

  return (
    <div className="services-page">
      <SectionHeading
        eyebrow="STUDENT SERVICES"
        title="Useful student services."
        description="A simple directory for transport, academic records, finance and free learning tools."
        variant="stations"
        tone="teal"
      />
      <section className="services-toolbar">
        <label className="services-search"><Search size={16}/><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search student services" aria-label="Search student services"/></label>
        <div className="service-categories" role="group" aria-label="Filter services">
          {serviceCategories.map((item) => <button type="button" key={item} onClick={() => setCategory(item)} className={category === item ? 'active' : ''} aria-pressed={category === item}>{item}</button>)}
        </div>
      </section>
      <div className="services-result-line">{filtered.length} resources</div>
      <section className="service-grid">
        {filtered.map((service) => {
          const Icon = iconFor(service.category);
          return (
            <article className="service-card" key={service.id}>
              <div className="service-card-header">
                <span className="service-card-icon"><Icon size={19}/></span>
                <span className="service-category-label">{service.category}</span>
              </div>
              <h3>{service.name}</h3>
              <p>{service.summary}</p>
              <div className="service-card-benefit"><b>What you get</b><span>{service.benefit}</span></div>
              <div className="service-card-verification"><ShieldCheck size={14}/><span>{service.verification}</span></div>
              {service.note && <p className="service-card-note">{service.note}</p>}
              <a className="service-open" href={service.url} target="_blank" rel="noreferrer">{service.urlLabel} <ArrowUpRight size={15}/></a>
            </article>
          );
        })}
      </section>
      {!filtered.length && <div className="empty-state"><Search size={22}/><h3>No matching services</h3><p>Try another search or category.</p><button className="button button-secondary" onClick={() => {setCategory('All');setQuery('');}}>Clear filters</button></div>}
      <div className="services-disclaimer"><Landmark size={16}/><p><b>External services.</b> CampusPulse is a discovery guide. The provider controls eligibility, account registration, fees, data handling and final service decisions.</p></div>
    </div>
  );
}
