import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useAuth } from '../../AuthProvider';
import { useAccess } from '../../payments/AccessProvider';
import { PlanCta } from '../../pricing/PricingCards';
import { LIMIT_COMPARISON_ROWS, PRICING_PLANS, USAGE_WINDOW_HOURS } from '../../../lib/payments/pricing-presentation';
import type { PaidPlan } from '../../../lib/payments/config';
import { SectionHeading } from './SectionHeading';

// Chat first, as in the approved design.
const LIMIT_ROWS = [...LIMIT_COMPARISON_ROWS].sort((a, b) => Number(b.action === 'CHAT') - Number(a.action === 'CHAT'));

// Prices, limits, buttons and checkout are the ones /pricing uses; only the card layout is this page's own.
export function PricingPanel() {
  const { isSignedIn } = useAuth();
  const access = useAccess();
  const [checkoutPlan, setCheckoutPlan] = useState<PaidPlan | null>(null);
  // Checkout is downloaded when a plan is chosen, not with the page.
  const [Checkout, setCheckout] = useState<typeof import('../../payments/CheckoutDialog').CheckoutDialog | null>(null);
  const [checkoutError, setCheckoutError] = useState(false);
  const selectPlan = (plan: PaidPlan) => {
    setCheckoutPlan(plan);
    setCheckoutError(false);
    import('../../payments/CheckoutDialog').then(
      (module) => setCheckout(() => module.CheckoutDialog),
      () => setCheckoutError(true),
    );
  };
  const currentPlan = isSignedIn ? access.plan : null;

  return (
    <section id="pricing" className="mn-section mn-pricing" aria-labelledby="mn-pricing-title">
      <div className="mn-container">
        <div className="mn-reveal">
          <SectionHeading
            id="mn-pricing-title"
            eyebrow="Plans and capacity"
            title="Room to"
            emphasis="learn."
            inline
            lead="Every capability is available on every plan. Paid access raises the amount you can do."
          />
        </div>
        <div className="mn-plans">
          {PRICING_PLANS.map((card) => (
            <article key={card.plan} className="mn-plan mn-reveal" data-plan={card.plan} aria-labelledby={`mn-plan-${card.plan}`}>
              <h3 id={`mn-plan-${card.plan}`}>{card.plan[0] + card.plan.slice(1).toLowerCase()}</h3>
              <p className="mn-plan__price">{card.priceLabel}</p>
              <p className="mn-plan__term">{card.isPaid ? `${card.accessDays} days of access, paid once` : 'Always free'}</p>
              <p className="mn-plan__window">In every rolling {USAGE_WINDOW_HOURS}-hour window</p>
              <ul>
                {LIMIT_ROWS.map((row) => (
                  <li key={row.action}>
                    <Check size={14} aria-hidden="true" />
                    <span>
                      {row.values[card.plan]} {row.label.replace(/^(Chat|Sources)/, (word) => word.toLowerCase())}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mn-plan__cta">
                <PlanCta card={card} isCurrent={currentPlan === card.plan} isSignedIn={isSignedIn} onSelectPaid={selectPlan} />
              </div>
            </article>
          ))}
        </div>
        <p className="mn-note">
          Capacity becomes available again as each completed action ages out of the rolling {USAGE_WINDOW_HOURS}-hour
          window. Paid plans are one-time payments, with no automatic renewal.{' '}
          <Link to="/pricing">Compare plans in full</Link>
        </p>
      </div>

      {checkoutError && (
        <p className="mn-container mn-note" role="alert">Checkout didn’t load. Reload the page and try again.</p>
      )}
      {checkoutPlan && Checkout && (
        <Checkout isOpen plan={checkoutPlan} currentPlan={currentPlan} onClose={() => setCheckoutPlan(null)} />
      )}
    </section>
  );
}
