import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { OPEN_EVIDENCE } from './EvidenceLab';
import { SectionHeading } from './SectionHeading';

const openPassage = () => window.dispatchEvent(new CustomEvent(OPEN_EVIDENCE, { detail: 'research-p3' }));

export function BentoSection() {
  return (
    <section id="features" className="mn-section" aria-labelledby="mn-features-title">
      <div className="mn-container">
        <div className="mn-reveal">
          <SectionHeading
            id="mn-features-title"
            eyebrow="One Workspace"
            title="Read more."
            emphasis="Connect more."
            lead="Keep the tools you need close, without burying your knowledge behind a maze of controls."
          />
        </div>

        <div className="mn-bento">
          <article className="mn-tile mn-tile--chat mn-reveal">
            <h3 className="mn-h3">Questions with context.</h3>
            <p className="mn-body">Explore a source, compare ideas, summarize material or generate notes.</p>
            <div className="mn-window">
              <div className="mn-window__ask">
                <span aria-hidden="true">L</span>
                <div>
                  <p><strong>What matters in this paper?</strong></p>
                  <p>Three key themes emerge from the selected material.</p>
                  <span className="mn-bar" style={{ width: '88%' }} aria-hidden="true" />
                  <span className="mn-bar" style={{ width: '62%' }} aria-hidden="true" />
                  <span className="mn-window__cite">Research.pdf, page 3</span>
                </div>
              </div>
              <a href="#grounding">
                Explore an example answer
                <span aria-hidden="true">
                  <ArrowUpRight size={16} />
                </span>
              </a>
            </div>
          </article>

          <article className="mn-tile mn-tile--trace mn-reveal">
            <h3 className="mn-h3">Trace the evidence.</h3>
            <p className="mn-body">Inspect the original passage behind a citation.</p>
            <div className="mn-doc">
              <span className="mn-doc__tag">PDF · p. 3</span>
              <span className="mn-bar" aria-hidden="true" />
              <span className="mn-bar" aria-hidden="true" />
              <a href="#grounding" onClick={openPassage} aria-label="Open this passage in the Evidence Lab">
                Relevant source passage
                <b aria-hidden="true">1</b>
              </a>
              <span className="mn-bar" aria-hidden="true" />
              <span className="mn-bar" style={{ width: '60%' }} aria-hidden="true" />
            </div>
          </article>

          <article className="mn-tile mn-tile--private mn-reveal">
            <h3 className="mn-h3">Private by design.</h3>
            <p className="mn-body">Keep each Workspace and its sources separate.</p>
            <ul className="mn-spaces" aria-label="Example Workspaces">
              <li>Research</li>
              <li>Learning</li>
              <li>Projects</li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
