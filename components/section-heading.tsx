import type { LucideIcon } from 'lucide-react';
import { GraduationCap } from 'lucide-react';

type SectionTone = 'blue' | 'teal' | 'coral' | 'amber' | 'magenta' | 'purple' | 'primary' | 'secondary' | 'tertiary';
type HeroVariant = 'route' | 'journey' | 'ticket' | 'stations' | 'timetable' | 'board' | 'profile' | 'helpdesk';

function resolveToneClass(tone: SectionTone) {
  if (tone === 'blue' || tone === 'purple' || tone === 'secondary') return 'tone-secondary';
  if (tone === 'amber' || tone === 'coral' || tone === 'magenta' || tone === 'tertiary') return 'tone-tertiary';
  return 'tone-primary';
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  tone = 'primary',
  icon: Icon,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  tone?: SectionTone;
  icon?: LucideIcon;
  variant?: HeroVariant;
}) {
  const DisplayIcon = Icon || GraduationCap;

  return (
    <header className={`m3-page-header ${resolveToneClass(tone)}`}>
      <div className="m3-page-header-main">
        <span className="m3-page-header-icon" aria-hidden="true">
          <DisplayIcon size={23} strokeWidth={1.9} />
        </span>
        <div className="m3-page-header-copy">
          <span className="m3-eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </div>
      {action && <div className="m3-page-header-action">{action}</div>}
    </header>
  );
}
