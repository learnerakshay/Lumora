import React, { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, CircleAlert, Copy, Mail, ShieldAlert } from 'lucide-react';
import { Breadcrumbs, PublicLayout } from '../components/public/PublicLayout';
import {
  BLANK_REPORT,
  buildMarkdownReport,
  buildReportText,
  CATEGORIES,
  FIELD_LIMITS,
  LONG_REPORT_BODY,
  MAILTO_SAFE_LENGTH,
  reportErrors,
  reportSubject,
  type BugReport,
  type Category,
} from '../lib/bug-report';
import { buildSupportMailto } from '../lib/support-config';

type Copied = 'no' | 'yes' | 'failed';

/** A real click on a mailto link: the visitor's mail app opens a draft, and nothing is sent. */
function openDraft(href: string) {
  const link = document.createElement('a');
  link.href = href;
  link.click();
}

export function ReportBugPage() {
  const [form, setForm] = useState<BugReport>(BLANK_REPORT);
  const [errors, setErrors] = useState<ReturnType<typeof reportErrors>>({});
  const [draft, setDraft] = useState<{ href: string; text: string; long: boolean } | null>(null);
  const [copied, setCopied] = useState<Copied>('no');
  // Held here, not in the DOM, so the section is still open after previewing the draft and coming back.
  const [moreOpen, setMoreOpen] = useState(false);
  const reportRef = useRef<HTMLPreElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (draft) resultRef.current?.focus();
  }, [draft]);

  // Select the text so copying by hand is one keystroke away. An effect: the form view renders it only now.
  useEffect(() => {
    if (copied === 'failed' && reportRef.current) window.getSelection()?.selectAllChildren(reportRef.current);
  }, [copied]);

  const update = <K extends keyof BugReport>(key: K, value: BugReport[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setCopied('no');
  };

  const valid = () => {
    const next = reportErrors(form);
    setErrors(next);
    (next.title ? titleRef : next.description ? descriptionRef : null)?.current?.focus();
    return Object.keys(next).length === 0;
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!valid()) return;
    const reportText = buildReportText(form);
    const subject = reportSubject(form);
    const full = buildSupportMailto(subject, reportText);
    const long = full.length > MAILTO_SAFE_LENGTH;
    const href = long ? buildSupportMailto(subject, LONG_REPORT_BODY) : full;
    setCopied('no');
    setDraft({ href, text: reportText, long });
    openDraft(href);
  };

  const field = (key: keyof typeof FIELD_LIMITS) => ({
    id: `bug-${key}`,
    className: 'lp-input',
    maxLength: FIELD_LIMITS[key],
    value: form[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update(key, event.target.value),
  });
  const invalid = (key: 'title' | 'description') => ({
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `bug-${key}-error` : undefined,
    'aria-required': true,
  });
  const problem = (key: 'title' | 'description') =>
    errors[key] && (
      <p id={`bug-${key}-error`} className="lp-error">
        <CircleAlert size={15} aria-hidden="true" />
        {errors[key]}
      </p>
    );
  const copyStatus = (
    <p className={copied === 'failed' ? 'lp-error' : 'lp-hint'} role="status">
      {copied === 'yes' && 'Copied to your clipboard.'}
      {copied === 'failed' && 'Your browser blocked copying. The report is selected below; copy it by hand.'}
    </p>
  );

  return (
    <PublicLayout
      title="Report a bug — Lumora"
      description="Prepare a structured bug report about Lumora and open it as an email draft."
      path="/report-bug"
    >
      <div className="lp-page lp-page--narrow">
        <Breadcrumbs trail={[{ label: 'Help and support', to: '/contact' }, { label: 'Report a bug' }]} />

        <header className="lp-head">
          <h1 className="lp-h1">
            Tell us what <em className="mn-em">broke.</em>
          </h1>
          <p className="lp-lead">
            Describe what happened. We’ll prepare an email draft you can review and send. This is not a ticket system:
            nothing leaves your device until you send it.
          </p>
          <p className="lp-hint">
            <Link to="/contact" className="lp-link lp-back">
              <ArrowLeft size={14} aria-hidden="true" /> Back to Contact
            </Link>
          </p>
        </header>

        {draft ? (
          <div className="lp-panel lp-stack">
            <h2 ref={resultRef} tabIndex={-1} className="lp-h2">Your email draft is ready to check</h2>
            <p>
              {draft.long
                ? 'This report is too long for an email link, so the draft has only the subject. Copy the report and paste it into that message.'
                : 'Your email app should have opened a message to Lumora Support. Nothing has been sent: check it and send it from there.'}{' '}
              If no app opened, copy the report and paste it into a new message.
            </p>
            <pre ref={reportRef} className="lp-report" tabIndex={0} aria-label="Prepared report">{draft.text}</pre>
            {copyStatus}
            <div className="lp-row">
              <button type="button" className="mn-btn mn-btn--primary" onClick={() => void copy(draft.text)}>
                {copied === 'yes' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
                Copy report
              </button>
              <a href={draft.href} className="mn-btn mn-btn--secondary">
                <Mail size={17} aria-hidden="true" />
                Open the draft again
              </a>
              <button type="button" className="mn-btn mn-btn--secondary" onClick={() => setDraft(null)}>Edit report</button>
              <button
                type="button"
                className="mn-btn mn-btn--secondary"
                onClick={() => {
                  setForm(BLANK_REPORT);
                  setErrors({});
                  setCopied('no');
                  setDraft(null);
                }}
              >
                Start a new report
              </button>
            </div>
          </div>
        ) : (
          <div className="lp-panel">
            <p className="lp-notice">
              <ShieldAlert size={18} aria-hidden="true" />
              Leave out passwords, API keys, card or payment numbers and the contents of private documents.
            </p>
            <form className="lp-form" onSubmit={submit} noValidate>
              <fieldset>
                <legend>What happened?</legend>
                <div className="lp-field">
                  <label htmlFor="bug-category">Category</label>
                  <select id="bug-category" className="lp-input" value={form.category} onChange={(event) => update('category', event.target.value as Category)}>
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                <div className="lp-field">
                  <label htmlFor="bug-title">Short title</label>
                  <input ref={titleRef} {...field('title')} {...invalid('title')} placeholder="e.g. Citation missing timestamp on a YouTube source" />
                  {problem('title')}
                </div>
                <div className="lp-field">
                  <label htmlFor="bug-description">Description</label>
                  <textarea ref={descriptionRef} {...field('description')} {...invalid('description')} rows={5} />
                  {problem('description')}
                </div>
              </fieldset>

              <details className="lp-more lp-more--form" open={moreOpen} onToggle={(event) => setMoreOpen(event.currentTarget.open)}>
                <summary>Add steps to reproduce (optional)</summary>
              <fieldset>
                <legend className="sr-only">Steps to reproduce, expected and actual result</legend>
                <div className="lp-field">
                  <label htmlFor="bug-stepsToReproduce">Steps to reproduce</label>
                  <textarea {...field('stepsToReproduce')} rows={4} placeholder={'1. Go to…\n2. Click…\n3. See…'} />
                </div>
                <div className="lp-pair">
                  <div className="lp-field">
                    <label htmlFor="bug-expectedBehavior">What you expected</label>
                    <textarea {...field('expectedBehavior')} rows={3} />
                  </div>
                  <div className="lp-field">
                    <label htmlFor="bug-actualBehavior">What you got</label>
                    <textarea {...field('actualBehavior')} rows={3} />
                  </div>
                </div>
                <div className="lp-field">
                  <label htmlFor="bug-pageContext">Page or feature</label>
                  <input {...field('pageContext')} placeholder="e.g. Workspace chat, or Learning Path" />
                </div>
              </fieldset>
              </details>

              <div className="lp-stack">
                <div className="lp-row">
                  <button type="submit" className="mn-btn mn-btn--primary">
                    <Mail size={17} aria-hidden="true" />
                    Prepare email draft
                  </button>
                  <button type="button" className="mn-btn mn-btn--secondary" onClick={() => valid() && void copy(buildMarkdownReport(form))}>
                    <Copy size={17} aria-hidden="true" />
                    Copy as Markdown
                  </button>
                </div>
                {copyStatus}
                {copied === 'failed' && <pre ref={reportRef} className="lp-report" tabIndex={0} aria-label="Report to copy">{buildMarkdownReport(form)}</pre>}
              </div>
            </form>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
