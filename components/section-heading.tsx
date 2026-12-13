import type { LucideIcon } from 'lucide-react';

type SectionTone = 'blue' | 'teal' | 'coral' | 'amber' | 'magenta' | 'purple';

export function SectionHeading({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  tone?: SectionTone;
  icon?: LucideIcon;
}) {
  return (
    <header className="page-heading">
      <div className="page-heading-copy">
        <span className="page-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </header>
  );
}
