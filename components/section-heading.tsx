import { BookOpenCheck, Sparkles } from 'lucide-react';

export function SectionHeading({
  eyebrow, title, description, action
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="section-hero">
      <div className="section-hero-copy">
        <span className="section-hero-kicker"><Sparkles size={14} /> {eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {action && <div className="section-hero-action">{action}</div>}
      </div>
      <div className="section-hero-visual" aria-hidden="true">
        <div className="section-hero-orbit" />
        <div className="section-hero-mark"><BookOpenCheck size={36} /></div>
        <span>YOUR NEXT STEP<br />STARTS HERE</span>
      </div>
    </section>
  );
}
