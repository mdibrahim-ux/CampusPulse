'use client';

import { useEffect, useState } from 'react';
import { reviewDocumentLocally } from '@/lib/local-document-review';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  FileCheck2,
  FileSearch,
  FileText,
  LoaderCircle,
  LockKeyhole,
  RotateCcw,
  UploadCloud,
} from 'lucide-react';
import { documentOptions } from '@/lib/scholarships';
import { getDocumentChecks, saveDocumentChecks } from '@/lib/storage';
import { SectionHeading } from '@/components/section-heading';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/components/ui/toast';

type Analysis = { analysis: string; notice: string };
const MAX_FILE_BYTES = 8 * 1024 * 1024;

export default function DocumentReviewPage() {
  const { showToast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [consent, setConsent] = useState(false);
  const [purpose, setPurpose] = useState('Scholarship application');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Analysis | null>(null);
  const [readyDocs, setReadyDocs] = useState<string[]>([]);
  const [progress, setProgress] = useState('');

  useEffect(() => {
    const checks = getDocumentChecks();
    setReadyDocs(checks.general || []);
  }, []);

  const toggleReadyDoc = (id: string) => {
    const next = readyDocs.includes(id) ? readyDocs.filter((x) => x !== id) : [...readyDocs, id];
    setReadyDocs(next);
    const all = getDocumentChecks();
    saveDocumentChecks({ ...all, general: next });
    window.dispatchEvent(new Event('campuspulse-documents'));
  };

  const run = async () => {
    if (!file || !consent) return;
    setBusy(true);
    setError('');
    setResult(null);
    try {
      if (file.size > MAX_FILE_BYTES) throw new Error('The selected file exceeds the 8 MB limit.');
      setProgress('Preparing local document review…');
      const data = await reviewDocumentLocally(file, purpose, setProgress);
      setResult(data);
      showToast('Local document review complete', 'success');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong while reviewing the file.');
    } finally {
      setBusy(false);
      setProgress('');
    }
  };

  const clear = () => {
    setFile(null);
    setConsent(false);
    setResult(null);
    setError('');
    setProgress('');
  };

  const readyPct = Math.round((readyDocs.length / documentOptions.length) * 100);

  return (
    <PageTransition>
      <div className="cp-page">
        <SectionHeading
          eyebrow="Document Preparation & Review"
          title="Inspect documents before you submit."
          description="Upload a redacted scan or photo to check legibility, completeness and likely purpose, and track which standard certificates you have ready."
          tone="tertiary"
          icon={FileSearch}
        />

        <div className="doc-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
            <section className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="m3-section-header">
                <div>
                  <span className="m3-eyebrow">01 · Visual Document Review</span>
                  <h2>Upload a redacted copy</h2>
                </div>
                {file && <span className="m3-badge m3-badge-primary">File selected</span>}
              </div>

              <label
                className={`doc-upload-zone ${file ? 'has-file' : ''} ${dragging ? 'dragging' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped) {
                    setFile(dropped);
                    setResult(null);
                    setError('');
                  }
                }}
              >
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    setFile(e.target.files?.[0] || null);
                    setResult(null);
                    setError('');
                  }}
                />
                <span className="doc-upload-icon">
                  {file ? <FileText size={24} /> : <UploadCloud size={24} />}
                </span>
                <b style={{ font: 'var(--sys-type-title-md)' }}>
                  {file ? file.name : 'Drop your file here or browse'}
                </b>
                <small style={{ font: 'var(--sys-type-body-sm)', color: 'var(--sys-color-on-surface-muted)' }}>
                  PDF, JPG, PNG or WEBP · Up to 8 MB · One file per review
                </small>
                {file && (
                  <span className="m3-badge m3-badge-neutral" style={{ marginTop: 4 }}>
                    {(file.size / 1024 / 1024).toFixed(2)} MB · {file.type || 'Document'}
                  </span>
                )}
              </label>

              <label className="m3-field">
                <span className="m3-field-label">What is this document for?</span>
                <select className="m3-select" value={purpose} onChange={(e) => setPurpose(e.target.value)}>
                  <option>Scholarship application</option>
                  <option>Income verification</option>
                  <option>Academic / marksheet verification</option>
                  <option>Caste / community certificate</option>
                  <option>Disability certificate / UDID</option>
                  <option>Admission / bonafide proof</option>
                  <option>Bank proof (redacted copy only)</option>
                  <option>Not sure — identify it for me</option>
                </select>
              </label>

              <div className="m3-notice m3-notice-warning">
                <span className="m3-notice-icon">
                  <AlertTriangle size={17} />
                </span>
                <div className="m3-notice-body">
                  <b>Redact sensitive identifiers first</b>
                  <p>
                    Mask Aadhaar number, OTR, bank account and IFSC, phone number, QR/barcodes and full home address.
                    Keep the document title, issuer, dates and non-sensitive fields readable.
                  </p>
                </div>
              </div>

              <label className="doc-consent">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>
                  I understand this file will be processed locally in this browser using open-source OCR. The document itself is not uploaded to CampusPulse or stored by the website. The OCR engine may download its language model the first time it is used. I have redacted unnecessary personal identifiers.
                </span>
              </label>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="m3-btn m3-btn-primary"
                  disabled={!file || !consent || busy}
                  onClick={run}
                >
                  {busy ? (
                    <>
                      <LoaderCircle size={16} className="cp-spin" /> {progress || 'Reviewing document locally…'}
                    </>
                  ) : (
                    <>
                      Analyse this document <ArrowRight size={16} />
                    </>
                  )}
                </button>
                <button type="button" className="m3-btn m3-btn-text" onClick={clear}>
                  <RotateCcw size={15} /> Clear
                </button>
              </div>

              {busy && progress && <p style={{ font: 'var(--sys-type-body-sm)', color: 'var(--sys-color-on-surface-muted)' }} aria-live="polite">{progress}</p>}

              {error && (
                <div className="m3-notice m3-notice-error" role="alert">
                  <span className="m3-notice-icon">
                    <AlertTriangle size={17} />
                  </span>
                  <div className="m3-notice-body">
                    <b>Could not complete review</b>
                    <p>{error}</p>
                  </div>
                </div>
              )}
            </section>

            {result && (
              <section className="m3-card" aria-live="polite">
                <div className="m3-section-header" style={{ marginBottom: 14 }}>
                  <div>
                    <span className="m3-eyebrow">Local OCR Document Review Result</span>
                    <h2>What the reviewer found</h2>
                    <p>{result.notice}</p>
                  </div>
                  <span className="m3-badge m3-badge-success">
                    <CheckCircle2 size={14} /> Local review complete
                  </span>
                </div>
                <div className="analysis-body">{result.analysis}</div>
                <p style={{ font: 'var(--sys-type-body-sm)', color: 'var(--sys-color-on-surface-muted)', marginTop: 14 }}>
                  This browser-based review extracts readable text and applies basic document-type and field checks. It cannot authenticate a certificate, validate a QR code with the issuer, verify official records, or guarantee portal acceptance.
                </p>
              </section>
            )}

            {/* Document Readiness Checklist */}
            <section className="m3-card">
              <div className="m3-section-header">
                <div>
                  <span className="m3-eyebrow">02 · Personal Document Checklist</span>
                  <h2>Track your standard documents</h2>
                  <p>Mark the certificates you already have ready. Your progress syncs with the Overview screen.</p>
                </div>
                <span className="m3-badge m3-badge-primary">
                  {readyDocs.length}/{documentOptions.length} ready ({readyPct}%)
                </span>
              </div>

              <div className="m3-progress" style={{ marginTop: 14 }}>
                <div className="m3-progress-fill" style={{ width: `${readyPct}%` }} />
              </div>

              <div className="el-doc-checklist" style={{ marginTop: 18 }}>
                {documentOptions.map((doc) => {
                  const checked = readyDocs.includes(doc.id);
                  return (
                    <label key={doc.id} className={`el-doc-option ${checked ? 'checked' : ''}`}>
                      <input type="checkbox" checked={checked} onChange={() => toggleReadyDoc(doc.id)} />
                      <span className="el-doc-box" aria-hidden="true">
                        <Check size={13} strokeWidth={2.6} />
                      </span>
                      <span>
                        <b style={{ display: 'block', font: 'var(--sys-type-label-lg)' }}>{doc.label}</b>
                        <small style={{ display: 'block', font: 'var(--sys-type-body-sm)', color: 'var(--sys-color-on-surface-muted)', marginTop: 2 }}>
                          {doc.detail}
                        </small>
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          <aside className="detail-aside-sticky">
            <div className="m3-card">
              <span className="m3-eyebrow">What You Get Back</span>
              <h3 style={{ font: 'var(--sys-type-title-lg)', marginTop: 6 }}>Clear, actionable checks</h3>
              <ol className="detail-criteria-list">
                <li>
                  <span className="detail-step-num">01</span>
                  <div>
                    <b style={{ display: 'block', font: 'var(--sys-type-label-lg)' }}>Identify</b>
                    <small style={{ color: 'var(--sys-color-on-surface-muted)' }}>Likely document type from extracted text.</small>
                  </div>
                </li>
                <li>
                  <span className="detail-step-num">02</span>
                  <div>
                    <b style={{ display: 'block', font: 'var(--sys-type-label-lg)' }}>Explain</b>
                    <small style={{ color: 'var(--sys-color-on-surface-muted)' }}>Why scholarship portals commonly request it.</small>
                  </div>
                </li>
                <li>
                  <span className="detail-step-num">03</span>
                  <div>
                    <b style={{ display: 'block', font: 'var(--sys-type-label-lg)' }}>Inspect</b>
                    <small style={{ color: 'var(--sys-color-on-surface-muted)' }}>Checks extracted text, key terms and possible missing fields.</small>
                  </div>
                </li>
                <li>
                  <span className="detail-step-num">04</span>
                  <div>
                    <b style={{ display: 'block', font: 'var(--sys-type-label-lg)' }}>Next steps</b>
                    <small style={{ color: 'var(--sys-color-on-surface-muted)' }}>How to request a corrected copy from the issuer.</small>
                  </div>
                </li>
              </ol>
            </div>

            <div className="m3-notice">
              <span className="m3-notice-icon">
                <LockKeyhole size={17} />
              </span>
              <div className="m3-notice-body">
                <b>Local document processing</b>
                <p>Your document is processed in this browser. It is not uploaded to CampusPulse or saved to a server.</p>
              </div>
            </div>

            <div className="m3-notice">
              <span className="m3-notice-icon">
                <FileCheck2 size={17} />
              </span>
              <div className="m3-notice-body">
                <b>Open-source OCR · No API key</b>
                <p>Tesseract.js and PDF.js run in the browser. The document-review feature does not require an OpenAI key or paid AI API.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </PageTransition>
  );
}