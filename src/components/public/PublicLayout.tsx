import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MidnightHeader } from '../landing/midnight/MidnightHeader';
import { MidnightFooter } from '../landing/midnight/MidnightFooter';
import { followHash } from './followHash';
import { usePageMeta } from './usePageMeta';
import '../landing/midnight/midnight-base.css';
import './public.css';

interface PublicLayoutProps {
  title: string;
  description: string;
  /** Canonical path; null keeps the page out of search results. */
  path: string | null;
  className?: string;
  children: React.ReactNode;
}

/**
 * Client-side navigation does not follow a #fragment, and a direct load tries before React has drawn the
 * target, so /terms#refunds used to open at the top. Jump once the page exists and move focus with it.
 */
function useHashTarget() {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    if (target instanceof HTMLDetailsElement) target.open = true;
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    return followHash(target);
  }, [hash, key]);
}

export function PublicLayout({ title, description, path, className = '', children }: PublicLayoutProps) {
  usePageMeta(title, description, path);
  useHashTarget();

  return (
    <div className="midnight lp">
      <a className="mn-skip" href="#main">Skip to content</a>
      <MidnightHeader />
      <main id="main" tabIndex={-1} className={className}>
        {children}
      </main>
      <MidnightFooter />
    </div>
  );
}

export function Breadcrumbs({ trail }: { trail: { label: string; to?: string }[] }) {
  return (
    <nav className="lp-crumbs" aria-label="Breadcrumb">
      <ol>
        <li><Link to="/">Lumora</Link></li>
        {trail.map((crumb) => (
          <li key={crumb.label}>
            {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
