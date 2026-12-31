import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_SOURCE_IDS, PASSAGES, PRESETS, runSample, SOURCES, type LabResult } from './evidenceDemo';

const cited = (result: LabResult) => (result.status === 'grounded' ? result.citations.map((passage) => passage.id) : []);

test('every passage belongs to a real sample source and has a unique id', () => {
  assert.equal(new Set(PASSAGES.map((passage) => passage.id)).size, PASSAGES.length);
  for (const passage of PASSAGES) {
    assert.ok(SOURCES.some((source) => source.id === passage.sourceId), passage.id);
  }
});

test('the suggested questions resolve to the passages that support them', () => {
  assert.deepEqual(cited(runSample(PRESETS[0].question, ALL_SOURCE_IDS)), ['research-p3', 'guide-s2']);
  assert.deepEqual(cited(runSample(PRESETS[1].question, ALL_SOURCE_IDS)), ['guide-s2']);
  assert.equal(runSample(PRESETS[2].question, ALL_SOURCE_IDS).status, 'insufficient');
});

test('a citation never comes from a deselected source', () => {
  assert.deepEqual(cited(runSample(PRESETS[0].question, ['guide', 'notes'])), ['guide-s2']);
  assert.equal(runSample(PRESETS[1].question, ['research', 'notes']).status, 'insufficient');
  assert.deepEqual(runSample(PRESETS[0].question, []), { status: 'no-sources' });
});

test('partial coverage is not grounded and says which topic is missing', () => {
  const result = runSample('How does retrieval and Kubernetes work?', ALL_SOURCE_IDS);
  assert.equal(result.status, 'insufficient');
  assert.deepEqual(result.status === 'insufficient' && result.topics, [
    { word: 'retrieval', covered: true },
    { word: 'kubernetes', covered: false },
  ]);
});

test('one shared word is not proof, and a question without a topic is refused', () => {
  assert.equal(runSample('Does the retrieval of airline baggage cost money?', ALL_SOURCE_IDS).status, 'insufficient');
  assert.deepEqual(runSample('How does it work?', ALL_SOURCE_IDS), { status: 'no-topic' });
  assert.equal(runSample('<img src=x onerror=alert(1)>'.repeat(40), ALL_SOURCE_IDS).status, 'insufficient');
});
