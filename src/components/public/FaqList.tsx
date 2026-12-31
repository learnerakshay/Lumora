import React from 'react';
import { Link } from 'react-router-dom';
import { Link as LinkIcon, Plus } from 'lucide-react';
import type { FaqEntry } from '../../lib/faq-content';

/** The one accordion for questions and answers, on /faq and /pricing. A closed row hides its answer from focus. */
export function FaqList({ entries, linkable = false }: { entries: readonly FaqEntry[]; linkable?: boolean }) {
  return (
    <>
      {entries.map((entry) => (
        <details key={entry.id} id={entry.id}>
          <summary>
            {entry.question}
            <Plus size={18} aria-hidden="true" />
          </summary>
          <div>
            <p>{entry.answer}</p>
            {entry.link && (
              <Link to={entry.link.to} className="lp-link">{entry.link.label}</Link>
            )}
            {linkable && (
              <Link to={`/faq#${entry.id}`} className="lp-permalink">
                <LinkIcon size={14} aria-hidden="true" /> Link to this answer
              </Link>
            )}
          </div>
        </details>
      ))}
    </>
  );
}
