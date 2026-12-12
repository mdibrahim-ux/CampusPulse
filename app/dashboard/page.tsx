'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight, ArrowUpRight, Bookmark, CalendarClock, CheckCircle2,
  FileSearch, GraduationCap, ShieldCheck, ClipboardCheck, CalendarDays,
  Landmark, Zap, Sparkles, Languages, Compass, ShieldAlert
} from 'lucide-react';
import { scholarshipSchemes } from '@/lib/scholarships';
import { getReminders, getTracker } from '@/lib/storage';
import type { Reminder, TrackerItem } from '@/lib/types';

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
        <span className="dashboard-kicker"><i /> YOUR NEXT CHAPTER STARTS HERE</span>
        <h1>Big goals.<br /><em>Real support.</em></h1>
        <p>Scholarships, documents and student services — organised around the next step that matters to you.</p>
        <div className="dashboard-hero-actions">
          <Link href="/eligibility-checker" className="hero-cta hero-cta-primary">Check my eligibility <ArrowRight size={17} /></Link>
          <Link href="/scholarships" className="hero-cta hero-cta-ghost">Explore scholarships <ArrowUpRight size={17} /></Link>
        </div>
        <div className="dashboard-proof">
          <span><ShieldCheck size={15} /> Official sources linked</span>
          <span><Zap size={15} /> Built around student action</span>
        </div>
      </div>

      <div className="dashboard-hero-art" aria-hidden="true">
        <div className="hero-art-glow hero-art-glow-one" />
        <div className="hero-art-glow hero-art-glow-two" />
        <div className="hero-art-ring hero-art-ring-one" />
        <div className="hero-art-ring hero-art-ring-two" />
        <div className="hero-campus-illustration">
          <svg viewBox="0 0 540 420">
            <defs>
              <linearGradient id="campusBase" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#F9D77E" /><stop offset="1" stopColor="#F29B79" />
              </linearGradient>
              <linearGradient id="campusWall" x1="0" y1="0" x2="0.9" y2="1">
                <stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#DDE6FF" />
              </linearGradient>
              <linearGradient id="campusSide" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#A9B6F4" /><stop offset="1" stopColor="#7182D7" />
              </linearGradient>
              <linearGradient id="campusRoof" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FFB4A6" /><stop offset="1" stopColor="#F46F83" />
              </linearGradient>
              <filter id="campusShadow" x="-30%" y="-30%" width="170%" height="180%">
                <feDropShadow dx="0" dy="15" stdDeviation="12" floodColor="#1A236B" floodOpacity=".22" />
              </filter>
            </defs>
            <ellipse cx="282" cy="350" rx="205" ry="42" fill="#17235E" opacity=".18" />
            <g filter="url(#campusShadow)">
              <path d="M70 285 276 178 490 285 282 397Z" fill="url(#campusBase)" />
              <path d="M70 285 276 178 276 215 70 323Z" fill="#ECA46E" />
              <path d="M276 178 490 285 490 322 276 215Z" fill="#D98775" />
              <path d="M148 235 271 171 397 235 273 302Z" fill="#5B69B8" />
              <path d="M148 235 273 302 273 356 148 289Z" fill="#DCE4FC" />
              <path d="M273 302 397 235 397 290 273 356Z" fill="url(#campusSide)" />
              <path d="M130 225 271 151 415 225 273 300Z" fill="url(#campusRoof)" />
              <path d="M130 225 273 300 273 319 130 244Z" fill="#D95E75" />
              <path d="M273 300 415 225 415 244 273 319Z" fill="#BA526A" />
              <path d="M181 211 271 163 363 211 272 260Z" fill="#FFF8E7" />
              <path d="M181 211 272 260 272 273 181 224Z" fill="#D5DDFC" />
              <path d="M272 260 363 211 363 224 272 273Z" fill="#8F9BDD" />
              <path d="M222 230 272 203 323 230 272 257Z" fill="#4555A8" />
              <path d="M222 230 272 257 272 304 222 277Z" fill="#FFF0D5" />
              <path d="M272 257 323 230 323 277 272 304Z" fill="#CED8F8" />
              <path d="M237 239 272 221 307 239 272 258Z" fill="#FFB969" />
              <path d="M237 239 272 258 272 300 237 281Z" fill="#F4A85F" />
              <path d="M272 258 307 239 307 281 272 300Z" fill="#D77D62" />
              <path d="M163 244 194 261 194 291 163 274Z" fill="#5264B5" />
              <path d="M354 244 383 229 383 258 354 274Z" fill="#5264B5" />
              <path d="M163 244 178 252 178 273 163 265Z" fill="#FDF5E8" />
              <path d="M354 244 369 236 369 257 354 265Z" fill="#FDF5E8" />
              <path d="M247 181 271 168 295 181 271 194Z" fill="#F9E9CE" />
              <path d="M247 181 271 194 271 209 247 196Z" fill="#E6D4C5" />
              <path d="M271 194 295 181 295 196 271 209Z" fill="#A6B3E8" />
              <path d="M271 151 271 118" stroke="#FFF7E8" strokeWidth="6" strokeLinecap="round" />
              <path d="M271 120 271 96 297 108Z" fill="#FFD166" stroke="#FFF7E8" strokeWidth="3" />
            </g>
            <g transform="translate(370 78) rotate(12)">
              <path d="M0 18 48 0 96 18 48 39Z" fill="#FFD166" />
              <path d="M0 18 48 39 96 18" fill="none" stroke="#7252B8" strokeWidth="3" />
              <path d="M48 39V73" stroke="#FFD166" strokeWidth="4" strokeLinecap="round" />
              <path d="M48 73q12 0 12 10" fill="none" stroke="#FFD166" strokeWidth="4" strokeLinecap="round" />
            </g>
            <g transform="translate(85 111)">
              <circle cx="25" cy="25" r="25" fill="#5AC8B2" />
              <path d="M13 26 22 35 39 16" fill="none" stroke="#123D59" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <g transform="translate(420 292)">
              <circle cx="22" cy="22" r="22" fill="#FFB0A1" />
              <path d="M22 10V34M10 22H34" stroke="#8A3553" strokeWidth="4" strokeLinecap="round" />
            </g>
          </svg>
        </div>
        <motion.div className="hero-float-card hero-match-card"
          initial={{ opacity: 0, y: 15, rotate: 5 }}
          animate={{ opacity: 1, y: 0, rotate: 3 }}
          transition={{ duration: .6, delay: .2 }}>
          <div className="hero-match-top"><span className="hero-match-icon"><Sparkles size={15} /></span><span>SMART MATCH</span><b>LIVE</b></div>
          <strong>04</strong>
          <span className="hero-match-caption">steps to check your eligibility</span>
          <div className="hero-match-progress"><i /></div>
        </motion.div>
        <motion.div className="hero-float-card hero-support-card"
          initial={{ opacity: 0, y: 18, rotate: -7 }}
          animate={{ opacity: 1, y: 0, rotate: -4 }}
          transition={{ duration: .65, delay: .35 }}>
          <span className="hero-support-symbol"><GraduationCap size={19} /></span>
          <div><b>Find your support</b><small>Scholarships · Services · Guidance</small></div>
          <ArrowUpRight size={16} />
        </motion.div>
        <div className="hero-language-tag"><Languages size={14} /><span>23 INDIAN LANGUAGES</span></div>
      </div>
    </section>

    <section className="dashboard-metric-row" aria-label="CampusPulse at a glance">
      <div className="dashboard-metric metric-purple"><span className="metric-icon"><GraduationCap size={18} /></span><div><small>SCHEME RECORDS</small><strong>{String(scholarshipSchemes.length).padStart(2, '0')}</strong><span>Curated references</span></div></div>
      <div className="dashboard-metric metric-teal"><span className="metric-icon"><Bookmark size={18} /></span><div><small>YOUR SHORTLIST</small><strong>{String(items.length).padStart(2, '0')}</strong><span>Saved opportunities</span></div></div>
      <div className="dashboard-metric metric-coral"><span className="metric-icon"><CalendarDays size={18} /></span><div><small>OPEN REMINDERS</small><strong>{String(pendingReminders).padStart(2, '0')}</strong><span>Next steps to remember</span></div></div>
      <div className="dashboard-metric metric-blue"><span className="metric-icon"><Languages size={18} /></span><div><small>LANGUAGES</small><strong>23</strong><span>Inclusive access</span></div></div>
    </section>

    <section className="dashboard-quick-section">
      <div className="dashboard-section-heading">
        <div><span className="section-overline">START WITH A SINGLE STEP</span><h2>What do you need today?</h2></div>
        <span className="dashboard-heading-note"><Compass size={15} /> Your student toolkit</span>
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
          <b>Review a document</b><small>Understand purpose and visible document issues.</small><span className="action-arrow"><ArrowUpRight size={18}/></span>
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
              <span className="category-track"><motion.i initial={{scaleX:0}} whileInView={{scaleX:category.share}} viewport={{once:true,amount:.7}} transition={{duration:.48,delay:index*.06,ease:[.22,1,.36,1]}} className={'category-fill category-fill-'+index}/></span>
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
