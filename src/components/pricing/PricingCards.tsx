import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useAuth } from '../AuthProvider';
import { LIMIT_COMPARISON_ROWS, PRICING_PLANS, type PlanCard } from '../../lib/payments/pricing-presentation';
import type { PaidPlan } from '../../lib/payments/config';
import type { PlanName } from '../../lib/usage/config';

interface PricingCardsProps {
  currentPlan?: PlanName | null;
  onSelectPaid: (plan: PaidPlan) => void;
}

// The two allowances people compare first. The table below the cards carries all of them.
const PRINCIPAL = LIMIT_COMPARISON_ROWS.filter((row) => row.action === 'CHAT' || row.action === 'INGESTION').sort(
  (a) => (a.action === 'CHAT' ? -1 : 1),
);

export const planName = (plan: PlanName) => plan[0] + plan.slice(1).toLowerCase();

// FREE / CORE / MAX summary cards: name, price, access, renewal, principal allowances, action. Every price and
// limit comes from PRICING_PLANS, derived from PLAN_LIMITS and PLAN_PRICING_PAISE, so nothing here can drift.
export function PricingCards({ currentPlan, onSelectPaid }: PricingCardsProps) {
  const { isSignedIn } = useAuth();

  return (
    <div className="lp-plans">
      {PRICING_PLANS.map((card) => (
        <article key={card.plan} className="lp-plan" data-plan={card.plan} aria-labelledby={`plan-${card.plan}`}>
          <div className="lp-plan__name">
            <h3 id={`plan-${card.plan}`}>{planName(card.plan)}</h3>
            {card.badge && <span className="lp-plan__tag">{card.badge}</span>}
            {currentPlan === card.plan && <span className="lp-plan__tag lp-plan__tag--yours">Your plan</span>}
          </div>
          <p className="lp-plan__price">{card.priceLabel}</p>
          <p className="lp-plan__list">{card.isPaid ? 'One-time price.' : 'No payment needed.'}</p>
          <p className="lp-plan__term">
            {card.isPaid ? `${card.accessDays} days of access, paid once. Nothing renews by itself.` : 'Always free, with no end date.'}
          </p>
          <ul>
            {PRINCIPAL.map((row) => (
              <li key={row.action}>
                <Check size={15} aria-hidden="true" />
                <span>
                  <strong>{card.limits[row.action]}</strong> {row.label.toLowerCase()}
                </span>
              </li>
            ))}
          </ul>
          <div className="lp-plan__cta">
            <PlanCta card={card} isCurrent={currentPlan === card.plan} isSignedIn={isSignedIn} onSelectPaid={onSelectPaid} />
          </div>
        </article>
      ))}
    </div>
  );
}

export function PlanCta({
  card,
  isCurrent,
  isSignedIn,
  onSelectPaid,
}: {
  card: PlanCard;
  isCurrent: boolean;
  isSignedIn: boolean;
  onSelectPaid: (plan: PaidPlan) => void;
}) {
  const name = planName(card.plan);
  // One button system for every plan: Core filled, Max edged in violet, Free plain.
  const paidClass = card.badge ? 'mn-btn mn-btn--primary w-full' : 'mn-btn mn-btn--secondary mn-btn--violet w-full';
  const quietClass = 'mn-btn mn-btn--secondary w-full';

  if (!card.isPaid) {
    return isSignedIn ? (
      <Link to="/workspaces" className={quietClass}>
        Go to Workspaces
      </Link>
    ) : (
      <Link to="/sign-in" className={quietClass}>
        Start free
      </Link>
    );
  }

  if (!isSignedIn) {
    return (
      <Link to="/sign-in?redirect=/pricing" className={paidClass}>
        Get {name}
      </Link>
    );
  }

  if (isCurrent) {
    return (
      <span
        className="mn-btn lp-current w-full"
        aria-label={`${name} is your current plan`}
      >
        <Check size={16} aria-hidden="true" />
        Your current plan
      </span>
    );
  }

  return (
    <button type="button" onClick={() => onSelectPaid(card.plan as PaidPlan)} className={paidClass}>
      Get {name}
    </button>
  );
}
