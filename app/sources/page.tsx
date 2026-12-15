import { Building2, ExternalLink, ShieldCheck } from 'lucide-react';
import { providers } from '@/lib/data';
import { SectionHeading } from '@/components/section-heading';
import { ScholarshipOfficeFinder } from '@/components/scholarship-office-finder';
import { PageTransition } from '@/components/ui/page-transition';

export default function OfficialSourcesPage() {
  return (
    <PageTransition>
      <div className="cp-page">
        <SectionHeading
          eyebrow="Official Sources & Scholarship Offices"
          title="Verified portals and nodal officer directories."
          description="Every scholarship guideline in CampusPulse links back to its official issuing portal. Use the directory below to access live government portals and locate your regional scholarship department."
          tone="primary"
          icon={Building2}
        />

        <section className="sch-grid" aria-label="Official scholarship portals">
          {providers.map((provider) => (
            <article className="sch-card" key={provider.short}>
              <div className="sch-card-head">
                <span className="m3-badge m3-badge-primary">{provider.short}</span>
                <span className="m3-badge m3-badge-neutral">{provider.kind}</span>
              </div>
              <div>
                <h3>{provider.name}</h3>
                <p className="sch-card-summary" style={{ marginTop: 8 }}>
                  {provider.description}
                </p>
              </div>
              <div className="sch-card-foot">
                <span className="sch-card-docs-count">
                  <ShieldCheck size={14} aria-hidden="true" /> Official government portal
                </span>
                <a
                  href={provider.url}
                  target="_blank"
                  rel="noreferrer"
                  className="m3-btn m3-btn-tonal m3-btn-sm"
                >
                  Visit portal <ExternalLink size={14} />
                </a>
              </div>
            </article>
          ))}
        </section>

        <ScholarshipOfficeFinder
          schemeId="general"
          schemeName="National & State Scholarship Schemes"
          provider="National Scholarship Portal (NSP)"
          category="Merit & Welfare"
        />
      </div>
    </PageTransition>
  );
}