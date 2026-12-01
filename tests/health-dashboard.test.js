import test from 'node:test';
import assert from 'node:assert/strict';
import dashboard from '../analytics/health-dashboard.js';

test('fails closed without Cloudflare Access, without querying', async () => {
  let queried = false;
  const response = await dashboard.fetch(new Request('https://dashboard.example/'), {
    ANALYTICS_SQL: { query: () => { queried = true; } },
  }, {});
  assert.equal(response.status, 403);
  assert.equal(queried, false);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('renders authenticated reports safely and restricts reporting periods', async () => {
  let parameters;
  const response = await dashboard.fetch(new Request('https://dashboard.example/?days=999'), {
    ANALYTICS_SQL: { query: (input) => {
      parameters = input;
      return { data: [{ event: '<script>', section: 'article', events: 3 }] };
    } },
  }, { access: {} });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /past 1 day/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  assert.ok(Date.parse(parameters.params.start) > Date.now() - 2 * 86400000);
  assert.match(parameters.query, /COUNT\(\*\) AS events/);
  assert.doesNotMatch(parameters.query, /_sample_interval/);
});
