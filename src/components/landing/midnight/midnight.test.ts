import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { connectionCurve, connectionPath, pointOnCurve } from './connectionPath';
import { COUNTS, createGalaxy } from './galaxy/galaxyGeometry';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const sources = readdirSync(new URL('.', import.meta.url))
  .filter((name) => name.endsWith('.tsx'))
  .map((name) => read(`./${name}`))
  .concat(read('../../../pages/HomePage.tsx'))
  .join('\n');

test('connectors leave the card edge facing the core and end on the core', () => {
  const core = { x: 200, y: 200 };
  const top = connectionCurve({ x: 0, y: 0, width: 100, height: 40 }, core);
  const bottom = connectionCurve({ x: 0, y: 320, width: 100, height: 40 }, core);
  const crowded = connectionCurve({ x: 80, y: 320, width: 100, height: 40 }, core); // nearly under the core
  assert.deepEqual(top[0], { x: 50, y: 40 });
  assert.deepEqual(bottom[0], { x: 100, y: 340 }); // inner side edge
  assert.deepEqual(crowded[0], { x: 130, y: 320 }); // no room sideways: top edge
  for (const curve of [top, bottom, crowded]) {
    assert.deepEqual(pointOnCurve(curve, 0), curve[0]); // packets start where the line starts
    assert.deepEqual(pointOnCurve(curve, 1), core);
    assert.ok(connectionPath(curve).endsWith(' 200 200'));
  }
});

test('the galaxy is deterministic, finite and keeps its shape when thinned', () => {
  const full = createGalaxy('full');
  assert.deepEqual(createGalaxy('full').stars.position, full.stars.position);
  assert.equal(full.stars.count, COUNTS.full.stars);
  assert.ok(createGalaxy('balanced').stars.count < full.stars.count / 2);
  for (const layer of Object.values(full)) {
    for (const values of [layer.position, layer.color, layer.size, layer.alpha, layer.phase]) assert.ok(values.every(Number.isFinite));
  }
  // The scene drops to half the particles by drawing a prefix, so a prefix must still cover the disc.
  const quadrants = (from: number, to: number) => {
    const counts = [0, 0, 0, 0];
    for (let i = from; i < to; i += 1) counts[(full.stars.position[i * 3] > 0 ? 1 : 0) + (full.stars.position[i * 3 + 1] > 0 ? 2 : 0)] += 1;
    return counts.map((count) => count / (to - from));
  };
  const half = quadrants(0, full.stars.count / 2);
  quadrants(0, full.stars.count).forEach((share, index) => assert.ok(Math.abs(share - half[index]) < 0.02));
});

test('Three.js stays behind a dynamic import', () => {
  const canvas = read('./GalaxyCanvas.tsx');
  assert.match(canvas, /await import\('\.\/galaxy\/createGalaxyScene'\)/);
  assert.doesNotMatch(canvas, /^import (?!type )[^\n]*createGalaxyScene/m);
});

test('section ids used by the header, footer links and quick launcher all exist', () => {
  for (const id of ['overview', 'about', 'grounding', 'features', 'career-intelligence', 'pricing', 'faq']) {
    assert.match(sources, new RegExp(`<section id="${id}"`), `missing #${id}`);
  }
});

test('the landing components import no animation or 3D library directly', () => {
  assert.doesNotMatch(sources, /from ['"](gsap|lenis|three|framer-motion|motion)/);
});

test('the quick launcher stays available on "/" now that the global navbar is hidden there', () => {
  assert.match(read('../../Navbar.tsx'), /if \(location\.pathname === '\/'\) return null;/);
  assert.match(read('./MidnightHeader.tsx'), /<SpotlightLauncher open=\{launcherOpen\}/);
});
