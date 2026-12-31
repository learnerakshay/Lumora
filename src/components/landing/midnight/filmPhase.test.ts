import assert from 'node:assert/strict';
import test from 'node:test';
import { nextFilmPhase, type FilmEvent, type FilmPhase } from './filmPhase';

const run = (events: FilmEvent[], autoplay = true, start: FilmPhase = 'idle') =>
  events.reduce((phase, event) => nextFilmPhase(phase, event, autoplay), start);

test('plays when seen, resumes after being scrolled away, and never replays on its own', () => {
  assert.equal(run(['visible']), 'playing');
  assert.equal(run(['visible', 'hidden']), 'interrupted');
  assert.equal(run(['visible', 'hidden', 'visible']), 'playing');
  assert.equal(run(['visible', 'ended', 'hidden', 'visible']), 'ended');
  assert.equal(run(['visible', 'ended', 'play']), 'playing');
});

test('a manual pause is respected', () => {
  assert.equal(run(['visible', 'pause', 'hidden', 'visible']), 'paused');
});

test('reduced motion, refused autoplay and a broken file never start it', () => {
  assert.equal(run(['visible'], false), 'idle');
  assert.equal(run(['play', 'hidden', 'visible'], false), 'playing');
  assert.equal(run(['visible', 'rejected', 'hidden', 'visible']), 'paused');
  assert.equal(run(['error', 'visible', 'play']), 'failed');
});
