'use client';

import { useEffect, useMemo, useState } from 'react';
import { Building2, ExternalLink, Globe2, MapPin, RefreshCw, ShieldCheck } from 'lucide-react';

type Props = { schemeId: string; schemeName: string; provider: string; category: string };
type OfficerSource = {
  id: string;
  label: string;
  url: string;
  reachable?: boolean | null;
  publishedUpdate?: string | null;
  note?: string;
};
type OfficerSourceSnapshot = {
  checkedAt?: string | null;
  sources?: OfficerSource[];
};

const schemeWiseUrl = 'https://scholarships.gov.in/nodelOfficerDetails';
const districtWiseUrl = 'https://scholarships.gov.in/districtNodelOfficerDetails';

function departmentFor(id: string, provider: string, category: string) {
  if (id.includes('top-class-sc')) return 'Social Justice & Scheduled Caste Welfare Department';
  if (id.includes('depwd')) return 'Department for Empowerment of Persons with Disabilities';
  if (id.includes('saksham') || id.includes('pragati') || provider.includes('AICTE')) {
    return 'AICTE scholarship nodal channel / institute nodal officer';
  }
  if (id.includes('pm-usp-csss')) return 'Higher Education Department / institute scholarship nodal officer';
  if (id.includes('minority')) return 'Minority Welfare Department';
  if (category.toLowerCase().includes('merit')) return 'State or district scholarship nodal office';
  return 'District scholarship nodal office';
}

export function ScholarshipOfficeFinder({ schemeId, schemeName, provider, category }: Props) {
  const [city, setCity] = useState('Bengaluru');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('Karnataka');
  const [snapshot, setSnapshot] = useState<OfficerSourceSnapshot | null>(null);
  const [loading, setLoading] = useState(false);

  const department = departmentFor(schemeId, provider, category);
  const query = `${department}, ${district ? `${district}, ` : ''}${city}, ${state}, India`;
  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
  const searchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  const lastChecked = useMemo(
    () =>
      snapshot?.checkedAt
        ? new Date(snapshot.checkedAt).toLocaleString('en-IN')
        : 'No scheduled source check recorded yet',
    [snapshot]
  );

  const refresh = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/data/officer-source-status.json?refresh=${Date.now()}`, {
        cache: 'no-store',
      });
      if (response.ok) setSnapshot(await response.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <section className="m3-card" id="scheme-offices">
      <div className="m3-section-header">
        <div>
          <span className="m3-eyebrow">
            <MapPin size={13} aria-hidden="true" /> Local Support &amp; Official Contacts
          </span>
          <h2>Find the right scholarship office</h2>
          <p>
            Enter your city or district to search for the responsible department, and use the live NSP directory for the
            officer currently assigned to this scheme.
          </p>
        </div>
        <button type="button" className="m3-btn m3-btn-tonal-neutral m3-btn-sm" onClick={refresh} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'cp-spin' : ''} />
          Check latest snapshot
        </button>
      </div>

      <div className="office-inputs">
        <label className="m3-field">
          <span className="m3-field-label">City</span>
          <input className="m3-input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Bengaluru" />
        </label>
        <label className="m3-field">
          <span className="m3-field-label">District</span>
          <input
            className="m3-input"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="e.g. Bengaluru Urban"
          />
        </label>
        <label className="m3-field">
          <span className="m3-field-label">State</span>
          <input className="m3-input" value={state} onChange={(e) => setState(e.target.value)} placeholder="State" />
        </label>
      </div>

      <div className="office-grid">
        <div className="office-map-box">
          <iframe
            title={`Map search for ${department} in ${city}`}
            src={mapUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a href={searchUrl} target="_blank" rel="noreferrer" className="m3-btn m3-btn-outlined m3-btn-sm">
            Open directions in Google Maps <ExternalLink size={14} />
          </a>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="m3-card m3-card-tonal" style={{ padding: 18 }}>
            <span className="m3-badge m3-badge-primary">{department}</span>
            <h3 style={{ font: 'var(--sys-type-title-md)', marginTop: 10 }}>{schemeName}</h3>
            <p style={{ font: 'var(--sys-type-body-sm)', marginTop: 6 }}>
              Start with your college scholarship nodal officer. If your application is at district or state
              verification, look up the current officer in the official NSP directory below.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
              <a className="m3-btn m3-btn-primary m3-btn-sm" href={schemeWiseUrl} target="_blank" rel="noreferrer">
                <Building2 size={14} /> Scheme-wise officers <ExternalLink size={13} />
              </a>
              <a className="m3-btn m3-btn-outlined m3-btn-sm" href={districtWiseUrl} target="_blank" rel="noreferrer">
                <Globe2 size={14} /> District-wise officers <ExternalLink size={13} />
              </a>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span className="m3-eyebrow">
                <ShieldCheck size={13} /> Official source status
              </span>
              <small style={{ font: 'var(--sys-type-label-sm)', color: 'var(--sys-color-on-surface-muted)' }}>
                {lastChecked}
              </small>
            </div>
            {snapshot?.sources?.map((source) => (
              <div className="office-source-row" key={source.id}>
                <span className={`office-status-dot ${source.reachable === false ? 'down' : ''}`} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ display: 'block', font: 'var(--sys-type-label-md)' }}>{source.label}</b>
                  <small style={{ display: 'block', font: 'var(--sys-type-label-sm)', color: 'var(--sys-color-on-surface-muted)' }}>
                    {source.publishedUpdate
                      ? `Portal updated: ${source.publishedUpdate}`
                      : source.note || 'Availability checked'}
                  </small>
                </div>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="m3-btn m3-btn-icon"
                  aria-label={`Open ${source.label}`}
                >
                  <ExternalLink size={14} />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p style={{ font: 'var(--sys-type-body-sm)', color: 'var(--sys-color-on-surface-muted)', marginTop: 16 }}>
        Officer names, roles, phone numbers and emails are served only on the official live NSP directory. The map shows
        a department search, not an official office register—confirm the current address before visiting.
      </p>
    </section>
  );
}
