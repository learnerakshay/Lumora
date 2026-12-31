import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { FaqList } from '../components/public/FaqList';
import { Breadcrumbs, PublicLayout } from '../components/public/PublicLayout';
import { filterFaq } from '../lib/faq-content';

export function FaqPage() {
  const [query, setQuery] = useState('');
  const groups = filterFaq(query);
  const count = groups.reduce((total, group) => total + group.entries.length, 0);
  const search = useRef<HTMLInputElement>(null);
  const clear = () => {
    setQuery('');
    search.current?.focus();
  };

  return (
    <PublicLayout
      title="Frequently asked questions — Lumora"
      description="How Lumora Workspaces, grounded and general answers, Career Intelligence, plans and privacy work."
      path="/faq"
    >
      <div className="lp-page lp-page--narrow">
        <Breadcrumbs trail={[{ label: 'Frequently asked questions' }]} />

        <header className="lp-head">
          <h1 className="lp-h1">
            Frequently asked <em className="mn-em">questions.</em>
          </h1>
          <p className="lp-lead">Workspaces, answer modes, Career Intelligence, plans and privacy.</p>
        </header>

        <div className="lp-field">
          <label htmlFor="faq-search">Search the questions</label>
          <div className="lp-row lp-faqsearch">
            <input
              ref={search}
              id="faq-search"
              type="search"
              className="lp-input"
              placeholder="e.g. citations, refund, résumé"
              autoComplete="off"
              enterKeyHint="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => event.key === 'Escape' && setQuery('')}
            />
            {query && (
              <button type="button" className="mn-btn mn-btn--secondary" onClick={clear}>Clear</button>
            )}
          </div>
          <p className="lp-hint" role="status">{query.trim() ? `${count} question${count === 1 ? '' : 's'} match${count === 1 ? 'es' : ''}` : ''}</p>
        </div>

        {groups.length > 0 && (
          <ul className="lp-topics" aria-label="Topics">
            {groups.map((group) => (
              <li key={group.id}>
                <Link className="lp-chip" to={`/faq#faq-${group.id}`}>{group.title}</Link>
              </li>
            ))}
          </ul>
        )}

        {groups.map((group) => (
          <section key={group.id} id={`faq-${group.id}`} className="lp-faqgroup" aria-labelledby={`faq-${group.id}-title`}>
            <h2 id={`faq-${group.id}-title`}>{group.title}</h2>
            <FaqList entries={group.entries} linkable />
          </section>
        ))}

        {groups.length === 0 && (
          <div className="lp-panel lp-stack">
            <p>
              <Search size={18} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8 }} />
              No questions match “{query.trim()}”.
            </p>
            <div className="lp-row">
              <button type="button" className="mn-btn mn-btn--secondary" onClick={clear}>Show all questions</button>
              <Link to="/contact" className="lp-link">Ask Lumora Support</Link>
            </div>
          </div>
        )}

        <section className="lp-panel lp-ask" aria-labelledby="faq-ask">
          <h2 id="faq-ask">Still have a question?</h2>
          <p>Tell us about your Workspace, account or plan.</p>
          <Link to="/contact" className="mn-btn mn-btn--secondary">Contact support</Link>
        </section>
      </div>
    </PublicLayout>
  );
}
