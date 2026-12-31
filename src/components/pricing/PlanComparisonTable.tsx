import React from 'react';
import { Check } from 'lucide-react';
import {
  LIMIT_COMPARISON_ROWS,
  PRICING_PLANS,
  SHARED_CAPABILITY_HEADER,
  SHARED_CAPABILITY_ROWS,
  USAGE_WINDOW_LABEL,
} from '../../lib/payments/pricing-presentation';

const titleCasePlan = (plan: string) => plan[0] + plan.slice(1).toLowerCase();

// The full comparison, in two honest parts: the five allowances that differ (a real table) and everything that
// is the same on every plan (one list, not a column of identical ticks). The table fits a 320px screen; its
// region still scrolls, from the keyboard too, when a visitor's text size makes it wider.
export function PlanComparisonTable() {
  return (
    <>
      <section id="compare" className="lp-compare" aria-labelledby="compare-title">
        <h2 id="compare-title" className="lp-h2">What changes with your plan</h2>
        <p className="lp-hint">The five allowances that differ, each {USAGE_WINDOW_LABEL}.</p>
        <p className="lp-hint lp-scrollnote">Scroll the table sideways to see every plan.</p>
        <div className="lp-tablewrap" tabIndex={0} role="region" aria-label="Plan comparison table">
          <table>
            <caption className="sr-only">Plan comparison across FREE, CORE, and MAX</caption>
            <thead>
              <tr>
                <th scope="col">Allowance</th>
                {PRICING_PLANS.map((card) => (
                  <th key={card.plan} scope="col" data-plan={card.plan}>
                    {titleCasePlan(card.plan)}
                    {card.badge && <span className="lp-plan__tag">{card.badge}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LIMIT_COMPARISON_ROWS.map((row) => (
                <tr key={row.action}>
                  <th scope="row">{row.label}</th>
                  {PRICING_PLANS.map((card) => (
                    <td key={card.plan} data-plan={card.plan}>{row.values[card.plan]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="lp-included" aria-labelledby="included-title">
        <h2 id="included-title" className="lp-h2">On every plan</h2>
        <p className="lp-hint">{SHARED_CAPABILITY_HEADER}</p>
        <ul>
          {SHARED_CAPABILITY_ROWS.map((row) => (
            <li key={row.label}>
              <Check size={15} aria-hidden="true" />
              <span>
                {row.label}
                <span className="sr-only">: included on FREE, CORE, and MAX</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
