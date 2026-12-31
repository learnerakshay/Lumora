import React, { useEffect, useRef } from 'react';
import type { GalaxyScene, StageLayout } from './galaxy/createGalaxyScene';

export type Pulse = { index: number; n: number } | null;

interface GalaxyCanvasProps {
  /** Nothing is downloaded until this is true. */
  start: boolean;
  stageRef: React.RefObject<HTMLDivElement | null>;
  layout: StageLayout | null;
  accents: readonly string[];
  active: boolean[];
  pulse: Pulse;
  paused: boolean;
  /** True once a real frame is on screen, false whenever the still artwork must carry the hero. */
  onLiveChange(live: boolean): void;
}

// The opening wave of packets plays once per page visit, not on every return to "/".
let introPlayed = false;

/**
 * Client-only boundary for the galaxy: loads Three.js after the page is usable, pauses it when it
 * cannot be seen, and falls back to the still artwork on reduced motion or any graphics failure.
 */
export function GalaxyCanvas({ start, stageRef, layout, accents, active, pulse, paused, onLiveChange }: GalaxyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<GalaxyScene | null>(null);
  const latest = useRef({ layout, active, paused });
  latest.current = { layout, active, paused };
  const syncRef = useRef(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage || !start) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let gone = false;
    let failed = false;
    let loading = false;
    let visible = false;
    let scheduled = false;
    let idle = 0;
    const artwork = stage.querySelector('img');
    const artworkDone = new AbortController();

    const sync = () => sceneRef.current?.setRunning(visible && !document.hidden && !latest.current.paused);
    syncRef.current = sync;

    const teardown = (releaseContext: boolean) => {
      sceneRef.current?.dispose(releaseContext);
      sceneRef.current = null;
      onLiveChange(false);
    };
    const fail = (reason: string) => {
      failed = true;
      console.info(`Galaxy unavailable (${reason}); showing the still artwork.`);
      teardown(false);
    };

    const load = async () => {
      if (loading || failed || sceneRef.current || reduced.matches) return;
      loading = true;
      try {
        const { createGalaxyScene } = await import('./galaxy/createGalaxyScene');
        if (gone || reduced.matches) return;
        const scene = createGalaxyScene(canvas, {
          tier: window.innerWidth >= 960 && window.matchMedia('(pointer: fine)').matches ? 'full' : 'balanced',
          accents,
          onReady: () => {
            onLiveChange(true);
            if (!introPlayed) accents.forEach((_, index) => sceneRef.current?.pulse(index, 0.05 + index * 0.1)); // done within 1.1s
            introPlayed = true;
          },
          onFail: fail,
        });
        sceneRef.current = scene;
        scene.setActive(latest.current.active);
        sync(); // before the first layout: the opening wave only starts on a running scene
        if (latest.current.layout) scene.setLayout(latest.current.layout);
      } catch {
        fail('load');
      } finally {
        loading = false;
      }
    };

    // Wait for the still artwork, then an idle moment: the heading, buttons and first paint come first,
    // and 130KB of Three.js never competes with the artwork on a slow line.
    const whenIdle = () => {
      artworkDone.abort();
      const run = () => void load();
      idle = 'requestIdleCallback' in window ? window.requestIdleCallback(run, { timeout: 900 }) : setTimeout(run, 250) as unknown as number;
    };
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      if (!artwork || artwork.complete) return whenIdle();
      artwork.addEventListener('load', whenIdle, { signal: artworkDone.signal });
      artwork.addEventListener('error', whenIdle, { signal: artworkDone.signal });
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) schedule();
        sync();
      },
      { rootMargin: '80px' },
    );
    observer.observe(stage);

    const onMotionChange = () => {
      if (reduced.matches) teardown(false);
      else void load();
    };
    const onLost = (event: Event) => {
      event.preventDefault();
      if (sceneRef.current) fail('context lost');
    };
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onPointerMove = (event: PointerEvent) => {
      if (!fine.matches || event.pointerType === 'touch') return;
      const box = stage.getBoundingClientRect();
      sceneRef.current?.setPointer(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1);
    };
    const onPointerLeave = () => sceneRef.current?.setPointer(0, 0);

    reduced.addEventListener('change', onMotionChange);
    canvas.addEventListener('webglcontextlost', onLost);
    document.addEventListener('visibilitychange', sync);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerleave', onPointerLeave);

    return () => {
      gone = true;
      artworkDone.abort();
      if (idle) ('cancelIdleCallback' in window ? window.cancelIdleCallback : clearTimeout)(idle);
      observer.disconnect();
      reduced.removeEventListener('change', onMotionChange);
      canvas.removeEventListener('webglcontextlost', onLost);
      document.removeEventListener('visibilitychange', sync);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      teardown(!canvas.isConnected);
    };
  }, [start, stageRef, accents, onLiveChange]);

  useEffect(() => {
    if (layout) sceneRef.current?.setLayout(layout);
  }, [layout]);
  useEffect(() => sceneRef.current?.setActive(active), [active]);
  useEffect(() => {
    if (pulse) sceneRef.current?.pulse(pulse.index, 0, true);
  }, [pulse]);
  useEffect(() => syncRef.current(), [paused]);

  return <canvas ref={canvasRef} className="mn-galaxy" aria-hidden="true" />;
}
