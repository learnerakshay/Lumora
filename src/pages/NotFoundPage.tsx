import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../components/AuthProvider';
import { PublicLayout } from '../components/public/PublicLayout';

export function NotFoundPage() {
  const { isSignedIn } = useAuth();

  return (
    <PublicLayout title="Page not found — Lumora" description="This Lumora page does not exist." path={null}>
      <div className="lp-page lp-missing">
        {/* A constellation with one point that never connected. */}
        <svg className="lp-lost" viewBox="0 0 240 96" aria-hidden="true" focusable="false">
          <path d="M20 66 62 30 108 52 150 24" />
          <path d="M62 30 74 76 108 52" />
          <path className="lp-lost__gap" d="M150 24 214 58" />
          {[[20, 66], [62, 30], [108, 52], [150, 24], [74, 76]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" />
          ))}
          <circle className="lp-lost__point" cx="214" cy="58" r="4.5" />
        </svg>
        <h1 className="lp-h1">
          This page doesn’t <em className="mn-em">exist.</em>
        </h1>
        <p>It may have moved, or the link might be out of date (error 404).</p>
        <div className="lp-row">
          <Link to="/" className="mn-btn mn-btn--primary">Return home</Link>
          <Link to="/contact" className="mn-btn mn-btn--secondary">Get help</Link>
          {isSignedIn && <Link to="/workspaces" className="mn-btn mn-btn--secondary">Open Workspaces</Link>}
        </div>
      </div>
    </PublicLayout>
  );
}
