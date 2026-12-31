import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, ChevronDown, Copy, Printer } from 'lucide-react';
import { Breadcrumbs, PublicLayout } from '../public/PublicLayout';
import { SITE_ORIGIN } from '../public/usePageMeta';

interface TocEntry {
  id: string;
  label: string;
}

interface LegalPageLayoutProps {
  eyebrow: string;
  title: string;
  description?: string;
  lastUpdated?: string;
  toc?: TocEntry[];
  children: React.ReactNode;
}

const DOCUMENTS = [
  { to: '/terms', label: 'Terms of Use' },
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms#refunds', label: 'Refunds' },
];

// Shared shell for long-form policy pages (Terms, Privacy): header, contents, readable measure and print
// layout. It renders whatever sections it is given and never rewrites their wording.
export function LegalPageLayout({ title, description, lastUpdated, toc = [], children }: LegalPageLayoutProps) {
  const { pathname, hash } = useLocation();
  const [activeId, setActiveId] = useState<string | null>(toc[0]?.id ?? null);
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle');
  const url = `${SITE_ORIGIN}${pathname}`;

  useEffect(() => {
    // Every section in the reading band, not just the ones that changed: the first of them is where you are.
    const inBand = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inBand.add(entry.target.id);
          else inBand.delete(entry.target.id);
        }
        const first = toc.find((section) => inBand.has(section.id));
        if (first) setActiveId(first.id);
      },
      // The band starts below the header and, on narrow screens, the contents bar.
      { rootMargin: window.matchMedia('(max-width: 959px)').matches ? '-144px 0px -60% 0px' : '-96px 0px -70% 0px', threshold: 0 },
    );
    toc.forEach((entry) => {
      const element = document.getElementById(entry.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [toc]);

  // The address already names a section: mark it at once, even one too near the end to reach the reading band.
  useEffect(() => {
    const named = toc.find((section) => section.id === hash.slice(1));
    if (named) setActiveId(named.id);
  }, [hash, toc]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopy('copied');
      setTimeout(() => setCopy('idle'), 2500);
    } catch {
      setCopy('failed');
    }
  };

  const links = (close?: boolean) => (
    <ol>
      {toc.map((entry) => (
        <li key={entry.id}>
          <Link
            to={`${pathname}#${entry.id}`}
            aria-current={activeId === entry.id ? 'location' : undefined}
            onClick={close ? (event) => event.currentTarget.closest('details')?.removeAttribute('open') : undefined}
          >
            {entry.label}
          </Link>
        </li>
      ))}
    </ol>
  );

  return (
    <PublicLayout title={`${title} — Lumora`} description={description ?? title} path={pathname}>
      <div className="lp-page">
        <Breadcrumbs trail={[{ label: title }]} />

        <header className="lp-legalhead">
          <h1 className="lp-h1">{title}</h1>
          {description && <p className="lp-lead">{description}</p>}
          {lastUpdated && <p className="lp-updated">Last updated {lastUpdated}</p>}
          <div className="lp-row">
            <button type="button" className="lp-tool" onClick={() => window.print()}>
              <Printer size={16} aria-hidden="true" /> Print document
            </button>
            <button type="button" className="lp-tool" onClick={() => void copyLink()}>
              {copy === 'copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copy === 'copied' ? 'Link copied' : 'Copy page link'}
            </button>
            {DOCUMENTS.filter((document) => document.to !== pathname).map((document) => (
              <Link key={document.to} to={document.to} className="lp-tool">{document.label}</Link>
            ))}
            <p className="lp-copyfallback" role="status">{copy === 'failed' ? `Copying was blocked. The address is ${url}` : ''}</p>
          </div>
        </header>

        <div className="lp-legal">
          {toc.length > 0 && (
            <>
              <nav className="lp-toc" aria-label="Table of contents">
                <p aria-hidden="true">On this page</p>
                {links()}
              </nav>
              <details className="lp-tocm">
                <summary>
                  <span>
                    On this page
                    <small>{toc.find((entry) => entry.id === activeId)?.label}</small>
                  </span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <nav aria-label="Contents">{links(true)}</nav>
              </details>
            </>
          )}
          <article className="lp-prose">{children}</article>
        </div>
      </div>
    </PublicLayout>
  );
}
