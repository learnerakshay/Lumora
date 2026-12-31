import React, { useLayoutEffect, useRef, useState } from 'react';
import { SectionHeading } from './SectionHeading';
import { mountJourney, type Journey } from './workflowScroll';

// The art is decorative; the text beside it carries the meaning. Source names match the hero cards.
const SHEETS = [
  { tag: 'PDF', name: 'Research' },
  { tag: 'WEB', name: 'Web page' },
  { tag: 'VTT', name: 'Lecture' },
  { tag: 'TXT', name: 'Notes' },
];
// Tiles standing for the passages a question pulls back.
const FOUND = new Set([12, 21, 22, 40]);

const CHAPTERS = [
  {
    id: 'collect',
    step: 'Collect',
    title: 'Bring the pieces together.',
    body: 'Import PDFs, web pages, YouTube videos, VTT captions and plain text into one private Workspace.',
    art: (
      <div className="mn-sheets">
        {SHEETS.map((sheet) => (
          <span key={sheet.tag}>
            <b>{sheet.tag}</b>
            <small>{sheet.name}</small>
            <i />
            <i />
            <i />
          </span>
        ))}
      </div>
    ),
  },
  {
    id: 'prepare',
    step: 'Prepare',
    title: 'Find the relevant context.',
    body: 'Material is parsed, organized into searchable chunks and indexed so questions can retrieve relevant evidence.',
    art: (
      <>
        <div className="mn-tiles">
          {Array.from({ length: 63 }, (_, index) => (
            <span key={index} className={FOUND.has(index) ? 'is-found' : undefined} />
          ))}
        </div>
        <div className="mn-dashes">
          <span />
          <span />
          <span />
        </div>
      </>
    ),
  },
  {
    id: 'understand',
    step: 'Understand',
    title: 'Ask a better question.',
    body: 'Explore the material through AI answers, summaries, comparisons and notes. Follow citations to check the evidence.',
    art: (
      <div className="mn-answered">
        <p className="mn-answered__question">How does retrieval support an answer?</p>
        <div className="mn-answered__evidence">
          <span className="mn-answered__chip">Evidence found</span>
          <p>Retrieval ranks candidate passages before an answer is written.</p>
          <div>
            <span>Research.pdf</span>
            <span>Page 3</span>
          </div>
        </div>
      </div>
    ),
  },
];

export function WorkflowSection() {
  const journeyRef = useRef<HTMLDivElement>(null);
  const controller = useRef<Journey | null>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const journey = mountJourney(journeyRef.current!, setActive);
    controller.current = journey;
    return () => journey.destroy();
  }, []);

  return (
    <section id="about" className="mn-section mn-section--shaded mn-workflow" aria-labelledby="mn-about-title">
      <div className="mn-container">
        <div className="mn-reveal">
          <SectionHeading
            id="mn-about-title"
            eyebrow="From source to insight"
            title="Your knowledge,"
            emphasis="in focus."
            lead="Bring unstructured material into a Workspace and discover what your sources actually support."
            stacked
          />
        </div>

        {/* The extra wrapper is where ScrollTrigger puts its pin spacer, so React never sees it move. */}
        <div>
          {/* className is static on purpose: workflowScroll owns "is-horizontal". */}
          <div ref={journeyRef} className="mn-journey">
            <div className="mn-journey__bar">
              <span className="mn-journey__line" aria-hidden="true">
                <span className="mn-journey__fill" />
              </span>
              <div role="group" aria-label="Workflow chapters">
                {CHAPTERS.map((chapter, index) => (
                  <button
                    key={chapter.id}
                    type="button"
                    aria-current={active === index ? 'step' : undefined}
                    onClick={() => controller.current?.jump(index)}
                  >
                    {chapter.step}
                  </button>
                ))}
              </div>
            </div>

            <div className="mn-journey__stage">
              <div className="mn-journey__rail" aria-hidden="true">
                {CHAPTERS.map((chapter, index) => (
                  <span key={chapter.id} data-active={active === index || undefined} />
                ))}
              </div>
              <div className="mn-journey__viewport">
                <ol className="mn-journey__track">
                  {CHAPTERS.map((chapter, index) => (
                    <li key={chapter.id} data-chapter={chapter.id} data-active={active === index || undefined}>
                      <div className="mn-chapter mn-reveal">
                        <div className="mn-chapter__art" aria-hidden="true">{chapter.art}</div>
                        <div className="mn-chapter__text">
                          <p className="mn-eyebrow">{chapter.step}</p>
                          <h3 className="mn-h3">{chapter.title}</h3>
                          <p className="mn-body">{chapter.body}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
