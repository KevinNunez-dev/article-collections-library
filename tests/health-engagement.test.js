import test from 'node:test';
import assert from 'node:assert/strict';
import { createEngagementClock, reachedDepths } from '../src/lib/healthEngagement.js';

test('reports each article depth only once and ignores empty content', () => {
  const reached = new Set([25, 50]);
  assert.deepEqual(reachedDepths(100, 400, 400, reached), [75]);
  assert.deepEqual(reachedDepths(100, 400, 500, reached), [75, 100]);
  assert.deepEqual(reachedDepths(100, 0, 500, reached), []);
});

test('counts visible engagement in 15-second increments, pauses for idle and hidden time', () => {
  const clock = createEngagementClock(0);
  assert.equal(clock.tick(14999, true), 0);
  assert.equal(clock.tick(15000, true), 1);
  assert.equal(clock.tick(90000, true), 3);
  assert.equal(clock.tick(105000, false), 0);
  clock.activity(105000);
  assert.equal(clock.tick(120000, true), 1);
});

test('caps engagement at 30 minutes per view', () => {
  const clock = createEngagementClock(0);
  let total = 0;
  for (let time = 15000; time <= 2000000; time += 15000) {
    total += clock.tick(time, true);
    clock.activity(time);
  }
  assert.equal(total, 120);
});
