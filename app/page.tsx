import Link from 'next/link';
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookmarkCheck, BookOpenCheck,
  BriefcaseBusiness, Check, FileCheck2, GraduationCap, Layers3,
  ShieldCheck, Sparkles, Target, WalletCards, Compass
} from 'lucide-react';
import { LanguageSelector } from '@/components/language-selector';

const toolkit = [
  {
    href: '/scholarships',
    number: '01',
    title: 'Find scholarships',
    copy: 'Explore student support schemes with eligibility details and official sources.',
    action: 'Explore the directory',
    icon: GraduationCap,
    tone: 'blue'
  },
  {
    href: '/eligibility-checker',
    number: '02',
    title: 'Check your eligibility',
    copy: 'Answer a guided set of questions to see which schemes may fit your situation.',
    action: 'Check eligibility',
    icon: ShieldCheck,
    tone: 'yellow'
  },
  {
    href: '/document-review',
    number: '03',
    title: 'Get documents ready',
    copy: 'Understand common document issues before you submit an application.',
    action: 'Review documents',
    icon: FileCheck2,
    tone: 'coral'
  },
  {
    href: '/services',
    number: '04',
    title: 'Discover student services',
    copy: 'Find practical resources, support offices and useful student services.',
    action: 'Browse services',
    icon: BriefcaseBusiness,
    tone: 'mint'
  }
];

export default function HomePage() {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <Link href="/" className="landing-brand" aria-label="CampusPulse home">
          <span className="landing-brand-icon"><BookOpenCheck size={22} strokeWidth={2.2} /></span>
          <span className="landing-brand-name">CampusPulse<small>STUDENT ADVANTAGE, MADE CLEAR</small></span>
        </Link>

        <nav className="landing-nav" aria-label="Landing page navigation">
          <a href="#toolkit">What you can do</a>
          <a href="#how-it-works">How it works</a>
          <a href="#student-services">Student services</a>
        </nav>

        <div className="landing-header-actions">
          <LanguageSelector />
          <Link href="/dashboard" className="landing-nav-cta">
            Open workspace <ArrowUpRight size={16} />
          </Link>
        </div>
      </header>

      <main className="landing-main">
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-hero-grid">
            <div className="landing-hero-copy">
              <div className="landing-kicker">
                <span className="landing-kicker-mark"><Sparkles size={14} /></span>
                A clearer path through student support
              </div>
              <h1 id="landing-title">
                Find the support.
                <span>Own your next step.</span>
              </h1>
              <p className="landing-hero-lede">
                Scholarships, eligibility guidance and practical student services — brought together in one place, so you can move forward with confidence.
              </p>

              <div className="landing-hero-actions">
                <Link href="/scholarships" className="landing-primary-cta">
                  Explore scholarships <ArrowRight size={18} />
                </Link>
                <Link href="/eligibility-checker" className="landing-secondary-cta">
                  Check my eligibility <ArrowUpRight size={17} />
                </Link>
              </div>

              <div className="landing-hero-reassurance">
                <span><Check size={14} /> Clear scheme information</span>
                <span><Check size={14} /> Guided next steps</span>
              </div>
            </div>

            <div className="landing-hero-art" aria-label="Illustration of the CampusPulse student workspace">
              <div className="landing-art-grid" />
              <div className="landing-art-orb landing-art-orb-one" />
              <div className="landing-art-orb landing-art-orb-two" />

              <div className="landing-art-tag landing-art-tag-top">
                <span className="landing-art-tag-icon"><Target size={16} /></span>
                <span><b>Start with your goals</b><small>One step at a time</small></span>
              </div>

              <div className="landing-workspace-card">
                <div className="landing-workspace-top">
                  <div className="landing-workspace-brand">
                    <span><Layers3 size={15} /></span>
                    <b>YOUR STUDENT WORKSPACE</b>
                  </div>
                  <span className="landing-workspace-live"><i /> YOUR NEXT MOVE</span>
                </div>

                <div className="landing-workspace-heading">
                  <div>
                    <span className="landing-mini-eyebrow">A LITTLE MORE CLARITY</span>
                    <h2>Make your next move count.</h2>
                  </div>
                  <div className="landing-workspace-spark"><Sparkles size={22} /></div>
                </div>

                <div className="landing-preview-feature">
                  <div className="landing-preview-feature-icon"><GraduationCap size={21} /></div>
                  <div className="landing-preview-feature-copy">
                    <span>EXPLORE</span>
                    <b>Scholarship opportunities</b>
                    <small>Know what is available and what to prepare.</small>
                  </div>
                  <ArrowUpRight size={18} />
                </div>

                <div className="landing-preview-bottom">
                  <div className="landing-preview-checklist">
                    <span className="landing-mini-eyebrow">YOUR CHECKLIST</span>
                    <div><i className="complete"><Check size={10} /></i><span>Check eligibility</span><b>01</b></div>
                    <div><i><FileCheck2 size={10} /></i><span>Prepare documents</span><b>02</b></div>
                    <div><i><BookmarkCheck size={10} /></i><span>Save your shortlist</span><b>03</b></div>
                  </div>
                  <div className="landing-preview-score">
                    <div className="landing-score-ring"><span><Compass size={23} /></span></div>
                    <b>Find your route</b>
                    <small>Guidance that keeps you moving.</small>
                  </div>
                </div>
                <div className="landing-workspace-foot"><span>DISCOVER</span><span>PREPARE</span><span>MOVE FORWARD</span></div>
              </div>

              <div className="landing-art-tag landing-art-tag-bottom">
                <div className="landing-tag-check"><Check size={17} /></div>
                <span><b>Small steps.</b><small>Stronger applications.</small></span>
              </div>
              <div className="landing-art-sticker"><span>YOUR</span><b>FUTURE</b><span>STARTS HERE</span><ArrowUpRight size={18} /></div>
            </div>
          </div>

          <div className="landing-hero-bottom">
            <span>BUILT AROUND WHAT STUDENTS NEED</span>
            <div><i /> Scholarships <i /> Eligibility <i /> Documents <i /> Student services</div>
            <a href="#toolkit" aria-label="Scroll to explore CampusPulse"><ArrowDown size={17} /></a>
          </div>
        </section>

        <section className="landing-intro" id="toolkit">
          <div className="landing-section-intro">
            <span className="landing-section-kicker"><span /> YOUR STUDENT TOOLKIT</span>
            <h2>Less searching.<br /><em>More moving forward.</em></h2>
            <p>Start with what you need today. CampusPulse brings the most useful student-support steps into one clear experience.</p>
          </div>

          <div className="landing-toolkit-grid">
            {toolkit.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.number} href={item.href} className={'landing-tool-card tone-' + item.tone}>
                  <div className="landing-tool-card-top">
                    <span className="landing-tool-number">{item.number}</span>
                    <span className="landing-tool-icon"><Icon size={24} strokeWidth={2} /></span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.copy}</p>
                  <span className="landing-tool-action">{item.action}<ArrowUpRight size={16} /></span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="landing-how" id="how-it-works">
          <div className="landing-how-head">
            <div>
              <span className="landing-section-kicker landing-section-kicker-light"><span /> A SIMPLE WAY TO START</span>
              <h2>From “where do I begin?”<br /><em>to a clearer next step.</em></h2>
            </div>
            <p>You stay in control. CampusPulse helps organise the information and preparation — official providers make the final decisions.</p>
          </div>

          <div className="landing-steps">
            <div className="landing-step">
              <span className="landing-step-number">01</span>
              <div className="landing-step-icon"><Compass size={22} /></div>
              <div><b>Explore</b><p>Browse relevant schemes and student resources.</p></div>
            </div>
            <div className="landing-step-connector" />
            <div className="landing-step">
              <span className="landing-step-number">02</span>
              <div className="landing-step-icon"><Check size={22} /></div>
              <div><b>Prepare</b><p>Review criteria, check documents and plan ahead.</p></div>
            </div>
            <div className="landing-step-connector" />
            <div className="landing-step">
              <span className="landing-step-number">03</span>
              <div className="landing-step-icon"><ArrowUpRight size={22} /></div>
              <div><b>Take action</b><p>Use official sources to complete your next step.</p></div>
            </div>
          </div>
        </section>

        <section className="landing-services" id="student-services">
          <div className="landing-services-copy">
            <span className="landing-section-kicker"><span /> MORE THAN A DIRECTORY</span>
            <h2>Useful support,<br /><em>all in one place.</em></h2>
            <p>Alongside scholarships, find document guidance, application planning and practical services that can make student life easier.</p>
            <Link href="/services" className="landing-services-link">Explore student services <ArrowRight size={17} /></Link>
          </div>
          <div className="landing-services-board">
            <div className="landing-services-board-top"><span>THE SUPPORT MAP</span><span>MADE FOR STUDENTS</span></div>
            <div className="landing-service-row service-row-yellow">
              <span className="landing-service-symbol"><WalletCards size={21} /></span><span><b>Scholarship discovery</b><small>Explore financial support options</small></span><ArrowUpRight size={17} />
            </div>
            <div className="landing-service-row service-row-lilac">
              <span className="landing-service-symbol"><FileCheck2 size={21} /></span><span><b>Document preparation</b><small>Know what to check before applying</small></span><ArrowUpRight size={17} />
            </div>
            <div className="landing-service-row service-row-mint">
              <span className="landing-service-symbol"><BriefcaseBusiness size={21} /></span><span><b>Student resources</b><small>Find practical tools and services</small></span><ArrowUpRight size={17} />
            </div>
            <div className="landing-services-board-foot"><span><Check size={14} /> Clear information</span><span><Check size={14} /> Official links</span><span><Check size={14} /> Practical next steps</span></div>
          </div>
        </section>

        <section className="landing-final-cta">
          <div className="landing-final-cta-shape" />
          <div>
            <span>YOUR NEXT STEP STARTS WITH A QUESTION</span>
            <h2>Ready to find your way forward?</h2>
            <p>Explore the directory or check where you may be eligible to start.</p>
          </div>
          <div className="landing-final-actions">
            <Link href="/scholarships">Find scholarships <ArrowRight size={17} /></Link>
            <Link href="/dashboard">Open CampusPulse <ArrowUpRight size={17} /></Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <Link href="/" className="landing-brand" aria-label="CampusPulse home">
          <span className="landing-brand-icon"><BookOpenCheck size={21} /></span>
          <span className="landing-brand-name">CampusPulse<small>STUDENT ADVANTAGE, MADE CLEAR</small></span>
        </Link>
        <p>Independent student guide. Always verify application rules and final decisions with official scheme sources.</p>
        <span>MADE FOR STUDENTS ACROSS INDIA</span>
      </footer>
    </div>
  );
}
