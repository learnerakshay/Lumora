import React from 'react';

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
  emphasis: string;
  lead?: string;
  /** Lead under the heading instead of beside it. */
  stacked?: boolean;
  /** Both halves of the heading on one line. */
  inline?: boolean;
}

/** Eyebrow, two-line H2 (upright then Fraunces italic) and an optional lead beside it. */
export function SectionHeading({ id, eyebrow, title, emphasis, lead, stacked, inline }: SectionHeadingProps) {
  return (
    <div className={`mn-head${lead && !stacked ? ' mn-head--split' : ''}`}>
      <div>
        <p className="mn-eyebrow">{eyebrow}</p>
        <h2 id={id} className="mn-h2">
          {title} {!inline && <br />}
          <em className="mn-em">{emphasis}</em>
        </h2>
      </div>
      {lead && <p className="mn-section-lead">{lead}</p>}
    </div>
  );
}
