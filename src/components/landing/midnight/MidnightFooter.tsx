import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { LumoraBrand } from '../LumoraBrand';

export function MidnightFooter() {
  const { pathname } = useLocation();
  const home = pathname === '/';
  // The landing sections are in-page anchors at home and a route elsewhere.
  const section = (id: string, label: string) => (home ? <a href={`#${id}`}>{label}</a> : <Link to={`/#${id}`}>{label}</Link>);
  const page = (to: string, label: string) => (
    <Link to={to} aria-current={pathname === to ? 'page' : undefined}>{label}</Link>
  );

  return (
    <footer className="mn-footer">
      <div className="mn-container">
        <div className="mn-footer__grid">
          <div className="mn-footer__brand">
            <LumoraBrand compact />
            <p className="mn-note">Knowledge in focus.</p>
          </div>
          <nav aria-labelledby="mn-footer-product">
            <h2 id="mn-footer-product">Product</h2>
            <ul>
              <li>{section('about', 'How it works')}</li>
              <li>{section('grounding', 'Evidence')}</li>
              <li>{section('career-intelligence', 'Career')}</li>
              <li>{page('/pricing', 'Pricing')}</li>
              <li>{page('/faq', 'FAQ')}</li>
            </ul>
          </nav>
          <nav aria-labelledby="mn-footer-company">
            <h2 id="mn-footer-company">Lumora</h2>
            <ul>
              <li>{page('/about', 'About')}</li>
              <li>{page('/contact', 'Contact')}</li>
              <li>{page('/report-bug', 'Report a Bug')}</li>
            </ul>
          </nav>
          <nav aria-labelledby="mn-footer-legal">
            <h2 id="mn-footer-legal">Legal</h2>
            <ul>
              <li>{page('/privacy', 'Privacy')}</li>
              <li>{page('/terms', 'Terms')}</li>
              <li><Link to="/terms#refunds">Refunds</Link></li>
            </ul>
          </nav>
        </div>
        <div className="mn-footer__end">
          <span>© 2026 Lumora. AI Knowledge Workspace.</span>
          <a href={home ? '#overview' : '#main'}>
            Back to top
            <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
