'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, Bookmark, CalendarClock, CheckCircle2,
  FileSearch, GraduationCap, ShieldCheck, ClipboardCheck, CalendarDays,
  Landmark, Languages, ShieldAlert
} from 'lucide-react';
import { scholarshipSchemes } from '@/lib/scholarships';
import { getReminders, getTracker } from '@/lib/storage';
import type { Reminder, TrackerItem } from '@/lib/types';
import { APP_LANGUAGES } from '@/lib/languages';

export default function DashboardPage() {
  const [items, setItems] = useState<TrackerItem[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  useEffect(() => {
    const sync = () => {
      setItems(getTracker());
      setReminders(getReminders());
    };
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('campuspulse-tracker', sync);
    window.addEventListener('campuspulse-reminders', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('campuspulse-tracker', sync);
      window.removeEventListener('campuspulse-reminders', sync);
    };
  }, []);

  const closingSoon = useMemo(() => scholarshipSchemes
    .filter((scheme) => scheme.studentDeadline)
    .map((scheme) => ({
      ...scheme,
      daysLeft: Math.ceil((new Date(scheme.studentDeadline + 'T23:59:59').getTime() - Date.now()) / 86400000)
    }))
    .filter((scheme) => scheme.daysLeft >= 0 && scheme.daysLeft <= 30)
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 4), []);

  const categories = useMemo(() => {
    const tally = new Map<string, number>();
    scholarshipSchemes.forEach((scheme) => {
      const category = scheme.category.split('·')[0].trim();
      tally.set(category, (tally.get(category) || 0) + 1);
    });
    return Array.from(tally.entries()).map(([label, count]) => ({
      label, count, share: count / scholarshipSchemes.length
    }));
  }, []);

  const saved = items.slice(0, 4).map((item) => ({
    item, scheme: scholarshipSchemes.find((scheme) => scheme.id === item.opportunityId)
  })).filter((entry) => entry.scheme);

  const nextReminders = reminders
    .filter((item) => !item.done)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);
  const pendingReminders = reminders.filter((item) => !item.done).length;

  return <div className="overview-page">
    <section className="dashboard-hero">
      <div className="dashboard-hero-copy">
        <span className="dashboard-kicker"><i /> YOUR STUDENT DASHBOARD</span>
        <h1>Make your next move <em>count.</em></h1>
        <p>Find financial support, understand the application process and keep the practical parts of student life in one clear place.</p>
        <div className="dashboard-hero-actions">
          <Link href="/eligibility-checker" className="hero-cta hero-cta-primary">Check my eligibility <ArrowRight size={17} /></Link>
          <Link href="/scholarships" className="hero-cta hero-cta-ghost">Browse scholarships <ArrowUpRight size={17} /></Link>
        </div>
        <div className="dashboard-proof">
          <span><ShieldCheck size={15} /> Official sources linked</span>
          <span><Languages size={15} /> 23 language options</span>
        </div>
      </div>

      <aside className="dashboard-hero-aside">
        <div className="hero-aside-heading"><b>Quick start</b><span>2 useful actions</span></div>
        <Link href="/eligibility-checker" className="hero-start-link">
          <span className="hero-start-icon"><ShieldCheck size={20} /></span>
          <span className="hero-start-copy"><b>Check your eligibility</b><small>Compare your details with scheme conditions.</small></span>
          <ArrowRight size={17} />
        </Link>
        <Link href="/scholarships" className="hero-start-link">
          <span className="hero-start-icon"><GraduationCap size={20} /></span>
          <span className="hero-start-copy"><b>Find relevant scholarships</b><small>Review benefits, rules and official application links.</small></span>
          <ArrowRight size={17} />
        </Link>
        <div className="hero-aside-note"><CheckCircle2 size={17} /><span>CampusPulse is a guide. Final eligibility and application decisions remain with the official provider.</span></div>
      </aside>
    </section>

    <section className="dashboard-metric-row" aria-label="CampusPulse at a glance">
      <div className="dashboard-metric metric-purple"><span className="metric-icon"><GraduationCap size={19} /></span><div><small>SCHEME RECORDS</small><strong>{String(scholarshipSchemes.length).padStart(2, '0')}</strong><span>Curated references</span></div></div>
      <div className="dashboard-metric metric-teal"><span className="metric-icon"><Bookmark size={19} /></span><div><small>YOUR SHORTLIST</small><strong>{String(items.length).padStart(2, '0')}</strong><span>Saved opportunities</span></div></div>
      <div className="dashboard-metric metric-coral"><span className="metric-icon"><CalendarDays size={19} /></span><div><small>OPEN REMINDERS</small><strong>{String(pendingReminders).padStart(2, '0')}</strong><span>Personal follow-ups</span></div></div>
      <div className="dashboard-metric metric-blue"><span className="metric-icon"><Languages size={19} /></span><div><small>LANGUAGES</small><strong>{APP_LANGUAGES.length}</strong><span>Language options</span></div></div>
    </section>

    <section className="dashboard-quick-section">
      <div className="dashboard-section-heading">
        <div><span className="section-overline">STUDENT TOOLS</span><h2>What do you need today?</h2><p>Go straight to the task you want to complete.</p></div>
        <span className="dashboard-heading-note"><ClipboardCheck size={15} /> Your student toolkit</span>
      </div>
      <div className="dashboard-action-grid">
        <Link href="/scholarships" className="dashboard-action action-violet">
          <span className="action-icon"><GraduationCap size={22} /></span><span className="action-number">01</span>
          <b>Find scholarships</b><small>Explore support that fits your course and circumstances.</small><span className="action-arrow"><ArrowUpRight size={18}/></span>
        </Link>
        <Link href="/eligibility-checker" className="dashboard-action action-teal">
          <span className="action-icon"><ShieldCheck size={21} /></span><span className="action-number">02</span>
          <b>Check eligibility</b><small>Compare your answers with scheme conditions.</small><span className="action-arrow"><ArrowUpRight size={18}/></span>
        </Link>
        <Link href="/document-review" className="dashboard-action action-yellow">
          <span className="action-icon"><FileSearch size={21} /></span><span className="action-number">03</span>
          <b>Review a document</b><small>Understand its purpose and check common issues.</small><span className="action-arrow"><ArrowUpRight size={18}/></span>
        </Link>
        <Link href="/rejection-analyzer" className="dashboard-action action-coral">
          <span className="action-icon"><ShieldAlert size={21} /></span><span className="action-number">04</span>
          <b>Understand a rejection</b><small>Turn a portal remark into a practical next step.</small><span className="action-arrow"><ArrowUpRight size={18}/></span>
        </Link>
      </div>
    </section>

    <section className="dashboard-section-block">
      <div className="dashboard-section-heading">
        <div><span className="section-overline">APPLICATION WINDOWS / 01</span><h2>Dates worth keeping in view.</h2><p>Published student application dates in the current reference set.</p></div>
        <Link href="/scholarships" className="dashboard-text-link">Browse all schemes <ArrowUpRight size={15}/></Link>
      </div>
      <div className="dashboard-data-grid">
        <div className="dashboard-panel deadlines-panel">
          <div className="dashboard-panel-head"><span><CalendarClock size={17}/> STUDENT APPLICATION DEADLINES</span><b>{closingSoon.length.toString().padStart(2,'0')} IN NEXT 30 DAYS</b></div>
          {closingSoon.length > 0
            ? <div className="deadline-list">{closingSoon.map((scheme,index)=><Link key={scheme.id} href={'/scholarships/'+scheme.id} className="deadline-item">
              <span className="deadline-index">{String(index+1).padStart(2,'0')}</span>
              <span className="deadline-name"><b>{scheme.shortName}</b><small>{scheme.provider}</small></span>
              <span className="deadline-date"><b>{new Date(scheme.studentDeadline+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}</b><small>{scheme.daysLeft===0?'Closes today':scheme.daysLeft+' days left'}</small></span>
              <ArrowUpRight size={15}/>
            </Link>)}</div>
            : <div className="overview-empty"><CalendarClock size={21}/><div><b>No verified student deadline in the next 30 days.</b><small>Check the official directory for newly published dates.</small></div></div>}
          <div className="overview-footnote"><ShieldCheck size={14}/> NSP reference snapshot checked 17 November 2026. Reconfirm every date on the official portal.</div>
        </div>
        <div className="dashboard-panel reference-panel">
          <div className="dashboard-panel-head"><span><ClipboardCheck size={17}/> SCHEME REFERENCE SET</span><b>LOCAL DATA</b></div>
          <div className="reference-total"><strong>{scholarshipSchemes.length.toString().padStart(2,'0')}</strong><span>CURATED SCHEME<br/>RECORDS</span></div>
          <div className="category-chart" role="img" aria-label={'Scheme categories in the current reference set: '+categories.map(category=>category.label+' '+category.count).join(', ')}>
            {categories.map((category,index)=><div className="category-row" key={category.label}>
              <div><span>{category.label}</span><b>{category.count}</b></div>
              <span className="category-track"><i className={'category-fill category-fill-'+index} style={{width:(category.share*100)+'%'}} /></span>
            </div>)}
          </div>
          <div className="overview-footnote">Counts describe the {scholarshipSchemes.length} scheme records stored in CampusPulse, not the full national catalogue.</div>
        </div>
      </div>
    </section>

    <section className="dashboard-personal-grid">
      <div className="dashboard-personal-card">
        <div className="dashboard-section-heading compact-heading"><div><span className="section-overline">YOUR SHORTLIST / 02</span><h2>Saved scholarships</h2></div><Link href="/tracker" className="dashboard-text-link">Open tracker <ArrowUpRight size={15}/></Link></div>
        <div className="dashboard-panel personal-list-panel">
          {saved.length > 0
            ? <div className="saved-list">{saved.map(({item,scheme})=><Link href={'/scholarships/'+scheme!.id} key={item.opportunityId} className="saved-item"><span className="saved-symbol"><Bookmark size={17}/></span><span className="saved-copy"><b>{scheme!.shortName}</b><small>{scheme!.provider}</small></span><span className="status-chip">{item.status}</span><ArrowRight size={14}/></Link>)}</div>
            : <div className="overview-empty"><Bookmark size={21}/><div><b>Your shortlist is ready for its first save.</b><small>Keep useful schemes close while you compare the details.</small><Link href="/scholarships" className="text-link">Browse scholarships <ArrowRight size={13}/></Link></div></div>}
        </div>
      </div>
      <div className="dashboard-personal-card">
        <div className="dashboard-section-heading compact-heading"><div><span className="section-overline">PERSONAL FOLLOW-UPS / 03</span><h2>Upcoming reminders</h2></div><Link href="/planner" className="dashboard-text-link">Open planner <ArrowUpRight size={15}/></Link></div>
        <div className="dashboard-panel personal-list-panel">
          {nextReminders.length > 0
            ? <div className="reminder-list">{nextReminders.map(item=><div className="overview-reminder" key={item.id}><span className="reminder-mark"><CalendarDays size={16}/></span><span><b>{item.title}</b><small>{new Date(item.date+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})} · Personal reminder</small></span></div>)}</div>
            : <div className="overview-empty"><CheckCircle2 size={21}/><div><b>No reminders on your list.</b><small>Add a follow-up date so the next step does not slip.</small><Link href="/planner" className="text-link">Create a reminder <ArrowRight size={13}/></Link></div></div>}
        </div>
      </div>
    </section>

    <section className="dashboard-services-banner">
      <div className="services-banner-icon"><Landmark size={23}/></div>
      <div><span className="section-overline">BEYOND SCHOLARSHIPS</span><h2>Make college life a little easier.</h2><p>Explore transport concessions, academic records, education finance and student software.</p></div>
      <Link href="/services" className="services-banner-link">Explore student services <ArrowUpRight size={16}/></Link>
    </section>
  </div>;
}
