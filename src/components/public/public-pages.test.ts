// Contracts for the public pages and the landing page's loading boundaries. Following CLAUDE.md, component
// behaviour that needs a DOM is checked on the source; pure logic is called directly.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  BLANK_REPORT,
  buildMarkdownReport,
  buildReportText,
  CATEGORIES,
  MAILTO_SAFE_LENGTH,
  reportErrors,
  reportSubject,
} from '../../lib/bug-report';
import { FAQ_GROUPS, FAQ_PREVIEW, filterFaq } from '../../lib/faq-content';
import { buildSupportMailto } from '../../lib/support-config';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('../../App.tsx');

test('a bug report needs a title and a description; whitespace does not count', () => {
  assert.deepEqual(Object.keys(reportErrors(BLANK_REPORT)), ['title', 'description']);
  assert.deepEqual(Object.keys(reportErrors({ ...BLANK_REPORT, title: '   ', description: '\n\t' })), ['title', 'description']);
  assert.deepEqual(reportErrors({ ...BLANK_REPORT, title: 'a', description: 'b' }), {});
  assert.equal(CATEGORIES.length, 10);
});

test('the report text carries only what was typed, and survives email encoding', () => {
  const report = { ...BLANK_REPORT, category: 'Chat' as const, title: ' A & B #1? ', description: 'one\ntwo % ü 中' };
  const text = buildReportText(report);
  assert.equal(text.split('\n')[1], 'Title: A & B #1?');
  assert.match(text, /Steps to reproduce:\n\(none provided\)/);
  assert.doesNotMatch(text, /Page \/ feature/);
  assert.match(buildMarkdownReport({ ...report, pageContext: 'Chat' }), /## Bug Report: A & B #1\?[\s\S]*\*\*Page \/ feature:\*\* Chat/);
  const url = new URL(buildSupportMailto(reportSubject(report), text));
  assert.equal(url.searchParams.get('subject'), '[Bug] Chat: A & B #1?');
  assert.equal(url.searchParams.get('body'), text.replace(/\n/g, '\r\n'));
  assert.doesNotMatch(url.href, /(?<!%0D)%0A/);
});

test('a full-length report exceeds what a mail link can carry, which the page has to handle', () => {
  const href = buildSupportMailto('s', buildReportText({ ...BLANK_REPORT, title: 't', description: 'x'.repeat(2000) }));
  assert.ok(href.length > MAILTO_SAFE_LENGTH);
  assert.match(read('../../pages/ReportBugPage.tsx'), /full\.length > MAILTO_SAFE_LENGTH/);
});

test('FAQ answers have one source: unique ids, a landing preview, real links, honest search', () => {
  const entries = FAQ_GROUPS.flatMap((group) => group.entries);
  assert.equal(new Set(entries.map((entry) => entry.id)).size, entries.length);
  assert.ok(FAQ_PREVIEW.length >= 3 && FAQ_PREVIEW.length <= 5);
  for (const { link } of entries) {
    if (link) assert.ok(app.includes(`path="${link.to.split('#')[0]}"`), link.to);
  }
  assert.match(read('../landing/midnight/FaqSection.tsx'), /FAQ_PREVIEW\.map/);
  assert.deepEqual(filterFaq('zzqx'), []);
  assert.deepEqual(filterFaq('refund').flatMap((group) => group.entries.map((entry) => entry.id)), ['refunds']);
});

test('every public page uses the shared layout with its own canonical path', () => {
  for (const [page, path] of [
    ['AboutPage', '/about'],
    ['ContactPage', '/contact'],
    ['FaqPage', '/faq'],
    ['ReportBugPage', '/report-bug'],
    ['PricingPage', '/pricing'],
  ]) {
    const source = read(`../../pages/${page}.tsx`);
    assert.match(source, /<PublicLayout/, page);
    assert.ok(source.includes(`path="${path}"`), `${page} canonical`);
  }
  assert.match(read('../../pages/NotFoundPage.tsx'), /path=\{null\}/);
});

test('policy anchors stay stable: every contents entry has its section, including the refunds deep link', () => {
  for (const page of ['TermsPage', 'PrivacyPage']) {
    const source = read(`../../pages/${page}.tsx`);
    const toc = [...source.matchAll(/\{ id: '([\w-]+)', label:/g)].map((match) => match[1]);
    const sections = [...source.matchAll(/<LegalSection id="([\w-]+)"/g)].map((match) => match[1]);
    assert.deepEqual(toc, sections, page);
    assert.match(source, /lastUpdated="August 18, 2026"/, page);
  }
  assert.match(read('../../pages/TermsPage.tsx'), /<LegalSection id="refunds"/);
  assert.match(read('./PublicLayout.tsx'), /followHash\(target\)/);
});

test('the landing page defers what is below the hero, and checkout until a plan is chosen', () => {
  const home = read('../../pages/HomePage.tsx');
  assert.match(home, /import\('\.\.\/components\/landing\/midnight\/BelowFold'\)/);
  assert.doesNotMatch(home, /^import [^\n]*(Workflow|Evidence|Bento|Career|Pricing|Closing)[^\n]*from/m);
  const pricing = read('../landing/midnight/PricingPanel.tsx');
  assert.match(pricing, /import\('\.\.\/\.\.\/payments\/CheckoutDialog'\)/);
  assert.doesNotMatch(pricing, /^import \{ CheckoutDialog \}/m);
});

test('a production build ignores NODE_ENV=development from .env', () => {
  assert.match(read('../../../vite.config.ts'), /command === 'build' && mode === 'production'\) process\.env\.VITE_USER_NODE_ENV = ''/);
});
