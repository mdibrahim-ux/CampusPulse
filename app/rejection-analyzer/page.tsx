'use client';

import { useState, type FormEvent } from 'react';
import { analyseRejectionLocally } from '@/lib/local-rejection-analysis';
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  ExternalLink,
  Info,
  LoaderCircle,
  ShieldCheck,
} from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/components/ui/toast';

export default function RejectionAnalyzerPage() {
  const { showToast } = useToast();
  const [scheme, setScheme] = useState('');
  const [status, setStatus] = useState('Defected / returned for correction');
  const [stage, setStage] = useState('Institute verification');
  const [reason, setReason] = useState('');
  const [documentContext, setDocumentContext] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setAnalysis('');
    try {
      const report = analyseRejectionLocally({
        scheme,
        status,
        stage,
        reason,
        documentContext,
      });
      setAnalysis(report);
      showToast('Local guidance ready', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not prepare guidance for this remark.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageTransition>
      <div className="cp-page">
        <SectionHeading
          eyebrow="Rejection & Defect Analysis"
          title="Understand a portal remark and plan your next step."
          description="Paste the exact status and remark shown on your scholarship portal. CampusPulse explains it in plain language, separates document defects from eligibility rules, and drafts questions for your nodal officer."
          tone="tertiary"
          icon={AlertTriangle}
        />

        <div className="m3-notice m3-notice-warning">
          <span className="m3-notice-icon">
            <Info size={18} />
          </span>
          <div className="m3-notice-body">
            <b>Defected vs. Rejected — know the difference</b>
            <p>
              Under the published NSP Standard Operating Procedures, a <strong>Defected</strong> application is returned
              to the student to correct and resubmit for reverification. A <strong>Rejected</strong> record is not
              automatically reopened by editing a file.
            </p>
            <a
              href="https://scholarships.gov.in/public/FAQ/NSP_SOP.pdf"
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                marginTop: 8,
                font: 'var(--sys-type-label-md)',
                color: 'var(--sys-color-on-warning-container)',
                textDecoration: 'underline',
              }}
            >
              Read official NSP SOP <ExternalLink size={13} />
            </a>
          </div>
        </div>

        <div className="m3-notice" style={{ marginBottom: 20 }}>
          <span className="m3-notice-icon"><ShieldCheck size={17} /></span>
          <div className="m3-notice-body">
            <b>Free, local guidance — no API key required</b>
            <p>Your remark is analysed in this browser with open-source, rule-based checks. It is not sent to an AI provider or stored by CampusPulse. This is guidance, not an official scholarship decision.</p>
          </div>
        </div>

        <div className="doc-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
            <form className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }} onSubmit={submit}>
              <div>
                <span className="m3-eyebrow">01 · Portal Remark</span>
                <h2 style={{ font: 'var(--sys-type-headline-md)', marginTop: 4 }}>Tell us what the portal shows</h2>
              </div>

              <label className="m3-field">
                <span className="m3-field-label">Scholarship / scheme name <small>optional</small></span>
                <input
                  className="m3-input"
                  value={scheme}
                  onChange={(e) => setScheme(e.target.value)}
                  placeholder="e.g. Post Matric Scholarship for SC Students"
                />
              </label>

              <div className="el-fields-grid" style={{ marginTop: 0 }}>
                <label className="m3-field">
                  <span className="m3-field-label">Portal status</span>
                  <select className="m3-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option>Defected / returned for correction</option>
                    <option>Rejected</option>
                    <option>Marked as fake</option>
                    <option>Pending / put on hold</option>
                    <option>Not sure</option>
                  </select>
                </label>

                <label className="m3-field">
                  <span className="m3-field-label">Verification stage</span>
                  <select className="m3-select" value={stage} onChange={(e) => setStage(e.target.value)}>
                    <option>Institute verification</option>
                    <option>District / State verification</option>
                    <option>Ministry verification</option>
                    <option>Bank / PFMS validation</option>
                    <option>Payment / disbursement</option>
                    <option>Unknown</option>
                  </select>
                </label>
              </div>

              <label className="m3-field">
                <span className="m3-field-label">Exact reason shown on the portal</span>
                <textarea
                  className="m3-textarea"
                  rows={5}
                  required
                  minLength={8}
                  maxLength={5000}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Paste the exact remark. Remove your application ID, OTR, Aadhaar and personal numbers first."
                />
                <span className="m3-field-hint">
                  {reason.length}/5000 characters · Never include passwords, OTPs, or application identifiers.
                </span>
              </label>

              <label className="m3-field">
                <span className="m3-field-label">Additional context <small>optional</small></span>
                <textarea
                  className="m3-textarea"
                  rows={3}
                  maxLength={1000}
                  value={documentContext}
                  onChange={(e) => setDocumentContext(e.target.value)}
                  placeholder="e.g. Income certificate was issued by the Tahsildar, but the portal says certificate mismatch."
                />
              </label>

              <div>
                <button
                  className="m3-btn m3-btn-primary"
                  disabled={busy || reason.trim().length < 8}
                  type="submit"
                >
                  {busy ? (
                    <>
                      <LoaderCircle size={16} className="cp-spin" /> Checking the remark locally…
                    </>
                  ) : (
                    <>
                      Analyse rejection reason <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>

              {error && (
                <div className="m3-notice m3-notice-error" role="alert">
                  <span className="m3-notice-icon"><AlertTriangle size={17} /></span>
                  <div className="m3-notice-body">
                    <b>Could not analyse remark</b>
                    <p>{error}</p>
                  </div>
                </div>
              )}
            </form>

            {analysis && (
              <section className="m3-card" aria-live="polite">
                <div className="m3-section-header" style={{ marginBottom: 14 }}>
                  <div>
                    <span className="m3-eyebrow">Rule-based Guidance</span>
                    <h2>Next steps, explained</h2>
                  </div>
                  <span className="m3-badge m3-badge-success">
                    <ClipboardList size={14} /> Local checks complete
                  </span>
                </div>
                <div className="analysis-body">{analysis}</div>
                <p style={{ font: 'var(--sys-type-body-sm)', color: 'var(--sys-color-on-surface-muted)', marginTop: 14 }}>
                  Use this report to prepare for a conversation with your institute or state nodal officer. Never alter
                  or fabricate an official certificate yourself.
                </p>
              </section>
            )}
          </div>

          <aside className="detail-aside-sticky">
            <div className="m3-card">
              <span className="m3-eyebrow">What You Receive</span>
              <h3 style={{ font: 'var(--sys-type-title-lg)', marginTop: 6 }}>Calm, practical next steps</h3>
              <ol className="detail-criteria-list">
                <li>
                  <span className="detail-step-num">01</span>
                  <div>
                    <b style={{ display: 'block', font: 'var(--sys-type-label-lg)' }}>Plain-language meaning</b>
                    <small style={{ color: 'var(--sys-color-on-surface-muted)' }}>Decodes official portal jargon clearly.</small>
                  </div>
                </li>
                <li>
                  <span className="detail-step-num">02</span>
                  <div>
                    <b style={{ display: 'block', font: 'var(--sys-type-label-lg)' }}>Issue classification</b>
                    <small style={{ color: 'var(--sys-color-on-surface-muted)' }}>Separates document issues from eligibility rules.</small>
                  </div>
                </li>
                <li>
                  <span className="detail-step-num">03</span>
                  <div>
                    <b style={{ display: 'block', font: 'var(--sys-type-label-lg)' }}>Corrective steps</b>
                    <small style={{ color: 'var(--sys-color-on-surface-muted)' }}>Identifies which authority can issue a fix.</small>
                  </div>
                </li>
                <li>
                  <span className="detail-step-num">04</span>
                  <div>
                    <b style={{ display: 'block', font: 'var(--sys-type-label-lg)' }}>Questions to ask</b>
                    <small style={{ color: 'var(--sys-color-on-surface-muted)' }}>Concise talking points for your nodal officer.</small>
                  </div>
                </li>
              </ol>
            </div>

            <div className="m3-notice">
              <span className="m3-notice-icon"><ShieldCheck size={17} /></span>
              <div className="m3-notice-body">
                <b>No guarantee of reversal</b>
                <p>The official portal and awarding authority control corrections, appeals and final decisions.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </PageTransition>
  );
}