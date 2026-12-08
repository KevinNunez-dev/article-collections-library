export const healthAnalyticsChoiceKey = 'health-library-analytics-choice-v2';
export const previousHealthAnalyticsChoiceKey = 'health-library-analytics-choice';

/**
 * @param {Pick<Storage, 'getItem'>} storage
 */
export function readHealthAnalyticsPreference(storage) {
  const choice = storage.getItem(healthAnalyticsChoiceKey);
  if (choice === 'declined') return { enabled: false, showNotice: false };
  if (choice === 'accepted' || choice === 'enabled') return { enabled: true, showNotice: false };
  if (choice !== null) throw new Error('Invalid health analytics preference');
  const previous = storage.getItem(previousHealthAnalyticsChoiceKey);
  if (previous === 'declined') return { enabled: false, showNotice: false };
  if (previous !== null && previous !== 'accepted') throw new Error('Invalid previous health analytics preference');
  return { enabled: true, showNotice: true };
}
