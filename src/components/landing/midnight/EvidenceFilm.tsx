import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { nextFilmPhase, type FilmEvent, type FilmPhase } from './filmPhase';

const POSTER = '/landing/evidence-proof-poster.webp'; // the film's own final frame
const DESCRIPTION =
  'Illustration: passages from three sources converge, one passage is highlighted as evidence, and it links to a checked answer.';
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)');

// Once it has played through, coming back to the page shows the final frame and a replay button.
let watched = false;

export function EvidenceFilm() {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<FilmPhase>(watched ? 'ended' : 'idle');
  const send = (event: FilmEvent) => setPhase((current) => nextFilmPhase(current, event, !reducedMotion().matches));

  useEffect(() => {
    let inView = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.5;
        send(inView && !document.hidden ? 'visible' : 'hidden');
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(frameRef.current!);
    const onVisibility = () => send(!document.hidden && inView ? 'visible' : 'hidden');
    const preference = reducedMotion();
    const onPreference = () => preference.matches && send('pause');
    document.addEventListener('visibilitychange', onVisibility);
    preference.addEventListener('change', onPreference);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      preference.removeEventListener('change', onPreference);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (phase === 'ended') watched = true;
    if (phase !== 'playing') {
      video.pause();
      return;
    }
    if (video.ended) video.currentTime = 0;
    // AbortError only means a pause arrived before playback began.
    video.play().catch((error: DOMException) => error.name !== 'AbortError' && send('rejected'));
  }, [phase]);

  const control =
    phase === 'playing'
      ? { label: 'Pause the evidence film', Icon: Pause, event: 'pause' as const }
      : phase === 'ended'
        ? { label: 'Replay the evidence film', Icon: RotateCcw, event: 'play' as const }
        : { label: 'Play the evidence film', Icon: Play, event: 'play' as const };

  return (
    <div ref={frameRef} className="mn-film" data-phase={phase}>
      {phase === 'failed' ? (
        <img src={POSTER} alt={DESCRIPTION} width={1120} height={160} />
      ) : (
        <video
          ref={videoRef}
          aria-label={DESCRIPTION}
          width={1120}
          height={160}
          muted
          playsInline
          preload="none"
          poster={POSTER}
          onEnded={() => send('ended')}
        >
          <source src="/landing/evidence-proof.mp4" type="video/mp4" onError={() => send('error')} />
        </video>
      )}
      <span className="mn-film__tag">Source</span>
      <span className="mn-film__tag">Evidence</span>
      {phase !== 'failed' && (
        <button type="button" className="mn-film__control" aria-label={control.label} title={control.label} onClick={() => send(control.event)}>
          <control.Icon size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
