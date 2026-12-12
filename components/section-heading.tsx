import { BookOpenCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type SectionTone = 'blue' | 'teal' | 'coral' | 'amber' | 'magenta' | 'purple';

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  tone = 'blue',
  icon: Icon = BookOpenCheck
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  tone?: SectionTone;
  icon?: LucideIcon;
}) {
  return (
    <section className={'section-hero tone-' + tone}>
      <div className="section-hero-copy">
        <span className="section-hero-kicker">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {action && <div className="section-hero-action">{action}</div>}
      </div>
      <div className="section-hero-visual" aria-hidden="true">
        <span className="section-hero-mark"><Icon size={31} strokeWidth={1.9} /></span>
      </div>
    </section>
  );
}
