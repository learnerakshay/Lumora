import React, { startTransition, useCallback, useEffect, useState } from 'react';
import { MidnightHeader } from '../components/landing/midnight/MidnightHeader';
import { MidnightHero } from '../components/landing/midnight/MidnightHero';
import { EntryStrip } from '../components/landing/midnight/EntryStrip';
import { MidnightFooter } from '../components/landing/midnight/MidnightFooter';
import { followHash } from '../components/public/followHash';
import { usePageMeta } from '../components/public/usePageMeta';
import '../components/landing/midnight/midnight-base.css';
import '../components/landing/midnight/midnight.css';

type BelowFold = typeof import('../components/landing/midnight/BelowFold');
// Kept across route changes, so coming back to "/" renders the whole page at once.
let loadedBelowFold: BelowFold | null = null;

/**
 * Everything under the hero is its own chunk, rendered after the hero has painted: on a slow phone,
 * laying out the whole page first held the artwork back by more than a second.
 */
function useBelowFold() {
  const [module, setModule] = useState(loadedBelowFold);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (module) return;
    const stop = new AbortController();
    const load = () => {
      stop.abort();
      import('../components/landing/midnight/BelowFold').then(
        // A transition lets React yield while it renders, so early taps are not stuck behind it.
        (next) => startTransition(() => setModule((loadedBelowFold = next))),
        () => setFailed(true),
      );
    };
    const afterPaint = () => requestAnimationFrame(() => setTimeout(load));
    // A /#section link, or a reader who is already moving, cannot wait for the artwork.
    if (window.location.hash) load();
    else {
      // Not on tap or click: rendering the page inside a press on a source card made that press slow.
      for (const type of ['wheel', 'touchmove', 'scroll', 'hashchange']) {
        window.addEventListener(type, load, { signal: stop.signal, passive: true });
      }
      window.addEventListener('keydown', (event) => event.key === 'Tab' && load(), { signal: stop.signal });
      const artwork = document.querySelector<HTMLImageElement>('.mn-nebula');
      if (!artwork || artwork.complete) afterPaint();
      else {
        artwork.addEventListener('load', afterPaint, { signal: stop.signal });
        artwork.addEventListener('error', afterPaint, { signal: stop.signal });
      }
      // Slow artwork and background tabs (no animation frames) must not leave the page short.
      const cap = setTimeout(load, 2500);
      stop.signal.addEventListener('abort', () => clearTimeout(cap));
    }
    return () => stop.abort();
  }, [module]);

  return { module, failed };
}

export function HomePage() {
  const { module: below, failed } = useBelowFold();
  const [complete, setComplete] = useState(false);
  const markComplete = useCallback(() => setComplete(true), []);
  usePageMeta(
    'Lumora — AI Knowledge Workspace',
    'Bring PDFs, web pages, videos and notes into a Workspace, explore answers grounded in your sources with citations, and see which skills to build next.',
    '/',
  );

  // This chunk loads after the browser has already tried, and missed, its own jump to /#section.
  useEffect(() => {
    const target = complete && document.getElementById(window.location.hash.slice(1));
    if (target) return followHash(target);
  }, [complete]);

  return (
    <div className="midnight">
      <a className="mn-skip" href="#main">Skip to content</a>
      <MidnightHeader sectionsReady={complete} />
      <main id="main" tabIndex={-1}>
        {/* The galaxy starts once the sections are laid out, so the two never stall the same press. */}
        <MidnightHero settled={complete || failed} />
        <EntryStrip />
        {below && <below.BelowFoldSections onComplete={markComplete} />}
        {failed && (
          <div className="mn-container mn-load-error" role="alert">
            <p>The rest of this page didn’t load. Check your connection, then reload.</p>
            <button type="button" className="mn-btn mn-btn--secondary" onClick={() => window.location.reload()}>Reload page</button>
          </div>
        )}
      </main>
      {(complete || failed) && <MidnightFooter />}
    </div>
  );
}
