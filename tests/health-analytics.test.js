import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../analytics/health-events.js';
import { classifyHealthClinicClick } from '../src/lib/healthAnalytics.js';

const origin = 'https://rptclinic.com';
const endpoint = `${origin}/health/_events`;

function setup() {
  const points = [];
  return {
    points,
    env: { ALLOWED_ORIGIN: origin, HEALTH_ANALYTICS: { writeDataPoint: (point) => points.push(point) } },
  };
}

function request(body, options = {}) {
  return new Request(endpoint, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
    ...options,
  });
}

test('records only the allowed event and broad section', async () => {
  const { env, points } = setup();
  const response = await worker.fetch(request({ event: 'learn_more', section: 'article' }), env);
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), origin);
  assert.deepEqual(points, [{ blobs: ['learn_more', 'article'], indexes: ['health-library'] }]);
});

test('rejects personal data, unrecognized events, and malformed or oversized bodies', async () => {
  const { env, points } = setup();
  for (const body of [
    { event: 'learn_more', section: 'article', url: '/health/sciatica' },
    { event: 'unknown', section: 'article' },
    { event: 'learn_more', section: 'sciatica' },
    '{',
  ]) {
    assert.equal((await worker.fetch(request(body), env)).status, 400);
  }
  assert.equal((await worker.fetch(request('x'.repeat(513)), env)).status, 413);
  assert.equal(points.length, 0);
});

test('rejects requests from other origins, wrong content types, paths, and methods', async () => {
  const { env, points } = setup();
  const body = { event: 'page_view', section: 'library' };
  assert.equal((await worker.fetch(request(body, { headers: { Origin: 'https://example.com', 'Content-Type': 'application/json' } }), env)).status, 403);
  assert.equal((await worker.fetch(request(body, { headers: { Origin: origin, 'Content-Type': 'text/html' } }), env)).status, 415);
  assert.equal((await worker.fetch(new Request(endpoint, { headers: { Origin: origin } }), env)).status, 405);
  assert.equal((await worker.fetch(new Request(`${origin}/other`), env)).status, 404);
  assert.equal(points.length, 0);
});

test('accepts a simple cross-origin request and a preflight only from the allowed origin', async () => {
  const { env, points } = setup();
  const headers = { Origin: origin, 'Content-Type': 'text/plain;charset=UTF-8' };
  assert.equal((await worker.fetch(request({ event: 'page_view', section: 'library' }, { headers }), env)).status, 204);
  const preflight = await worker.fetch(new Request(endpoint, { method: 'OPTIONS', headers: { Origin: origin } }), env);
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
  const forbidden = await worker.fetch(new Request(endpoint, { method: 'OPTIONS', headers: { Origin: 'https://example.com' } }), env);
  assert.equal(forbidden.status, 403);
  assert.equal(forbidden.headers.get('access-control-allow-origin'), null);
  assert.equal(points.length, 1);
});

test('records allowlisted article engagement and named click placements', async () => {
  const { env, points } = setup();
  for (const [event, detail] of [['page_view', ''], ['scroll_depth', '50'], ['engaged_15s', ''], ['appointment', 'header_appointment']]) {
    const response = await worker.fetch(request({ event, section: 'article', article: 'sciatica', detail }), env);
    assert.equal(response.status, 204);
  }
  assert.deepEqual(points.map((point) => point.blobs), [
    ['page_view', 'article', 'sciatica', ''],
    ['scroll_depth', 'article', 'sciatica', '50'],
    ['engaged_15s', 'article', 'sciatica', ''],
    ['appointment', 'article', 'sciatica', 'header_appointment'],
  ]);
});

test('rejects unknown articles, free-form data, invalid milestones and mismatched placements', async () => {
  const { env, points } = setup();
  for (const body of [
    { event: 'page_view', section: 'article', article: 'private-personal-data', detail: '' },
    { event: 'page_view', section: 'library', article: 'sciatica', detail: '' },
    { event: 'page_view', section: 'article', article: '', detail: '' },
    { event: 'scroll_depth', section: 'article', article: 'sciatica', detail: '62' },
    { event: 'appointment', section: 'article', article: 'sciatica', detail: 'hero_explore' },
    { event: 'appointment', section: 'article', article: 'sciatica', detail: 'private-name' },
    { event: 'engaged_15s', section: 'library', article: '', detail: '' },
    { event: 'scroll_depth', section: 'article' },
    { event: 'page_view', section: 'article', article: 'sciatica', detail: '', search: 'private' },
  ]) {
    assert.equal((await worker.fetch(request(body), env)).status, 400);
  }
  assert.equal(points.length, 0);
});

test('classifies only approved clinic destinations and placements without recording URLs', async () => {
  for (const [url, placement, event, detail] of [
    ['https://rptclinic.com/contact/?name=private', 'copy', 'appointment', 'copy_contact'],
    ['https://rptclinic.com/', 'hero', 'explore_rpt', 'hero_clinic_home'],
    ['https://rptclinic.com/health/clinic/rpt/', 'bottom', 'explore_rpt', 'bottom_clinic_landing'],
    ['https://rptclinic.com/contact/', 'clinic_panel', 'appointment', 'clinic_panel_contact'],
    ['https://rptclinic.com/contact/', 'footer', 'appointment', 'footer_contact'],
  ]) {
    const click = classifyHealthClinicClick(url, placement);
    assert.deepEqual(click, { event, detail });
    const { env, points } = setup();
    assert.equal((await worker.fetch(request({ ...click, section: 'article', article: 'sciatica' }), env)).status, 204);
    assert.deepEqual(points[0].blobs, [event, 'article', 'sciatica', detail]);
  }
  for (const [url, placement] of [
    ['https://rptclinic.com.evil.example/contact/', 'copy'],
    ['http://rptclinic.com/contact/', 'copy'],
    ['https://rptclinic.com/health/clinic/rpt/troy/', 'copy'],
    ['https://rptclinic.com/contact/other', 'copy'],
    ['https://rptclinic.com/', 'footer'],
    ['not a URL', 'copy'],
  ]) assert.equal(classifyHealthClinicClick(url, placement), null);
});
