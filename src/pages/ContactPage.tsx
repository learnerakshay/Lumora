import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Bug, LifeBuoy, Mail, Search, X } from 'lucide-react';
import { useAuth } from '../components/AuthProvider';
import { Breadcrumbs, PublicLayout } from '../components/public/PublicLayout';
import { SUPPORT_MAILTO } from '../lib/support-config';
import { searchSupportContent, type SupportSearchEntry } from '../lib/support-search';

const SELF_SERVICE_LINKS = [
  { to: '/faq', label: 'Frequently asked questions' },
  { to: '/pricing', label: 'Plans and limits' },
  { to: '/terms#refunds', label: 'Refunds and cancellation' },
  { to: '/terms', label: 'Terms of Use' },
  { to: '/privacy', label: 'Privacy Policy' },
];
const SUGGESTIONS = ['refund', 'citations', 'PDF', 'delete account'];
const SIGNED_IN_ONLY = ['/workspaces', '/skills', '/usage', '/billing'];

export function ContactPage() {
  const navigate = useNavigate();
  const { isSignedIn } = useAuth();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => searchSupportContent(query), [query]);
  const showing = open && Boolean(query.trim());

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // This page's search owns Ctrl/Cmd+K; the quick launcher stands aside here.
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        input.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const change = (value: string) => {
    setQuery(value);
    setOpen(true);
    setActive(-1);
  };

  const openSearchResult = (result: SupportSearchEntry) => {
    setOpen(false);
    navigate(result.to);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current) => (results.length ? (current < 0 && step < 0 ? results.length - 1 : (current + step + results.length) % results.length) : -1));
    } else if (event.key === 'Enter' && showing && results.length > 0) {
      event.preventDefault();
      openSearchResult(results[Math.max(active, 0)]);
    } else if (event.key === 'Escape') {
      // First press closes the list, the next clears the field.
      event.preventDefault();
      if (showing) setOpen(false);
      else change('');
    }
  };

  return (
    <PublicLayout
      title="Help and support — Lumora"
      description="Search Lumora help, email support, or report a problem with Workspaces, chat, Career Intelligence or billing."
      path="/contact"
    >
      <div className="lp-page">
        <Breadcrumbs trail={[{ label: 'Help and support' }]} />

        <header className="lp-head lp-head--center">
          <h1 className="lp-h1">
            How can we <em className="mn-em">help?</em>
          </h1>
          <p className="lp-lead">Search for an answer, report something broken, or write to us about your account, a Workspace or billing.</p>

          <div
            className="lp-search"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
            }}
          >
            <div className="lp-search__box">
              <Search size={20} aria-hidden="true" />
              <label htmlFor="support-search" className="sr-only">Search Lumora support</label>
              <input
                id="support-search"
                ref={input}
                type="text"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={showing && results.length > 0}
                aria-controls="support-search-results"
                aria-activedescendant={showing && active >= 0 && results[active] ? `support-result-${results[active].id}` : undefined}
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Search refunds, sources, billing…"
                value={query}
                onChange={(event) => change(event.target.value)}
                onFocus={() => setOpen(true)}
                onKeyDown={onKeyDown}
              />
              {query ? (
                <button
                  type="button"
                  className="mn-icon-btn"
                  aria-label="Clear search"
                  onClick={() => {
                    change('');
                    input.current?.focus();
                  }}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              ) : (
                <kbd className="lp-kbd" aria-hidden="true">Ctrl / ⌘ K</kbd>
              )}
            </div>

            {/* mousedown would blur the field before the click lands */}
            <div id="support-search-results" role="listbox" aria-label="Support results" className="lp-results" hidden={!showing || results.length === 0} onMouseDown={(event) => event.preventDefault()}>
              {results.map((result, index) => (
                <button
                  id={`support-result-${result.id}`}
                  key={result.id}
                  type="button"
                  role="option"
                  tabIndex={-1}
                  aria-selected={index === active}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => openSearchResult(result)}
                >
                  <strong>{result.title}</strong>
                  <span>{result.description}</span>
                  <small>
                    {result.to}
                    {!isSignedIn && SIGNED_IN_ONLY.includes(result.to.split('#')[0]) ? ' (sign-in required)' : ''}
                  </small>
                </button>
              ))}
            </div>
            {showing && results.length === 0 && (
              <div className="lp-results lp-results__empty" onMouseDown={(event) => event.preventDefault()}>
                <p><strong>No support article found.</strong></p>
                <p>
                  Try one of these, or{' '}
                  <a href={SUPPORT_MAILTO} className="lp-link">email Lumora Support</a>.
                </p>
                <div className="lp-chips">
                  {SUGGESTIONS.map((word) => (
                    <button key={word} type="button" className="lp-chip" onClick={() => change(word)}>{word}</button>
                  ))}
                </div>
              </div>
            )}
            <p className="sr-only" role="status">
              {showing ? (results.length ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'No support article found.') : ''}
            </p>
          </div>
        </header>

        <div className="lp-cards">
          <section id="email" className="lp-panel lp-card lp-card--help" aria-labelledby="contact-email">
            <LifeBuoy className="lp-card__icon" size={22} aria-hidden="true" />
            <h2 id="contact-email">Account &amp; billing</h2>
            <p>Help with a Workspace, sign-in, your plan or a charge.</p>
            <p>Please don’t send passwords or card details.</p>
            <details className="lp-more">
              <summary>What to include</summary>
              <ul className="lp-include">
                <li>the Workspace or feature involved</li>
                <li>what you did and what you expected</li>
                <li>for billing, the date and amount of the charge</li>
              </ul>
            </details>
            <a href={SUPPORT_MAILTO} className="mn-btn mn-btn--primary">
              <Mail size={17} aria-hidden="true" />
              Email Lumora Support
            </a>
          </section>

          <section className="lp-panel lp-card lp-card--report" aria-labelledby="contact-bug">
            <Bug className="lp-card__icon" size={22} aria-hidden="true" />
            <h2 id="contact-bug">Report a problem</h2>
            <p>Lumora couldn’t process your source, a citation points to the wrong place, a payment went wrong or a layout looks off.</p>
            <p>The form opens an email draft. You send it yourself.</p>
            <Link to="/report-bug" className="mn-btn mn-btn--secondary">Report a Bug</Link>
          </section>

          <section className="lp-panel lp-card lp-card--answers" aria-labelledby="contact-self">
            <BookOpen className="lp-card__icon" size={22} aria-hidden="true" />
            <h2 id="contact-self">Quick answers</h2>
            <ul className="lp-linklist">
              {SELF_SERVICE_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to}>
                    {link.label}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}
