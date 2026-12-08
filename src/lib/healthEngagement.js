export function reachedDepths(top, height, viewportBottom, alreadyReached) {
  if (height <= 0) return [];
  return [25, 50, 75, 100].filter((depth) =>
    !alreadyReached.has(depth) && viewportBottom >= top + height * depth / 100
  );
}

export function createEngagementClock(start) {
  let lastTick = start;
  let lastActivity = start;
  let milliseconds = 0;
  let recorded = 0;

  return {
    tick(now, visible) {
      if (visible) milliseconds += Math.max(0, Math.min(now, lastActivity + 60000) - lastTick);
      lastTick = now;
      const intervals = Math.min(120, Math.floor(milliseconds / 15000));
      const due = intervals - recorded;
      recorded = intervals;
      return due;
    },
    activity(now) {
      lastActivity = now;
    },
  };
}
