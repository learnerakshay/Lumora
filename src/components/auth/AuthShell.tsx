import React, { Suspense, useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ClerkFailed } from '@clerk/clerk-react';
import { LumoraBrand } from '../landing/LumoraBrand';
import { AuthNetwork } from './AuthNetwork';
import '../landing/midnight/midnight-base.css';
import './auth.css';

export type AuthMode = 'sign-in' | 'sign-up';

const SLOW_AFTER_MS = 8000;

/**
 * Stands where the provider's form will be: while its script loads, and as the honest answer when it cannot.
 * The same heading the form will carry, so nothing is renamed on arrival.
 */
export function AuthWaiting({ mode }: { mode: AuthMode }) {
  const [slow, setSlow] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="au-wait" aria-busy={!failed}>
      <h1>{mode === 'sign-in' ? 'Sign in to Lumora' : 'Create your account'}</h1>
      <ClerkFailed>
        <ReportFailure onFail={() => setFailed(true)} />
      </ClerkFailed>
      <p role="status">
        {failed
          ? `${mode === 'sign-in' ? 'Sign-in' : 'Sign-up'} couldn’t load. Your connection or a content blocker may be stopping it.`
          : slow
            ? 'Still loading. This is taking longer than usual.'
            : `Loading ${mode}…`}
      </p>
      {failed || slow ? (
        <div className="au-wait__actions">
          <button type="button" className="mn-btn mn-btn--primary" onClick={() => window.location.reload()}>Reload</button>
          <Link to="/contact" className="mn-btn mn-btn--secondary">Get help</Link>
        </div>
      ) : (
        <div className="au-wait__shape" aria-hidden="true">
          <span /><span /><span />
        </div>
      )}
    </div>
  );
}

function ReportFailure({ onFail }: { onFail: () => void }) {
  useEffect(onFail, []);
  return null;
}

/** The frame around sign-in and sign-up: it stays mounted while visitors move between the two. */
export function AuthShell() {
  const { pathname } = useLocation();
  const mode: AuthMode = pathname.startsWith('/sign-up') ? 'sign-up' : 'sign-in';

  return (
    <div className="midnight au">
      <a className="mn-skip" href="#main">Skip to {mode === 'sign-in' ? 'sign-in' : 'sign-up'}</a>

      <header className="au-rail">
        <div className="au-rail__bar">
          <Link to="/" className="mn-brand" aria-label="Lumora home">
            <LumoraBrand compact />
          </Link>
          <nav className="au-rail__links" aria-label="Leave this page">
            <Link to="/contact" className="mn-header__link">Help</Link>
            <Link to="/" className="mn-header__link">Back to site</Link>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="au-main">
        <div className="au-grid">
          <section className="au-art" aria-label="About Lumora">
            {/* A paragraph, not a heading: the form's own title is the page heading. */}
            <p className="au-line" key={mode}>
              {mode === 'sign-in' ? (
                <>Return to your <em className="mn-em">Workspace.</em></>
              ) : (
                <>Make sense of your <em className="mn-em">sources.</em></>
              )}
            </p>
            <p className="au-sub">
              {mode === 'sign-in'
                ? 'Your sources and cited answers stay with your account.'
                : 'Add a PDF, web page, video or notes, then check each answer against them.'}
            </p>
            <AuthNetwork />
          </section>

          <div className="au-task">
            <div className="au-panel">
              <Suspense fallback={<AuthWaiting mode={mode} />}>
                <Outlet />
              </Suspense>
            </div>
            <nav className="au-legal" aria-label="Policies">
              <Link to="/terms">Terms</Link>
              <Link to="/privacy">Privacy</Link>
            </nav>
          </div>
        </div>
      </main>
    </div>
  );
}
