import assert from 'node:assert/strict';
import test from 'node:test';
import { cardOffset, nearestChapter, PIN_QUERY } from './workflowScroll';

test('chapter offsets centre each card and stay inside the travel', () => {
  const cards = [0, 742, 1484].map((left) => ({ left, width: 721 }));
  const offsets = cards.map((card) => cardOffset(card, 1200, 1005));
  assert.deepEqual(offsets, [0, 502.5, 1005]);
  assert.equal(nearestChapter(0, offsets), 0);
  assert.equal(nearestChapter(251, offsets), 0);
  assert.equal(nearestChapter(252, offsets), 1);
  assert.equal(nearestChapter(1005, offsets), 2);
});

test('pinning needs room, a fine pointer and permission to move', () => {
  for (const clause of ['min-width: 1024px', 'min-height: 650px', 'pointer: fine', 'no-preference']) {
    assert.ok(PIN_QUERY.includes(clause), clause);
  }
});
