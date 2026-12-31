import assert from 'node:assert/strict';
import test from 'node:test';
import { isProcessingAttemptStale } from '../source-store';
import { IngestionCoordinator } from './coordinator';
import { runWithPeriodicHeartbeat } from './pipeline';

const job = {
  sourceId: 'source-1',
  workspaceId: 'workspace-1',
  title: 'Source',
  type: 'TEXT' as const,
  version: 1,
};

function completedResult() {
  return {
    success: true,
    claimed: true,
    chunkCount: 1,
    tokenCount: 10,
  };
}

test('coordinator deduplicates local dispatch while database claim remains authoritative', async () => {
  let finish!: () => void;
  let calls = 0;
  const pending = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const coordinator = new IngestionCoordinator({
    process: (async () => {
      calls += 1;
      await pending;
      return completedResult();
    }) as any,
  });

  assert.equal(coordinator.dispatch(job), true);
  assert.equal(coordinator.dispatch(job), false);
  assert.equal(calls, 1);
  finish();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(coordinator.dispatch(job), true);
});

test('recovery sweep is non-overlapping and dispatches recovered versions', async () => {
  let finishRecovery!: (value: any[]) => void;
  const recovery = new Promise<any[]>((resolve) => {
    finishRecovery = resolve;
  });
  const processed: string[] = [];
  const coordinator = new IngestionCoordinator({
    process: (async (options) => {
      processed.push(`${options.sourceId}:${options.version}`);
      return completedResult();
    }) as any,
    recover: (async () => recovery) as any,
  });

  const first = coordinator.recoverStale({
    staleAfterMs: 60_000,
    maxAutomaticRecoveries: 2,
  });
  const overlapping = await coordinator.recoverStale({
    staleAfterMs: 60_000,
    maxAutomaticRecoveries: 2,
  });
  assert.equal(overlapping, 0);
  finishRecovery([{ ...job, version: 2 }]);
  assert.equal(await first, 1);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(processed, ['source-1:2']);
});

test('stale detection uses the configured bounded lease window', () => {
  const now = new Date('2026-08-11T12:00:00.000Z');
  assert.equal(
    isProcessingAttemptStale(
      new Date('2026-08-11T11:44:59.999Z'),
      15 * 60 * 1_000,
      now,
    ),
    true,
  );
  assert.equal(
    isProcessingAttemptStale(
      new Date('2026-08-11T11:50:00.000Z'),
      15 * 60 * 1_000,
      now,
    ),
    false,
  );
});

test('coordinator commits successful ingestion and discards failed ingestion reservations', async () => {
  const committed: string[] = [];
  const discarded: string[] = [];
  const successCoordinator = new IngestionCoordinator({
    process: (async () => ({
      ...completedResult(),
      provider: 'openai',
      model: 'text-embedding-3-small',
      inputTokens: 42,
    })) as any,
    commitUsage: (async (id) => { committed.push(id); }) as any,
    discardUsage: (async (id) => { discarded.push(id); }) as any,
  });
  successCoordinator.dispatch({ ...job, usageEventId: 'usage-success' });
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(committed, ['usage-success']);
  assert.deepEqual(discarded, []);

  const failureCoordinator = new IngestionCoordinator({
    process: (async () => ({
      success: false,
      claimed: true,
      chunkCount: 0,
      tokenCount: 0,
      error: 'provider failed',
    })) as any,
    commitUsage: (async (id) => { committed.push(id); }) as any,
    discardUsage: (async (id) => { discarded.push(id); }) as any,
  });
  failureCoordinator.dispatch({ ...job, usageEventId: 'usage-failure' });
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(discarded, ['usage-failure']);
});

test('long YouTube acquisition maintains its persisted processing lease', async () => {
  let finish!: () => void;
  const pending = new Promise<void>((resolve) => { finish = resolve; });
  let heartbeats = 0;
  let renewed!: () => void;
  const renewedTwice = new Promise<void>((resolve) => { renewed = resolve; });
  const operation = runWithPeriodicHeartbeat(
    async () => {
      await pending;
      return 'complete';
    },
    async () => { if (++heartbeats === 2) renewed(); },
    5,
  );
  // Wait for the second renewal itself: Windows timers tick about every 16 ms, so a fixed sleep is a coin toss.
  const gaveUp = new Promise<void>((resolve) => setTimeout(resolve, 2000).unref());
  await Promise.race([renewedTwice, gaveUp]);
  finish();
  assert.equal(await operation, 'complete');
  assert.ok(heartbeats >= 2);
});
