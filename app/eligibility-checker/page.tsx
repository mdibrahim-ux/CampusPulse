'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  Info,
  RotateCcw,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  assessScholarships,
  documentOptions,
  emptyStudentFacts,
  type DocumentId,
  type StudentFacts,
} from '@/lib/scholarships';
import { SectionHeading } from '@/components/section-heading';
import { SaveSchemeButton } from '@/components/save-scheme-button';
import { PageTransition } from '@/components/ui/page-transition';

const steps = [
  { number: '01', label: 'Studies', description: 'Course & admission', icon: GraduationCap },
  { number: '02', label: 'Household', description: 'Income & category', icon: Wallet },
  { number: '03', label: 'Conditions', description: 'Scheme-specific rules', icon: ShieldCheck },
  { number: '04', label: 'Documents', description: 'What you have ready', icon: FileCheck2 },
];

export default function EligibilityCheckerPage() {
  const reduced = useReducedMotion();
  const [facts, setFacts] = useState<StudentFacts>(emptyStudentFacts);
  const [docs, setDocs] = useState<DocumentId[]>([]);
  const [step, setStep] = useState(0);
  const [stepError, setStepError] = useState('');
  const [showResults, setShowResults] = useState(false);

  const update = (key: keyof StudentFacts, value: string) => {
    setFacts((prev) => ({ ...prev, [key]: value }));
    setShowResults(false);
    setStepError('');
  };

  const toggleDoc = (id: DocumentId) => {
    setDocs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setShowResults(false);
  };

  const results = useMemo(() => assessScholarships(facts, docs), [facts, docs]);
  const potential = results.filter((r) => r.status === 'Potential match');
  const close = results.filter((r) => r.status === 'Needs more information');
  const no = results.filter((r) => r.status === 'Not a match');

  const next = () => {
    if (step === 0 && (!facts.studyLevel || !facts.courseMode)) {
      setStepError('Please choose both your current study level and course mode to continue.');
      return;
    }
    setStepError('');
    setStep(Math.min(3, step + 1));
  };

  const back = () => {
    setStepError('');
    setStep(Math.max(0, step - 1));
  };

  const reset = () => {
    setFacts(emptyStudentFacts);
    setDocs([]);
    setStep(0);
    setStepError('');
    setShowResults(false);
  };

  return (
    <PageTransition>
      <div className="cp-page">
        <SectionHeading
          eyebrow="Eligibility Assessment"
          title="Check which schemes fit your profile."
          description="A guided 4-step comparison against published scholarship rules. Skip anything you are unsure about—unanswered fields are flagged for verification rather than rejected."
          tone="secondary"
          icon={ShieldCheck}
        />

        <div className="m3-notice">
          <span className="m3-notice-icon">
            <ShieldCheck size={18} />
          </span>
          <div className="m3-notice-body">
            <b>Private to this browser</b>
            <p>
              Your answers stay on your device. This checker never submits an application or asks for Aadhaar, OTR, or
              bank account numbers.
            </p>
          </div>
        </div>

        <div className="el-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
            <section className="m3-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <span className="m3-eyebrow">Step {step + 1} of 4</span>
                  <h2 style={{ font: 'var(--sys-type-headline-md)', marginTop: 4 }}>{steps[step].label}</h2>
                </div>
                <span className="m3-badge m3-badge-primary">{(step + 1) * 25}% complete</span>
              </div>

              <div className="m3-progress" style={{ marginTop: 14 }}>
                <div className="m3-progress-fill" style={{ width: `${(step + 1) * 25}%` }} />
              </div>

              <nav className="el-stepper" aria-label="Eligibility steps">
                {steps.map((item, index) => {
                  const Icon = item.icon;
                  const active = index === step;
                  const complete = index < step;
                  return (
                    <button
                      type="button"
                      key={item.number}
                      className={`el-step-btn ${active ? 'active' : ''} ${complete ? 'complete' : ''}`}
                      onClick={() => {
                        if (index <= step) {
                          setStep(index);
                          setStepError('');
                        }
                      }}
                      disabled={index > step}
                      aria-current={active ? 'step' : undefined}
                    >
                      <span className="el-step-circle">{complete ? <Check size={14} /> : <Icon size={14} />}</span>
                      <span style={{ minWidth: 0 }}>
                        <b style={{ display: 'block', font: 'var(--sys-type-label-md)' }}>{item.label}</b>
                        <small style={{ display: 'block', font: 'var(--sys-type-label-sm)', opacity: 0.78 }}>
                          {item.description}
                        </small>
                      </span>
                    </button>
                  );
                })}
              </nav>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  if (step === 3) setShowResults(true);
                }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={step}
                    initial={reduced ? { opacity: 1 } : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduced ? { opacity: 1 } : { opacity: 0, x: -10 }}
                    transition={reduced ? { duration: 0.01 } : { duration: 0.18, ease: [0.2, 0, 0, 1] }}
                  >
                    {step === 0 && (
                      <div className="el-fields-grid">
                        <label className="m3-field">
                          <span className="m3-field-label">Current study level</span>
                          <select
                            className="m3-select"
                            required
                            value={facts.studyLevel}
                            onChange={(e) => update('studyLevel', e.target.value)}
                          >
                            <option value="">Select your level</option>
                            {['Class 11 / 12', 'Diploma', 'Undergraduate', 'Postgraduate', 'Research', 'Other'].map((x) => (
                              <option key={x}>{x}</option>
                            ))}
                          </select>
                        </label>

                        <label className="m3-field">
                          <span className="m3-field-label">Course mode</span>
                          <select
                            className="m3-select"
                            required
                            value={facts.courseMode}
                            onChange={(e) => update('courseMode', e.target.value)}
                          >
                            <option value="">Select course mode</option>
                            {['Regular / full-time', 'Distance / correspondence', 'Open university', 'Unknown'].map((x) => (
                              <option key={x}>{x}</option>
                            ))}
                          </select>
                        </label>

                        <label className="m3-field">
                          <span className="m3-field-label">Technical or AICTE-related course?</span>
                          <select
                            className="m3-select"
                            value={facts.technicalCourse}
                            onChange={(e) => update('technicalCourse', e.target.value)}
                          >
                            <option value="unknown">Not sure / skip</option>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                          </select>
                        </label>

                        <label className="m3-field">
                          <span className="m3-field-label">AICTE-approved institution?</span>
                          <select
                            className="m3-select"
                            value={facts.aicteApproved}
                            onChange={(e) => update('aicteApproved', e.target.value)}
                          >
                            <option value="unknown">Not sure / skip</option>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                          </select>
                        </label>

                        <label className="m3-field prof-field-full">
                          <span className="m3-field-label">Admission stage</span>
                          <select
                            className="m3-select"
                            value={facts.admissionStage}
                            onChange={(e) => update('admissionStage', e.target.value)}
                          >
                            <option value="">Not sure / not answered</option>
                            {['First year', 'Second year through lateral entry', 'Later year / other', 'Unknown'].map((x) => (
                              <option key={x}>{x}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                    )}

                    {step === 1 && (
                      <>
                        <div className="el-fields-grid">
                          <label className="m3-field">
                            <span className="m3-field-label">Annual family income (₹)</span>
                            <input
                              className="m3-input"
                              inputMode="numeric"
                              type="number"
                              min="0"
                              placeholder="Example: 250000"
                              value={facts.familyIncome}
                              onChange={(e) => update('familyIncome', e.target.value)}
                            />
                            <span className="m3-field-hint">Approximate figure; your official income certificate is authoritative.</span>
                          </label>

                          <label className="m3-field">
                            <span className="m3-field-label">Gender <small>optional</small></span>
                            <select
                              className="m3-select"
                              value={facts.gender}
                              onChange={(e) => update('gender', e.target.value)}
                            >
                              <option value="">Prefer not to answer</option>
                              <option>Female</option>
                              <option>Male</option>
                              <option>Prefer not to say</option>
                            </select>
                          </label>

                          <label className="m3-field">
                            <span className="m3-field-label">Community category <small>optional</small></span>
                            <select
                              className="m3-select"
                              value={facts.category}
                              onChange={(e) => update('category', e.target.value)}
                            >
                              <option value="">Prefer not to answer</option>
                              {['SC', 'ST', 'OBC', 'EWS', 'General', 'Other'].map((x) => (
                                <option key={x}>{x}</option>
                              ))}
                            </select>
                          </label>

                          <label className="m3-field">
                            <span className="m3-field-label">Girl children in family <small>optional</small></span>
                            <input
                              className="m3-input"
                              inputMode="numeric"
                              type="number"
                              min="0"
                              max="20"
                              placeholder="Used for AICTE Pragati"
                              value={facts.girlsInFamily}
                              onChange={(e) => update('girlsInFamily', e.target.value)}
                            />
                          </label>

                          <label className="m3-field prof-field-full">
                            <span className="m3-field-label">Benchmark disability percentage <small>optional</small></span>
                            <input
                              className="m3-input"
                              inputMode="numeric"
                              type="number"
                              min="0"
                              max="100"
                              placeholder="Leave blank if not applicable"
                              value={facts.disabilityPercent}
                              onChange={(e) => update('disabilityPercent', e.target.value)}
                            />
                          </label>
                        </div>
                        <div className="m3-notice" style={{ marginTop: 16 }}>
                          <span className="m3-notice-icon"><Info size={16} /></span>
                          <div className="m3-notice-body">
                            <p>Skip any field you prefer not to share. Unanswered items show as “Needs more information”, never as a failure.</p>
                          </div>
                        </div>
                      </>
                    )}

                    {step === 2 && (
                      <div className="el-fields-grid">
                        <label className="m3-field">
                          <span className="m3-field-label">Class 12 board percentile above 80th?</span>
                          <select
                            className="m3-select"
                            value={facts.above80Percentile}
                            onChange={(e) => update('above80Percentile', e.target.value)}
                          >
                            <option value="unknown">Not sure / skip</option>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                          </select>
                        </label>

                        <label className="m3-field">
                          <span className="m3-field-label">Took a gap year after Class 12?</span>
                          <select
                            className="m3-select"
                            value={facts.gapAfterClass12}
                            onChange={(e) => update('gapAfterClass12', e.target.value)}
                          >
                            <option value="unknown">Not sure / skip</option>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                          </select>
                        </label>

                        <label className="m3-field">
                          <span className="m3-field-label">Receiving another scholarship or fee reimbursement?</span>
                          <select
                            className="m3-select"
                            value={facts.receivesOtherScholarship}
                            onChange={(e) => update('receivesOtherScholarship', e.target.value)}
                          >
                            <option value="unknown">Not sure / skip</option>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                          </select>
                        </label>

                        <label className="m3-field">
                          <span className="m3-field-label">Institution on Ministry&apos;s notified list?</span>
                          <select
                            className="m3-select"
                            value={facts.notifiedInstitution}
                            onChange={(e) => update('notifiedInstitution', e.target.value)}
                          >
                            <option value="unknown">Not sure / not checked</option>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                          </select>
                        </label>

                        <label className="m3-field prof-field-full">
                          <span className="m3-field-label">Indian citizen?</span>
                          <select
                            className="m3-select"
                            value={facts.indianCitizen}
                            onChange={(e) => update('indianCitizen', e.target.value)}
                          >
                            <option value="unknown">Not sure / skip</option>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                          </select>
                        </label>
                      </div>
                    )}

                    {step === 3 && (
                      <div style={{ marginTop: 18 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                          <p style={{ font: 'var(--sys-type-body-sm)' }}>
                            Tick the documents you already have. Missing documents are shown as preparation tasks, not ineligibility.
                          </p>
                          <span className="m3-badge m3-badge-primary">
                            {docs.length} of {documentOptions.length} selected
                          </span>
                        </div>
                        <div className="el-doc-checklist">
                          {documentOptions.map((doc) => {
                            const checked = docs.includes(doc.id);
                            return (
                              <label key={doc.id} className={`el-doc-option ${checked ? 'checked' : ''}`}>
                                <input type="checkbox" checked={checked} onChange={() => toggleDoc(doc.id)} />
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
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {stepError && (
                  <div className="m3-notice m3-notice-error" style={{ marginTop: 16 }} role="alert">
                    <span className="m3-notice-icon"><AlertCircle size={16} /></span>
                    <div className="m3-notice-body"><p>{stepError}</p></div>
                  </div>
                )}

                <div className="el-step-footer">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {step > 0 && (
                      <button type="button" className="m3-btn m3-btn-outlined" onClick={back}>
                        <ArrowLeft size={15} /> Back
                      </button>
                    )}
                    <button type="button" className="m3-btn m3-btn-text" onClick={reset}>
                      <RotateCcw size={14} /> Start over
                    </button>
                  </div>

                  {step < 3 ? (
                    <button type="button" className="m3-btn m3-btn-primary" onClick={next}>
                      Continue <ArrowRight size={16} />
                    </button>
                  ) : (
                    <button type="submit" className="m3-btn m3-btn-primary">
                      Compare scheme rules <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </form>
            </section>

            {showResults && (
              <section className="m3-card" id="results" aria-live="polite">
                <div className="m3-section-header">
                  <div>
                    <span className="m3-eyebrow">Preliminary Assessment</span>
                    <h2>Your scholarship comparison</h2>
                    <p>Based strictly on the answers you entered and published rule snapshots in CampusPulse.</p>
                  </div>
                  <span className="m3-badge m3-badge-success">
                    {potential.length} potential {potential.length === 1 ? 'match' : 'matches'}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 20 }}>
                  {potential.length > 0 && <ResultGroup title="Potential matches" badgeTone="m3-badge-success" results={potential} />}
                  {close.length > 0 && <ResultGroup title="Needs more information" badgeTone="m3-badge-warning" results={close} />}
                  {no.length > 0 && <ResultGroup title="Not a match based on these answers" badgeTone="m3-badge-neutral" results={no} />}
                </div>

                <div className="m3-notice m3-notice-warning" style={{ marginTop: 20 }}>
                  <span className="m3-notice-icon"><AlertCircle size={17} /></span>
                  <div className="m3-notice-body">
                    <b>Preliminary guidance only</b>
                    <p>
                      A potential match is not official approval. Current rules, application windows, institution lists
                      and final awards are determined solely by the official scholarship authority.
                    </p>
                  </div>
                </div>
              </section>
            )}
          </div>

          <aside className="detail-aside-sticky">
            <div className="m3-card">
              <span className="m3-eyebrow">How Assessment Works</span>
              <h3 style={{ font: 'var(--sys-type-title-lg)', marginTop: 6 }}>Rules first, never guesswork</h3>
              <ol className="detail-criteria-list">
                <li>
                  <span className="detail-step-num">01</span>
                  <div>
                    <b style={{ display: 'block', font: 'var(--sys-type-label-lg)' }}>Compare conditions</b>
                    <small style={{ color: 'var(--sys-color-on-surface-muted)' }}>Checks your inputs against published scheme criteria.</small>
                  </div>
                </li>
                <li>
                  <span className="detail-step-num">02</span>
                  <div>
                    <b style={{ display: 'block', font: 'var(--sys-type-label-lg)' }}>Document readiness</b>
                    <small style={{ color: 'var(--sys-color-on-surface-muted)' }}>Lists which documents you have and still need.</small>
                  </div>
                </li>
                <li>
                  <span className="detail-step-num">03</span>
                  <div>
                    <b style={{ display: 'block', font: 'var(--sys-type-label-lg)' }}>Transparent unknowns</b>
                    <small style={{ color: 'var(--sys-color-on-surface-muted)' }}>Skipped fields stay visible so nothing is assumed.</small>
                  </div>
                </li>
              </ol>

              <a
                href="https://scholarships.gov.in/scholarshipEligibility/"
                target="_blank"
                rel="noreferrer"
                className="m3-btn m3-btn-outlined"
                style={{ width: '100%', marginTop: 18 }}
              >
                Official NSP eligibility checker <ExternalLink size={14} />
              </a>
            </div>
          </aside>
        </div>
      </div>
    </PageTransition>
  );
}

function ResultGroup({
  title,
  badgeTone,
  results,
}: {
  title: string;
  badgeTone: string;
  results: ReturnType<typeof assessScholarships>;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <h3 style={{ font: 'var(--sys-type-title-lg)' }}>{title}</h3>
        <span className="m3-badge m3-badge-neutral">
          {results.length} {results.length === 1 ? 'scheme' : 'schemes'}
        </span>
      </div>

      {results.map((r) => {
        const unmet = r.reasons.filter((x) => x.startsWith('Does not meet:'));
        return (
          <article className="el-result-card" key={r.scheme.id}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className={`m3-badge ${badgeTone}`}>{r.status}</span>
                  <span className="m3-badge m3-badge-neutral">
                    {r.matchedCriteria}/{r.totalCriteria} criteria matched
                  </span>
                </div>
                <h4 style={{ font: 'var(--sys-type-title-md)', marginTop: 8 }}>{r.scheme.shortName}</h4>
                <p style={{ font: 'var(--sys-type-body-sm)', marginTop: 4 }}>{r.scheme.summary}</p>
              </div>
              <SaveSchemeButton schemeId={r.scheme.id} schemeTitle={r.scheme.shortName} variant="icon" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              {r.missingAnswers.length > 0 && (
                <div className="srv-benefit-box">
                  <b>Still need to confirm</b>
                  {r.missingAnswers.map((item) => (
                    <div key={item}>• {item}</div>
                  ))}
                </div>
              )}
              {unmet.length > 0 && (
                <div className="srv-benefit-box">
                  <b>Criteria not met</b>
                  {unmet.map((item) => (
                    <div key={item}>• {item.replace('Does not meet: ', '')}</div>
                  ))}
                </div>
              )}
              {r.missingDocuments.length > 0 && (
                <div className="srv-benefit-box">
                  <b>Documents to prepare ({r.missingDocuments.length})</b>
                  {r.missingDocuments.slice(0, 4).map((id) => (
                    <div key={id}>• {documentOptions.find((x) => x.id === id)?.label}</div>
                  ))}
                  {r.missingDocuments.length > 4 && <div>• +{r.missingDocuments.length - 4} more</div>}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <Link href={`/scholarships/${r.scheme.id}`} className="m3-btn m3-btn-tonal m3-btn-sm">
                View scheme details
              </Link>
              <a href={r.scheme.sourceUrl} target="_blank" rel="noreferrer" className="m3-btn m3-btn-text m3-btn-sm">
                Official portal <ExternalLink size={14} />
              </a>
            </div>
          </article>
        );
      })}
    </div>
  );
}
