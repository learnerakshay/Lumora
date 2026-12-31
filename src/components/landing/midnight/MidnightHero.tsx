import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppWindow, BookOpen, Check, FileText, Pause, Play, SquarePlay } from 'lucide-react';
import { useAuth } from '../../AuthProvider';
import { connectionCurve, connectionPath } from './connectionPath';
import { GalaxyCanvas, type Pulse } from './GalaxyCanvas';
import type { StageLayout } from './galaxy/createGalaxyScene';

// Galaxy core as a fraction of the stage. The artwork, glow, canvas and connectors all use it.
const CORE = { x: 0.5, y: 0.51 };

const SOURCES = [
  { id: 'pdf', title: 'Research.pdf', type: 'PDF document', Icon: FileText, accent: '#f4aa90' },
  { id: 'web', title: 'Documentation', type: 'Web source', Icon: AppWindow, accent: '#79cfff' },
  { id: 'notes', title: 'Learning notes', type: 'Text source', Icon: BookOpen, accent: '#b8a1ff' },
  { id: 'video', title: 'Lecture video', type: 'Video transcript', Icon: SquarePlay, accent: '#79e5c7' },
];
const ACCENTS = SOURCES.map((source) => source.accent);

// A visitor's pause holds for the rest of the page visit.
let pausedThisVisit = false;

export function MidnightHero({ settled }: { settled: boolean }) {
  const { isSignedIn } = useAuth();
  const stageRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<StageLayout | null>(null);
  // One source at a time, as in the approved prototype; pressing it again clears it.
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [pulse, setPulse] = useState<Pulse>(null);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(pausedThisVisit);
  const [announcement, setAnnouncement] = useState('');
  const active = useMemo(
    () => SOURCES.map((_, index) => index === selected || index === hovered || index === focused),
    [selected, hovered, focused],
  );

  // Connectors follow the cards' real boxes, so they stay attached at every width and after the font swap.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const cards = Array.from(stage.querySelectorAll<HTMLElement>('.mn-source'));
    const measure = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;
      const core = { x: width * CORE.x, y: height * CORE.y };
      const curves = cards.map((card) =>
        connectionCurve({ x: card.offsetLeft, y: card.offsetTop, width: card.offsetWidth, height: card.offsetHeight }, core),
      );
      setLayout({ width, height, core, curves });
    };
    measure();
    const observer = new ResizeObserver(measure);
    [stage, ...cards].forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const choose = (index: number) => {
    const next = selected === index ? null : index;
    setSelected(next);
    setAnnouncement(`${SOURCES[index].title} ${next === null ? 'deselected' : 'selected'}`);
    if (next !== null) setPulse((previous) => ({ index: next, n: (previous?.n ?? 0) + 1 }));
  };

  const togglePause = () => {
    pausedThisVisit = !paused;
    setPaused(pausedThisVisit);
  };

  return (
    <section id="overview" className="mn-hero" aria-labelledby="mn-hero-title">
      <div className="mn-hero__grid">
        <div>
          <p className="mn-eyebrow">
            <span className="mn-dot" aria-hidden="true" />
            AI knowledge &amp; career Workspace
          </p>
          <h1 id="mn-hero-title" className="mn-h1">
            Turn information <br className="mn-br" />
            into <em className="mn-em">understanding.</em>
          </h1>
          <p className="mn-lead">
            Bring your sources together, explore answers grounded in evidence, and discover what to learn next.
          </p>
          <div className="mn-cta">
            <Link to={isSignedIn ? '/workspaces' : '/sign-in'} className="mn-btn mn-btn--primary">Start your Workspace</Link>
            <a href="#grounding" className="mn-btn mn-btn--secondary">Try the demo</a>
          </div>
          <ul className="mn-benefits">
            <li>Grounded answers</li>
            <li>Private Workspaces</li>
            <li>Career insights</li>
          </ul>
        </div>

        <div>
          <div className="mn-stage__label">
            <span>
              <span className="mn-dot" aria-hidden="true" />
              Explore the source network
            </span>
            <span>
              <span className="mn-stage__status">{selected === null ? 'Interactive' : `${SOURCES[selected].title} selected`}</span>
              {live && (
                <button
                  type="button"
                  className="mn-motion"
                  aria-label={paused ? 'Play galaxy motion' : 'Pause galaxy motion'}
                  title={paused ? 'Play galaxy motion' : 'Pause galaxy motion'}
                  onClick={togglePause}
                >
                  {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                </button>
              )}
            </span>
          </div>
          <p className="sr-only" role="status">{announcement}</p>

          <div ref={stageRef} className={`mn-stage${live ? ' is-live' : ''}`} role="group" aria-label="Source network">
            <picture>
              {/* The artwork is soft light; phones get the quarter-weight copy. */}
              <source media="(max-width: 767px)" srcSet="/landing/galaxy-nebula-768.webp" />
              <img className="mn-nebula" src="/landing/galaxy-nebula.webp" alt="" width={1536} height={1024} decoding="async" fetchPriority="high" />
            </picture>
            <GalaxyCanvas start={settled} stageRef={stageRef} layout={layout} accents={ACCENTS} active={active} pulse={pulse} paused={paused} onLiveChange={setLive} />
            <div className="mn-core" aria-hidden="true" />
            <svg className="mn-links" aria-hidden="true">
              {layout?.curves.map((curve, index) => {
                const { id, accent } = SOURCES[index];
                return (
                  <React.Fragment key={id}>
                    <linearGradient id={`mn-stream-${id}`} gradientUnits="userSpaceOnUse" x1={curve[0].x} y1={curve[0].y} x2={curve[3].x} y2={curve[3].y}>
                      <stop offset="0" stopColor={accent} />
                      <stop offset="0.65" stopColor={accent} stopOpacity="0.75" />
                      <stop offset="1" stopColor={accent} stopOpacity="0.1" />
                    </linearGradient>
                    <path d={connectionPath(curve)} stroke={`url(#mn-stream-${id})`} className={`mn-link mn-link--${id}${active[index] ? ' is-active' : ''}`} />
                  </React.Fragment>
                );
              })}
            </svg>
            {SOURCES.map(({ id, title, type, Icon, accent }, index) => (
              <button
                key={id}
                type="button"
                className={`mn-source mn-source--${id}`}
                style={{ '--accent': accent } as React.CSSProperties}
                aria-pressed={selected === index}
                onClick={() => choose(index)}
                onPointerEnter={(event) => event.pointerType !== 'touch' && setHovered(index)}
                onPointerLeave={() => setHovered(null)}
                onFocus={(event) => event.currentTarget.matches(':focus-visible') && setFocused(index)}
                onBlur={() => setFocused(null)}
              >
                <span className="mn-source__icon" aria-hidden="true">
                  <Icon size={17} />
                </span>
                <span>
                  <span className="mn-source__title">{title}</span>
                  <span className="mn-source__type">{type}</span>
                </span>
                {selected === index && (
                  <span className="mn-source__check" aria-hidden="true">
                    <Check size={10} strokeWidth={3.5} />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
