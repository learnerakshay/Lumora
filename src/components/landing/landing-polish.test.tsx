import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { LumoraBrand } from './LumoraBrand';
import { MidnightFooter } from './midnight/MidnightFooter';
import { SUPPORT_EMAIL_LABEL, SUPPORT_MAILTO, buildSupportMailto, resolveSupportEmailDestination } from '../../lib/support-config';
import { SUPPORT_SEARCH_ENTRIES, searchSupportContent } from '../../lib/support-search';

const contactPageSource = readFileSync(new URL('../../pages/ContactPage.tsx', import.meta.url), 'utf8');
const reportBugPageSource = readFileSync(new URL('../../pages/ReportBugPage.tsx', import.meta.url), 'utf8');
const spotlightSource = readFileSync(new URL('./SpotlightLauncher.tsx', import.meta.url), 'utf8');

function renderWithRouter(node: React.ReactNode): string {
  return renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>);
}

test('footer legal links resolve to dedicated routes', () => {
  const html = renderWithRouter(<MidnightFooter />);
  assert.match(html, />How it works</);
  assert.match(html, />Evidence</);
  assert.match(html, /href="\/pricing"/);
  assert.match(html, /href="\/faq"/);
  assert.match(html, /href="\/about"/);
  assert.match(html, /href="\/privacy"/);
  assert.match(html, /href="\/terms"/);
  assert.match(html, /href="\/terms#refunds"/);
  assert.match(html, /href="\/contact"/);
  assert.match(html, /href="\/report-bug"/);
});

test('public footer no longer exposes health diagnostics or engineering architecture', () => {
  const html = renderWithRouter(<MidnightFooter />);
  const removedStatusLabel = ['All Systems', 'Operational'].join(' ');
  const removedArchitectureLabel = ['View Engineering', 'Architecture'].join(' ');
  assert.equal(html.includes(removedStatusLabel), false);
  assert.equal(html.includes(removedArchitectureLabel), false);
  assert.doesNotMatch(html, /\/api\/health/);
  assert.doesNotMatch(html, /architecture-drawer/);
  assert.doesNotMatch(spotlightSource, /architecture-drawer|Inspect Architecture|goToArchitectureDrawer/);
});

test('support search ranks real YouTube and billing destinations and returns an honest empty state', () => {
  const youtubeResults = searchSupportContent('YouTube');
  assert.equal(youtubeResults[0]?.id, 'youtube-ingestion');
  assert.ok(youtubeResults.some(({ id }) => id === 'source-processing-problem'));
  assert.ok(youtubeResults.some(({ id }) => id === 'citations'));

  const billingResults = searchSupportContent('billing');
  assert.ok(billingResults.some(({ id }) => id === 'payments-billing'));
  assert.ok(billingResults.some(({ id }) => id === 'plans'));
  assert.deepEqual(searchSupportContent('definitely-not-a-lumora-topic'), []);
  assert.ok(searchSupportContent('source').length <= 6);

  // Every destination is a route App.tsx declares, and every #fragment is an id that page really renders.
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
  const app = read('../../App.tsx');
  const anchorSources: Record<string, string> = {
    '/faq': read('../../pages/FaqPage.tsx') + read('../../lib/faq-content.ts'),
    '/terms': read('../../pages/TermsPage.tsx'),
    '/privacy': read('../../pages/PrivacyPage.tsx'),
    '/contact': read('../../pages/ContactPage.tsx'),
  };
  for (const entry of SUPPORT_SEARCH_ENTRIES) {
    const [route, hash] = entry.to.split('#');
    // The entry pages are catch-alls (`/sign-in/*`), which still serve their bare path.
    assert.ok(app.includes(`path="${route}"`) || app.includes(`path="${route}/*"`), `unknown support destination: ${entry.to}`);
    if (!hash) continue;
    const id = hash.replace(/^faq-/, '');
    assert.match(anchorSources[route] ?? '', new RegExp(`id(=|: )['"]${id}['"]`), `missing anchor: ${entry.to}`);
  }
  assert.ok(searchSupportContent('refund').some(({ to }) => to === '/terms#refunds'));
  assert.equal(searchSupportContent('resume data')[0]?.to, '/privacy#career-data');
});

test('support search keyboard and mouse interactions are wired to real navigation', () => {
  assert.match(contactPageSource, /event\.metaKey \|\| event\.ctrlKey/);
  assert.match(contactPageSource, /event\.key === 'ArrowDown'/);
  assert.match(contactPageSource, /event\.key === 'ArrowUp'/);
  assert.match(contactPageSource, /event\.key === 'Enter'/);
  assert.match(contactPageSource, /event\.key === 'Escape'/);
  assert.match(contactPageSource, /onClick=\{\(\) => openSearchResult\(result\)\}/);
  assert.match(contactPageSource, /No support article found\./);
  assert.match(spotlightSource, /location\.pathname === '\/contact'/);
});

test('support email keeps its public label while every mail action uses centralized destination routing', () => {
  assert.equal(SUPPORT_EMAIL_LABEL, 'support@getlumora.in');
  assert.equal(resolveSupportEmailDestination('team@example.com'), 'team@example.com');
  assert.equal(resolveSupportEmailDestination('not-an-email'), resolveSupportEmailDestination());

  const decodedSupportMailto = decodeURIComponent(SUPPORT_MAILTO);
  assert.match(decodedSupportMailto, /^mailto:[^?]+\?subject=Lumora Support Request&body=/);
  assert.match(decodedSupportMailto, /Hi Lumora Support/);
  assert.match(decodedSupportMailto, /Workspace \/ feature involved:/);
  assert.match(contactPageSource, /href=\{SUPPORT_MAILTO\}/);
  assert.match(reportBugPageSource, /buildSupportMailto\(subject, reportText\)/);

  const bugMailto = decodeURIComponent(buildSupportMailto('[Bug] Chat: Example', 'Reproduction details'));
  assert.match(bugMailto, /subject=\[Bug\] Chat: Example/);
  assert.match(bugMailto, /body=Reproduction details/);
});

test('public branding uses the restrained Workspace description', () => {
  const html = renderWithRouter(<LumoraBrand compact />);
  assert.match(html, /AI Knowledge Workspace/);
  assert.doesNotMatch(html, /Knowledge OS|Operating System/);
});
