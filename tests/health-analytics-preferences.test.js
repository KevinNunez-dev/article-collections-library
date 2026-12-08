import test from 'node:test';
import assert from 'node:assert/strict';
import { healthAnalyticsChoiceKey, previousHealthAnalyticsChoiceKey, readHealthAnalyticsPreference } from '../src/lib/healthAnalyticsPreferences.js';

function storage(values = {}) {
  return { getItem: (key) => Object.hasOwn(values, key) ? values[key] : null };
}

test('enables analytics by default and shows the notice', () => {
  assert.deepEqual(readHealthAnalyticsPreference(storage()), { enabled: true, showNotice: true });
  assert.deepEqual(readHealthAnalyticsPreference(storage({ [previousHealthAnalyticsChoiceKey]: 'accepted' })), { enabled: true, showNotice: true });
});

test('preserves old and current refusals and explicit re-enablement', () => {
  assert.deepEqual(readHealthAnalyticsPreference(storage({ [previousHealthAnalyticsChoiceKey]: 'declined' })), { enabled: false, showNotice: false });
  assert.deepEqual(readHealthAnalyticsPreference(storage({ [healthAnalyticsChoiceKey]: 'declined' })), { enabled: false, showNotice: false });
  for (const choice of ['enabled', 'accepted']) {
    assert.deepEqual(readHealthAnalyticsPreference(storage({ [healthAnalyticsChoiceKey]: choice, [previousHealthAnalyticsChoiceKey]: 'declined' })), { enabled: true, showNotice: false });
  }
});

test('does not silently enable analytics for invalid or unreadable preferences', () => {
  assert.throws(() => readHealthAnalyticsPreference(storage({ [healthAnalyticsChoiceKey]: 'unknown' })), /Invalid health analytics preference/);
  assert.throws(() => readHealthAnalyticsPreference(storage({ [previousHealthAnalyticsChoiceKey]: 'unknown' })), /Invalid previous health analytics preference/);
  assert.throws(() => readHealthAnalyticsPreference({ getItem: () => { throw new Error('Storage unavailable'); } }), /Storage unavailable/);
});
