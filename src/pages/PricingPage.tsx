import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../components/AuthProvider';
import { useAccess } from '../components/payments/AccessProvider';
import { CheckoutDialog } from '../components/payments/CheckoutDialog';
import { PricingCards } from '../components/pricing/PricingCards';
import { PlanComparisonTable } from '../components/pricing/PlanComparisonTable';
import { FaqList } from '../components/public/FaqList';
import { Breadcrumbs, PublicLayout } from '../components/public/PublicLayout';
import { FAQ_GROUPS } from '../lib/faq-content';
import { USAGE_WINDOW_HOURS } from '../lib/payments/pricing-presentation';
import { PLAN_PRICING_PAISE, PLAN_ACCESS_DAYS_DEFAULT, type PaidPlan } from '../lib/payments/config';
import { PLAN_LIMITS } from '../lib/usage/config';

// The reason behind "Recommended", worked out from the real prices and limits so it cannot go stale.
const CORE_TIMES_FREE = Math.round(PLAN_LIMITS.CORE.CHAT / PLAN_LIMITS.FREE.CHAT);
const MAX_TIMES_CORE_PRICE = Math.round(PLAN_PRICING_PAISE.MAX.launchAmount / PLAN_PRICING_PAISE.CORE.launchAmount);

// The same answers /faq gives about plans, payments and refunds.
const PLAN_QUESTIONS = FAQ_GROUPS.find((group) => group.id === 'plans')!.entries;

export function PricingPage() {
  const { isSignedIn } = useAuth();
  const access = useAccess();
  const [checkoutPlan, setCheckoutPlan] = useState<PaidPlan | null>(null);

  return (
    <PublicLayout
      title="Pricing — Lumora"
      description={`FREE, CORE and MAX plans for Lumora: limits, one-time ${PLAN_ACCESS_DAYS_DEFAULT}-day access and how renewal works.`}
      path="/pricing"
    >
      <div className="lp-page lp-pricing">
        <Breadcrumbs trail={[{ label: 'Pricing' }]} />

        <header className="lp-head lp-head--center">
          <h1 className="lp-h1">
            {/* On its own line on phones, so the fallback font and the web font break in the same place. */}
            Simple, <span className="lp-keep"><em className="mn-em">one-time</em> pricing</span>
          </h1>
          <p className="lp-lead">
            Every plan has every feature. Paying raises your allowances for {PLAN_ACCESS_DAYS_DEFAULT} days, with
            nothing that renews by itself.
          </p>
        </header>

        <p className="lp-window">
          Allowances are per rolling {USAGE_WINDOW_HOURS}-hour window: each action frees up{' '}
          {USAGE_WINDOW_HOURS} hours after you use it.
        </p>

        {/* The cards head themselves with h3; this keeps the outline h1, h2, h3. */}
        <h2 className="sr-only">Plans</h2>
        <PricingCards currentPlan={isSignedIn ? access.plan : null} onSelectPaid={setCheckoutPlan} />
        <p className="lp-why">
          Why Core is recommended: {CORE_TIMES_FREE} times Free’s chat answers, and Max costs about{' '}
          {MAX_TIMES_CORE_PRICE} times as much. <a href="#compare" className="lp-link">Compare all five allowances</a>
        </p>

        <PlanComparisonTable />

        <section className="lp-faqgroup lp-pricing__faq" aria-labelledby="pricing-faq-title">
          <h2 id="pricing-faq-title" className="lp-h2">Before you pay</h2>
          <FaqList entries={PLAN_QUESTIONS} />
          <p className="lp-hint">
            The full wording is in <Link to="/terms#refunds" className="lp-link">Terms: Refunds and Cancellation</Link>.
          </p>
        </section>
      </div>

      {checkoutPlan && (
        <CheckoutDialog
          isOpen={Boolean(checkoutPlan)}
          plan={checkoutPlan}
          currentPlan={isSignedIn ? access.plan : null}
          onClose={() => setCheckoutPlan(null)}
        />
      )}
    </PublicLayout>
  );
}
