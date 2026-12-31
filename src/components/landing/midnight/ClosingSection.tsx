import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChartLine, FileText, ListChecks } from 'lucide-react';
import { useAuth } from '../../AuthProvider';
import { CAREER_ROLES } from './careerSample';
import { PASSAGES, SOURCES } from './evidenceDemo';

// Each stage shows the same sample material the sections above used.
const STEPS = [
  {
    title: 'Collect source material',
    sub: 'Documents, websites, transcripts, notes',
    Icon: FileText,
    label: 'Source collection',
    head: 'Your material becomes context.',
    body: 'Gather references into a private Workspace before asking a question.',
    chips: SOURCES.map((source) => source.name),
  },
  {
    title: 'Understand the evidence',
    sub: 'Grounded answers with source references',
    Icon: ListChecks,
    label: 'Evidence check',
    head: 'Confidence comes from the source.',
    body: 'Inspect relevant passages and distinguish a source-supported answer from general knowledge.',
    chips: [`Cited: ${SOURCES[0].name}, ${PASSAGES[0].where}`],
  },
  {
    title: 'Discover what comes next',
    sub: 'Skill gaps and focused learning paths',
    Icon: ChartLine,
    label: 'Learning direction',
    head: 'Understanding becomes a next step.',
    body: 'Compare skills against a target role and choose a focused learning action.',
    chips: [`Now: ${CAREER_ROLES[0].path[0]}`],
  },
];

export function ClosingSection() {
  const { isSignedIn } = useAuth();
  const [index, setIndex] = useState(0);
  const step = STEPS[index];

  return (
    <section id="start" className="mn-closing" aria-labelledby="mn-start-title">
      <div className="mn-container">
        <div className="mn-closing__grid">
          <div className="mn-reveal">
            <p className="mn-eyebrow">Built for the way you learn</p>
            <h2 id="mn-start-title" className="mn-h2">
              Make <br />
              knowledge <br />
              <em className="mn-em">mean more.</em>
            </h2>
            <p className="mn-section-lead">
              A question deserves more than a confident answer. Connect what you know, uncover what your sources support,
              and turn understanding into your next step.
            </p>
            <div className="mn-cta">
              <Link to={isSignedIn ? '/workspaces' : '/sign-in'} className="mn-btn mn-btn--primary">Start your Workspace</Link>
              <a href="#grounding" className="mn-btn mn-btn--secondary">Explore the evidence demo</a>
            </div>
            <p className="mn-note">Free plan available. No automatic renewal on paid plans.</p>
          </div>

          <div className="mn-orbit mn-reveal">
            <span className="mn-orbit__rings" aria-hidden="true" />
            <div className="mn-action">
              <div className="mn-action__top">
                <span>
                  <img src="/brand/lumora-orbit-mark.svg" alt="" width={20} height={20} />
                  Workspace in action
                </span>
                <small>Illustrative</small>
              </div>
              <div className="mn-action__steps" role="group" aria-label="Workspace stages">
                {STEPS.map((entry, entryIndex) => (
                  <button key={entry.title} type="button" aria-pressed={entryIndex === index} onClick={() => setIndex(entryIndex)}>
                    <span aria-hidden="true">
                      <entry.Icon size={18} />
                    </span>
                    <span>
                      {entry.title}
                      <small>{entry.sub}</small>
                    </span>
                  </button>
                ))}
              </div>
              <div className="mn-action__detail" aria-live="polite">
                <div key={step.label}>
                  <p className="mn-action__label">{step.label}</p>
                  <p className="mn-action__head">{step.head}</p>
                  <p>{step.body}</p>
                  <ul>
                    {step.chips.map((chip) => (
                      <li key={chip}>{chip}</li>
                    ))}
                  </ul>
                </div>
                <div className="mn-action__progress" aria-hidden="true">
                  {STEPS.map((entry, entryIndex) => (
                    <span key={entry.title} data-active={entryIndex === index || undefined} />
                  ))}
                </div>
              </div>
              <p className="mn-action__foot">Context, evidence and direction</p>
            </div>
          </div>
        </div>

        <ul className="mn-trio">
          <li><strong>Source-grounded</strong>Verify answers against your material.</li>
          <li><strong>Workspaces stay separate</strong>Organize each learning project.</li>
          <li><strong>Career-aware</strong>Connect learning to practical next steps.</li>
        </ul>
      </div>
    </section>
  );
}
