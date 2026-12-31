// What a visitor types when they need help, and where it has to lead.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { FAQ_GROUPS, filterFaq } from '../../lib/faq-content';
import { searchSupportContent } from '../../lib/support-search';
import { stackingCopyFor } from '../../lib/payments/access-presentation';
import { computeAccessWindow, resolveEntitledPlan } from '../../lib/payments/access';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const found = (query: string) => filterFaq(query).flatMap((group) => group.entries.map((entry) => entry.id));

test('FAQ search ignores accents, plurals, case and stray spaces', () => {
  for (const query of ['refund', 'refunds', '  REFUNDS  ', 'cancel', 'cancellation', 'money back']) {
    assert.ok(found(query).includes('refunds'), `"${query}" missed the refunds answer`);
  }
  assert.deepEqual(found('résumé'), found('resume'));
  assert.ok(found('resume').includes('resume-flow'));
  assert.deepEqual(found('   '), FAQ_GROUPS.flatMap((group) => group.entries.map((entry) => entry.id)));
  assert.deepEqual(found('zzqx'), []);
});

test('support search takes refunds and résumé to a real destination', () => {
  assert.equal(searchSupportContent('refund')[0]?.to, '/terms#refunds');
  assert.equal(searchSupportContent('refunds')[0]?.to, '/terms#refunds');
  assert.deepEqual(searchSupportContent('résumé'), searchSupportContent('resume'));
  assert.ok(searchSupportContent('resume').length > 0);
  assert.deepEqual(searchSupportContent('   '), []);
});

// The billing rule these sentences describe: each plan keeps its own end date; nothing is paused.
test('what upgrade copy says about CORE days matches what the access rules do', () => {
  const day = (n: number) => new Date(Date.UTC(2027, 0, 1) + n * 86_400_000);
  const core = computeAccessWindow({ paidAt: day(0), existingAccessUntil: null });
  const max = computeAccessWindow({ paidAt: day(10), existingAccessUntil: null }); // bought 10 days in
  const rows = [
    { plan: 'CORE' as const, status: 'CAPTURED' as const, accessUntil: core.accessUntil },
    { plan: 'MAX' as const, status: 'CAPTURED' as const, accessUntil: max.accessUntil },
  ];
  assert.equal(resolveEntitledPlan(rows, day(11)).plan, 'MAX');
  // CORE's 20 remaining days are not banked: after MAX ends on day 40, CORE has already run out on day 30.
  assert.equal(resolveEntitledPlan(rows, day(41)).plan, 'FREE');

  const upgrade = FAQ_GROUPS.flatMap((group) => group.entries).find((entry) => entry.id === 'upgrade')!;
  for (const sentence of [upgrade.answer, stackingCopyFor('CORE', 'MAX').detail]) {
    assert.match(sentence, /keeps its own end date and is not paused/);
    assert.doesNotMatch(sentence, /preserved|saved for later|resume/i);
  }
});

test('plan questions have one source, and refunds point at the policy section', () => {
  assert.match(read('../../pages/PricingPage.tsx'), /FaqList entries=\{PLAN_QUESTIONS\}/);
  assert.match(read('../../pages/FaqPage.tsx'), /<FaqList entries=\{group\.entries\} linkable \/>/);
  assert.match(read('../../pages/PricingPage.tsx'), /\/terms#refunds/);
  assert.match(read('../../pages/TermsPage.tsx'), /id="refunds"/);
});

test('the bug form has one category control and keeps its optional section open across a preview', () => {
  const source = read('../../pages/ReportBugPage.tsx');
  assert.equal(source.match(/id="bug-category"/g)?.length, 1);
  assert.doesNotMatch(source, /lp-chip|QUICK/);
  assert.match(source, /open=\{moreOpen\} onToggle=/);
  assert.doesNotMatch(source, /localStorage|sessionStorage/);
});

test('reduced motion and one pass for the About diagram, and its words are never hidden', () => {
  const page = read('../../pages/AboutPage.tsx');
  assert.match(page, /prefers-reduced-motion: reduce\)'\)\.matches\) return/);
  assert.match(page, /observer\.disconnect\(\);\s*\},/);
  assert.doesNotMatch(read('./public.css').match(/\.lp-flow\.is-drawn[^}]*\}/g)!.join(''), /opacity|visibility/);
});
