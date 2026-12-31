import React, { startTransition, useEffect, useState } from 'react';
import { WorkflowSection } from './WorkflowSection';
import { EvidenceSection } from './EvidenceSection';
import { BentoSection } from './BentoSection';
import { CareerSection } from './CareerSection';
import { PricingPanel } from './PricingPanel';
import { FaqSection } from './FaqSection';
import { ClosingSection } from './ClosingSection';

/**
 * Loaded by HomePage once the hero has painted, and laid out in two batches: one layout of the whole page
 * held a slow phone's main thread for over a third of a second. A /#section link needs it all at once.
 */
export function BelowFoldSections({ onComplete }: { onComplete(): void }) {
  const [rest, setRest] = useState(() => Boolean(window.location.hash));

  useEffect(() => {
    if (rest) return onComplete();
    const timer = setTimeout(() => startTransition(() => setRest(true)), 60);
    return () => clearTimeout(timer);
  }, [rest, onComplete]);

  return (
    <>
      <WorkflowSection />
      <EvidenceSection />
      {rest && (
        <>
          <BentoSection />
          <CareerSection />
          <PricingPanel />
          <FaqSection />
          <ClosingSection />
        </>
      )}
    </>
  );
}
