// The proof film plays once per page visit. Scrolling away only interrupts it; a visitor's pause is kept.
export type FilmPhase = 'idle' | 'playing' | 'paused' | 'interrupted' | 'ended' | 'failed';
export type FilmEvent = 'visible' | 'hidden' | 'play' | 'pause' | 'ended' | 'rejected' | 'error';

export function nextFilmPhase(phase: FilmPhase, event: FilmEvent, autoplay: boolean): FilmPhase {
  if (phase === 'failed') return phase;
  switch (event) {
    case 'visible':
      return phase === 'interrupted' || (phase === 'idle' && autoplay) ? 'playing' : phase;
    case 'hidden':
      return phase === 'playing' ? 'interrupted' : phase;
    case 'play':
      return 'playing';
    case 'pause':
      return phase === 'playing' || phase === 'interrupted' ? 'paused' : phase;
    case 'ended':
      return 'ended';
    case 'rejected': // autoplay refused: wait for a press
      return 'paused';
    case 'error':
      return 'failed';
  }
}
