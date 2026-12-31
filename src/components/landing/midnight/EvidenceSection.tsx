import React from 'react';
import { EvidenceFilm } from './EvidenceFilm';
import { EvidenceLab } from './EvidenceLab';
import { SectionHeading } from './SectionHeading';

export function EvidenceSection() {
  return (
    <section id="grounding" className="mn-section mn-evidence" aria-labelledby="mn-grounding-title">
      <div className="mn-container">
        <div className="mn-reveal">
          <SectionHeading
            id="mn-grounding-title"
            eyebrow="Evidence first"
            title="Trust is built"
            emphasis="on evidence."
            lead="Ask a question, watch relevant passages surface, and inspect the evidence behind the result. Try the sample Workspace below."
          />
        </div>
        <EvidenceFilm />
        <EvidenceLab />
      </div>
    </section>
  );
}
