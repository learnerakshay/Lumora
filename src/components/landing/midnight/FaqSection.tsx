import React from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { FAQ_PREVIEW } from '../../../lib/faq-content';

export function FaqSection() {
  return (
    <section id="faq" className="mn-section" aria-labelledby="mn-faq-title">
      <div className="mn-container mn-split mn-faq-layout">
        <div>
          <p className="mn-eyebrow">Questions</p>
          <h2 id="mn-faq-title" className="mn-h2">
            Good to{' '}
            <em className="mn-em">know.</em>
          </h2>
          <p className="mn-note">
            <Link to="/faq">Read the full FAQ</Link>
          </p>
        </div>
        <div className="mn-faq">
          {FAQ_PREVIEW.map((entry) => (
            <details key={entry.id}>
              <summary>
                {entry.question}
                <Plus size={18} aria-hidden="true" />
              </summary>
              <p>{entry.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
