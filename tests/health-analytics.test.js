import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../analytics/health-events.js';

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
