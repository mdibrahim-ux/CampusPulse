import type { LucideIcon } from 'lucide-react';
import { ArrowDownRight, ArrowUpRight, Check, CircleHelp, FileCheck2, GraduationCap, MapPin, ShieldCheck, Ticket, TrainFront } from 'lucide-react';

type SectionTone = 'blue' | 'teal' | 'coral' | 'amber' | 'magenta' | 'purple';
type HeroVariant = 'route' | 'journey' | 'ticket' | 'stations' | 'timetable' | 'board' | 'profile' | 'helpdesk';

function HeroVisual({ variant }: { variant: HeroVariant }) {
  if (variant === 'route') {
    return (
      <div className="page-hero-visual hero-visual-route" aria-hidden="true">
        <span className="hero-visual-kicker">THE SCHOLARSHIP LINE</span>
        <svg className="route-illustration" viewBox="0 0 430 210" fill="none">
          <path d="M26 152C84 152 75 69 146 69H204C247 69 239 151 300 151H398" stroke="#17253B" strokeWidth="5" strokeLinecap="round"/>
          <path d="M26 152C84 152 75 69 146 69H204C247 69 239 151 300 151H398" stroke="#F0C84A" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round"/>
          <circle cx="26" cy="152" r="12" fill="#F4C84B" stroke="#17253B" strokeWidth="4"/>
          <circle cx="146" cy="69" r="12" fill="#F4C84B" stroke="#17253B" strokeWidth="4"/>
          <circle cx="300" cy="151" r="12" fill="#F4C84B" stroke="#17253B" strokeWidth="4"/>
          <rect x="151" y="101" width="144" height="72" rx="15" fill="#E85A43" stroke="#17253B" strokeWidth="4"/>
          <rect x="163" y="112" width="38" height="27" rx="5" fill="#E5E9D9" stroke="#17253B" strokeWidth="3"/>
          <rect x="207" y="112" width="38" height="27" rx="5" fill="#E5E9D9" stroke="#17253B" strokeWidth="3"/>
          <rect x="251" y="112" width="31" height="27" rx="5" fill="#E5E9D9" stroke="#17253B" strokeWidth="3"/>
          <rect x="164" y="147" width="115" height="13" rx="4" fill="#17253B"/>
          <circle cx="182" cy="177" r="9" fill="#17253B" stroke="#E5E9D9" strokeWidth="3"/>
          <circle cx="265" cy="177" r="9" fill="#17253B" stroke="#E5E9D9" strokeWidth="3"/>
          <path d="M27 31h75M27 43h51" stroke="#17253B" strokeWidth="4" strokeLinecap="round"/>
          <path d="M333 38l17-17 17 17M350 21v43" stroke="#17253B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <div className="hero-route-labels"><span>DISCOVER</span><span>COMPARE</span><span>APPLY</span></div>
        <span className="hero-visual-stamp">01 / FIND YOUR ROUTE</span>
      </div>
    );
  }

  if (variant === 'journey') {
    return (
      <div className="page-hero-visual hero-visual-journey" aria-hidden="true">
        <span className="hero-visual-kicker">FOUR STOPS TO CLARITY</span>
        <div className="journey-line">
          <div className="journey-stop stop-one"><span>01</span><b>STUDY</b><small>Course</small></div>
          <div className="journey-stop stop-two"><span>02</span><b>HOME</b><small>Household</small></div>
          <div className="journey-stop stop-three"><span>03</span><b>RULES</b><small>Conditions</small></div>
          <div className="journey-stop stop-four"><span>04</span><b>READY</b><small>Documents</small></div>
        </div>
        <div className="journey-ticket"><ShieldCheck size={20}/><span><b>YOUR ROUTE, YOUR PACE</b><small>Skip details you are unsure about.</small></span><ArrowUpRight size={16}/></div>
        <span className="hero-visual-stamp">02 / CHECK BEFORE YOU APPLY</span>
      </div>
    );
  }

  if (variant === 'ticket') {
    return (
      <div className="page-hero-visual hero-visual-ticket" aria-hidden="true">
        <span className="hero-visual-kicker">DOCUMENT CONTROL / PASS 02</span>
        <div className="paper-ticket">
          <div className="paper-ticket-top"><span>STUDENT FILE</span><Ticket size={20}/></div>
          <div className="paper-ticket-lines"><i/><i/><i/><i/></div>
          <div className="paper-ticket-seal"><FileCheck2 size={22}/><b>CHECKED</b></div>
          <div className="paper-ticket-foot"><span>REVIEW / VERIFY</span><span>NO. 002</span></div>
        </div>
        <div className="ticket-check ticket-check-one"><Check size={14}/></div>
        <div className="ticket-check ticket-check-two"><Check size={14}/></div>
        <span className="hero-visual-stamp">03 / PREPARE THE RIGHT PAPERS</span>
      </div>
    );
  }

  if (variant === 'stations') {
    return (
      <div className="page-hero-visual hero-visual-stations" aria-hidden="true">
        <span className="hero-visual-kicker">STUDENT SERVICE NETWORK</span>
        <div className="station-network">
          <div className="station-node station-node-a"><span><GraduationCap size={18}/></span><b>ACADEMICS</b></div>
          <div className="station-node station-node-b"><span><Ticket size={18}/></span><b>TRANSPORT</b></div>
          <div className="station-node station-node-c"><span><CircleHelp size={18}/></span><b>SUPPORT</b></div>
          <svg viewBox="0 0 300 130" fill="none"><path d="M44 31C92 31 83 98 148 98S205 31 256 31" stroke="#17253B" strokeWidth="5" strokeLinecap="round"/><circle cx="44" cy="31" r="8" fill="#E85A43" stroke="#17253B" strokeWidth="3"/><circle cx="148" cy="98" r="8" fill="#F4C84B" stroke="#17253B" strokeWidth="3"/><circle cx="256" cy="31" r="8" fill="#5279BA" stroke="#17253B" strokeWidth="3"/></svg>
        </div>
        <span className="hero-visual-stamp">04 / MORE THAN SCHOLARSHIPS</span>
      </div>
    );
  }

  if (variant === 'timetable') {
    return (
      <div className="page-hero-visual hero-visual-timetable" aria-hidden="true">
        <span className="hero-visual-kicker">PERSONAL REMINDER BOARD</span>
        <div className="timetable-board">
          <div className="timetable-row"><b>08</b><span>REQUEST DOCUMENT</span><small>TODO</small></div>
          <div className="timetable-row"><b>12</b><span>CHECK PORTAL STATUS</span><small>PLAN</small></div>
          <div className="timetable-row"><b>18</b><span>FOLLOW UP WITH COLLEGE</span><small>NEXT</small></div>
        </div>
        <span className="hero-visual-stamp">05 / KEEP YOUR NEXT STEP IN SIGHT</span>
      </div>
    );
  }

  if (variant === 'board') {
    return (
      <div className="page-hero-visual hero-visual-board" aria-hidden="true">
        <span className="hero-visual-kicker">APPLICATION DEPARTURES</span>
        <div className="departure-board">
          <div className="departure-head"><span>STATUS</span><span>YOUR NEXT STOP</span></div>
          <div><b>01</b><span>PREPARING</span><i>READY</i></div>
          <div><b>02</b><span>SUBMITTED</span><i>IN REVIEW</i></div>
          <div><b>03</b><span>DEFECTED</span><i>TAKE ACTION</i></div>
        </div>
        <span className="hero-visual-stamp">06 / EVERY APPLICATION HAS A NEXT STEP</span>
      </div>
    );
  }

  if (variant === 'profile') {
    return (
      <div className="page-hero-visual hero-visual-profile" aria-hidden="true">
        <span className="hero-visual-kicker">YOUR STUDENT ID</span>
        <div className="student-pass">
          <div className="student-pass-head"><span>CAMPUSPULSE</span><GraduationCap size={18}/></div>
          <div className="student-pass-avatar"><span><GraduationCap size={31}/></span></div>
          <div className="student-pass-copy"><b>STUDENT PASS</b><small>ACADEMIC PROFILE / LOCAL</small></div>
          <div className="student-pass-barcode"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div>
        </div>
        <span className="hero-visual-stamp">07 / YOUR DETAILS, YOUR CONTROL</span>
      </div>
    );
  }

  return (
    <div className="page-hero-visual hero-visual-helpdesk" aria-hidden="true">
      <span className="hero-visual-kicker">STUDENT HELP DESK</span>
      <div className="helpdesk-bubble"><span>“</span><b>What does this<br/>portal remark mean?</b><small>LET'S BREAK IT DOWN.</small></div>
      <div className="helpdesk-sticker"><CircleHelp size={21}/><span>ASK / CLARIFY / ACT</span></div>
      <span className="hero-visual-stamp">08 / TURN A REMARK INTO A PLAN</span>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  tone = 'blue',
  icon: Icon,
  variant = 'route'
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  tone?: SectionTone;
  icon?: LucideIcon;
  variant?: HeroVariant;
}) {
  return (
    <header className={`page-heading page-hero hero-${variant} hero-tone-${tone}`}>
      <div className="page-heading-copy page-hero-copy">
        <span className="page-eyebrow"><span className="hero-eyebrow-mark">{Icon ? <Icon size={13}/> : <MapPin size={13}/>}</span>{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {action && <div className="page-heading-action">{action}</div>}
      </div>
      <HeroVisual variant={variant}/>
    </header>
  );
}
