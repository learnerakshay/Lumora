// The one pinned scene on the page: vertical scroll drives the three workflow chapters sideways.
// Without it (small or short screen, touch, reduced motion, no JS chunk) the chapters are a plain stack.

export const PIN_QUERY =
  '(min-width: 1024px) and (min-height: 650px) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export interface Box {
  left: number;
  width: number;
}

/** Track offset that centres a card, clamped to the travel available. */
export function cardOffset(card: Box, viewportWidth: number, travel: number) {
  return Math.min(travel, Math.max(0, card.left - (viewportWidth - card.width) / 2));
}

/** The chapter whose resting offset is closest to where the track is now. */
export function nearestChapter(x: number, offsets: number[]) {
  return offsets.reduce((best, offset, index) => (Math.abs(offset - x) < Math.abs(offsets[best] - x) ? index : best), 0);
}

export interface Journey {
  jump(index: number): void;
  destroy(): void;
}

// ScrollTrigger keeps an animation-frame loop running until disabled, even with no triggers left.
let parked = false;

export function mountJourney(root: HTMLElement, onActive: (index: number) => void): Journey {
  const query = window.matchMedia(PIN_QUERY);
  const viewport = root.querySelector<HTMLElement>('.mn-journey__viewport')!;
  const track = root.querySelector<HTMLElement>('.mn-journey__track')!;
  const cards = Array.from(track.children) as HTMLElement[];
  const fill = root.querySelector<HTMLElement>('.mn-journey__fill')!;

  let generation = 0;
  let teardown: (() => void) | null = null;
  let jump: Journey['jump'] = () => {};
  let resizeTimer = 0;

  const headerHeight = () => document.querySelector<HTMLElement>('.mn-header')?.offsetHeight ?? 0;
  const travel = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
  const offsets = () =>
    cards.map((card) => cardOffset({ left: card.offsetLeft - cards[0].offsetLeft, width: card.offsetWidth }, viewport.clientWidth, travel()));
  // Pin only when the whole scene fits under the header and there is something to travel.
  const fits = () => root.offsetHeight <= window.innerHeight - headerHeight() && travel() > 80;

  const disable = () => {
    generation += 1;
    teardown?.();
    teardown = null;
    jump = () => {};
    root.classList.remove('is-horizontal');
    onActive(0);
  };

  const enable = async () => {
    const run = ++generation;
    let libraries;
    try {
      libraries = await Promise.all([import('gsap'), import('gsap/ScrollTrigger'), document.fonts.ready]);
    } catch {
      return; // offline or a stale deploy: the stacked chapters stay
    }
    if (run !== generation) return;
    const [{ gsap }, { ScrollTrigger }] = libraries;
    gsap.registerPlugin(ScrollTrigger);
    if (parked) {
      // shortcut: GSAP 3.15's enable() subscribes its global media and matchMedia listeners again on every
      // call and disable() never removes them (two leaked per visit). The first set is still live, so skip
      // re-subscribing. Re-check listener counts across route round trips when upgrading GSAP.
      const { matchMedia, addEventListener } = gsap;
      gsap.matchMedia = (() => ({ add: () => {} })) as unknown as typeof gsap.matchMedia;
      gsap.addEventListener = () => {};
      try {
        ScrollTrigger.enable();
      } finally {
        Object.assign(gsap, { matchMedia, addEventListener });
      }
      parked = false;
    }
    root.classList.add('is-horizontal');
    if (!fits()) {
      root.classList.remove('is-horizontal');
      return;
    }

    const top = () => headerHeight() + Math.max(8, (window.innerHeight - headerHeight() - root.offsetHeight) / 2);
    const context = gsap.context(() => {
      const paint = () => {
        const x = -Number(gsap.getProperty(track, 'x'));
        const distance = travel();
        fill.style.transform = `scaleX(${(1 + (distance ? x / distance : 0) * (cards.length - 1)) / cards.length})`;
        onActive(nearestChapter(x, offsets()));
      };
      const tween = gsap.to(track, {
        x: () => -travel(),
        ease: 'none',
        onUpdate: paint,
        scrollTrigger: {
          trigger: root,
          pin: true,
          start: () => `top ${top()}px`,
          end: () => `+=${travel()}`,
          scrub: 0.3,
          invalidateOnRefresh: true,
          onRefresh: paint,
        },
      });
      paint();
      jump = (index) => {
        window.scrollTo({ top: tween.scrollTrigger!.start + offsets()[index], behavior: 'smooth' });
      };
    }, root);
    teardown = () => {
      context.revert();
      if (!ScrollTrigger.getAll().length) {
        ScrollTrigger.disable();
        parked = true;
      }
    };
    window.dispatchEvent(new Event('mn:layout')); // the pin spacer just moved everything below
  };

  const apply = () => {
    disable();
    if (query.matches) void enable();
  };

  // ScrollTrigger re-measures on resize by itself; only a change of mode needs a rebuild.
  const onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (query.matches && (!teardown || !fits())) apply();
    }, 250);
  };

  apply();
  query.addEventListener('change', apply);
  window.addEventListener('resize', onResize);

  return {
    jump: (index) => jump(index),
    destroy() {
      window.clearTimeout(resizeTimer);
      query.removeEventListener('change', apply);
      window.removeEventListener('resize', onResize);
      disable();
    },
  };
}
