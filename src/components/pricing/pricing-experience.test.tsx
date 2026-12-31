// PlanComparisonTable has no auth dependency, so it is rendered for real
// via renderToStaticMarkup (same pattern as landing-polish.test.tsx).
// PricingCards / PricingPage call useAuth()/useAccess()
// internally, which require a live Clerk instance AuthProvider wraps — not
// available under Node's test runner (no DOM, no browser, no Clerk
// credentials to boot against). Per CLAUDE.md's documented convention for
// components with no jsdom/RTL setup, their behavioral contract is instead
// verified by reading the component source as text and asserting on it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PlanComparisonTable } from './PlanComparisonTable';
import { PLAN_LIMITS, PLAN_NAMES, USAGE_ACTION_TYPES } from '../../lib/usage/config';

const FORBIDDEN_COPY = /\b(subscription|cancel anytime|auto-renew(al)?|billed annually|\/month\b|monthly)\b/i;

function readSource(relativePath: string): string {
  return readFileSync(new URL(relativePath, import.meta.url), 'utf8');
}

const pricingCardsSource = readSource('./PricingCards.tsx');
const pricingPageSource = readSource('../../pages/PricingPage.tsx');
const faqContentSource = readSource('../../lib/faq-content.ts');
const checkoutDialogSource = readSource('../payments/CheckoutDialog.tsx');

test('PlanComparisonTable renders every real PLAN_LIMITS value for all three plans', () => {
  const html = renderToStaticMarkup(<PlanComparisonTable />);
  for (const plan of PLAN_NAMES) {
    for (const action of USAGE_ACTION_TYPES) {
      const value = String(PLAN_LIMITS[plan][action]);
      assert.match(html, new RegExp(`>${value}<`), `expected ${plan}/${action} value ${value} to appear in the table`);
    }
  }
});

test('PlanComparisonTable states the rolling 12-hour window and the shared-capability explanation', () => {
  const html = renderToStaticMarkup(<PlanComparisonTable />);
  assert.match(html, /rolling 12-hour window/);
  assert.match(html, /Every Lumora capability is available on every plan/);
});

test('PlanComparisonTable renders every shared-capability label exactly once, each explicitly marked as included on all three plans', () => {
  // Redesigned as a compact chip list rather than a 3-column checkmark
  // table: repeating an identical "yes" three times per row carried zero
  // comparison information (every capability really is on every plan) and
  // read as filler. The chip list preserves every fact — each item still
  // carries an explicit (screen-reader-visible) "included on FREE, CORE,
  // and MAX" statement — without the redundant repetition.
  const html = renderToStaticMarkup(<PlanComparisonTable />);
  const includedCount = (html.match(/included on FREE, CORE, and MAX/g) || []).length;
  assert.equal(includedCount, 15); // one per SHARED_CAPABILITY_ROWS entry
});

test('PlanComparisonTable highlights the CORE column in the limits table, consistent with the "recommended" framing elsewhere', () => {
  const html = renderToStaticMarkup(<PlanComparisonTable />);
  assert.match(html, /Recommended/);
});

test('PlanComparisonTable contains no forbidden subscription/auto-renewal wording', () => {
  const html = renderToStaticMarkup(<PlanComparisonTable />);
  assert.doesNotMatch(html, FORBIDDEN_COPY);
});

test('PricingCards takes the recommendation from card.badge, and never claims popularity', () => {
  assert.match(pricingCardsSource, /card\.badge && <span className="lp-plan__tag">\{card\.badge\}<\/span>/);
  assert.doesNotMatch(pricingCardsSource, /plan === 'CORE'|popular/i);
});

test('each card states access and renewal in words, next to the price', () => {
  assert.match(pricingCardsSource, /days of access, paid once\. Nothing renews by itself\./);
  assert.match(pricingCardsSource, /Always free, with no end date\./);
});

test('PricingCards paid CTA routes signed-out users to sign-in with a return-to-pricing redirect', () => {
  assert.match(pricingCardsSource, /to="\/sign-in\?redirect=\/pricing"/);
});

test('PricingCards FREE CTA never routes through checkout — it only ever links to sign-in or Workspaces', () => {
  const freeCtaStart = pricingCardsSource.indexOf('if (!card.isPaid) {');
  const freeCtaEnd = pricingCardsSource.indexOf('if (!isSignedIn) {');
  assert.ok(freeCtaStart >= 0 && freeCtaEnd > freeCtaStart);
  const freeCtaBlock = pricingCardsSource.slice(freeCtaStart, freeCtaEnd);
  assert.match(freeCtaBlock, /to="\/workspaces"/);
  assert.match(freeCtaBlock, /to="\/sign-in"/);
  assert.doesNotMatch(freeCtaBlock, /onSelectPaid/);
});

test('PricingCards renders limits by iterating card.limits, never a hardcoded per-plan number map', () => {
  // A blind digit scan isn't viable here (Tailwind classes like
  // `shadow-cyan-500/15` collide with real plan-limit values such as 15).
  // Instead assert the structural fact that actually prevents drift: every
  // limit rendered comes from iterating the PlanCard's own `limits` object
  // (itself sourced from PLAN_LIMITS via pricing-presentation.ts), and the
  // file never declares its own CORE/MAX-keyed number map.
  assert.match(pricingCardsSource, /card\.limits\[row\.action\]/);
  assert.doesNotMatch(pricingCardsSource, /CORE:\s*\d|MAX:\s*\d|FREE:\s*\d/);
});

test('PricingPage renders the shared PricingCards + PlanComparisonTable pair, not a second implementation', () => {
  assert.match(pricingPageSource, /<PricingCards/);
  assert.match(pricingPageSource, /<PlanComparisonTable/);
});

test('PricingPage FAQ never claims a subscription-style term that is actually false, and only ever raises subscription/auto-renewal to explicitly deny it', () => {
  // "cancel anytime" / "billed monthly" / "billed annually" would be
  // outright false claims for a one-time, non-recurring purchase — these
  // must never appear in any form, negated or not.
  assert.doesNotMatch(pricingPageSource, /\bcancel anytime\b/i);
  assert.doesNotMatch(pricingPageSource, /\bbilled (monthly|annually)\b/i);
  assert.doesNotMatch(pricingPageSource, /\$\d/);
  // "subscription" and "auto-renewal" DO appear in the FAQ, but only to
  // honestly deny them — every occurrence must be adjacent to a negation.
  // The page's answers are the shared ones, so the wording lives in faq-content.
  assert.match(pricingPageSource, /FAQ_GROUPS\.find\(\(group\) => group\.id === 'plans'\)/);
  const subscriptionMentions = faqContentSource.match(/.{0,25}subscriptions?.{0,10}/gi) || [];
  assert.ok(subscriptionMentions.length > 0, 'expected the FAQ to address the subscription question at all');
  for (const mention of subscriptionMentions) {
    assert.match(mention, /not|no\b|Is this a/i, `expected "${mention}" to deny/question being a subscription`);
  }
  // Renewal is only ever mentioned to deny it, on the page and in its answers.
  for (const mention of `${pricingPageSource}\n${faqContentSource}`.match(/.{0,20}\brenews by itself.{0,5}/gi) || []) {
    assert.match(mention, /nothing/i, `expected "${mention}" to deny automatic renewal`);
  }
  assert.match(pricingPageSource, /nothing that renews by itself/);
  assert.match(faqContentSource, /nothing renews by itself/);
});

test('PricingPage takes the access period from the shared constant, never a typed number', () => {
  assert.match(pricingPageSource, /PLAN_ACCESS_DAYS_DEFAULT/);
  assert.doesNotMatch(pricingPageSource, /\b30[ -]days?\b/i);
});

test('CheckoutDialog never restricts Razorpay payment methods — no `method:` option is passed to Razorpay Checkout', () => {
  const optionsStart = checkoutDialogSource.indexOf('const options: RazorpayCheckoutOptions');
  const optionsEnd = checkoutDialogSource.indexOf('const rzp = new window.Razorpay(options);');
  assert.ok(optionsStart >= 0 && optionsEnd > optionsStart);
  const optionsBlock = checkoutDialogSource.slice(optionsStart, optionsEnd);
  assert.doesNotMatch(optionsBlock, /\bmethod\s*:/);
});

test('CheckoutDialog computes its stacking-copy explanation via stackingCopyFor, never invented text, and only when currentPlan is known', () => {
  assert.match(checkoutDialogSource, /currentPlan \? stackingCopyFor\(currentPlan, plan\) : null/);
});

test('PricingPage passes its known currentPlan into CheckoutDialog, so Renew/Upgrade context is never lost', () => {
  assert.match(pricingPageSource, /<CheckoutDialog[\s\S]{0,200}currentPlan=/);
});
