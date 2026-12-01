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
      return { data: [
        { event: 'page_view', section: 'library', events: 12 },
        { event: 'page_view', section: 'article', events: 8 },
        { event: 'appointment', section: 'article', events: 2 },
        { event: 'article_open', section: 'library', events: '5' },
        { event: '<script>', section: 'article', events: 3 },
      ] };
    } },
  }, { access: {} });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /past 7 days/);
  assert.match(html, /Page views<\/p><strong>20<\/strong>/);
  assert.match(html, /Tracked link clicks<\/p><strong>7<\/strong>/);
  assert.match(html, /Appointment clicks<\/p><strong>2<\/strong>/);
  assert.match(html, /Article link clicks<\/p><strong>5<\/strong>/);
  assert.match(html, /Library homepage<\/span><strong>12<\/strong>/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  assert.ok(Date.parse(parameters.params.start) > Date.now() - 8 * 86400000);
  assert.ok(Date.parse(parameters.params.start) <= Date.now() - 7 * 86400000);
  assert.match(parameters.query, /COUNT\(\*\) AS events/);
  assert.doesNotMatch(parameters.query, /_sample_interval/);
});

test('shows an honest empty state and respects the selected period', async () => {
  let parameters;
  const response = await dashboard.fetch(new Request('https://dashboard.example/?days=30'), {
    ANALYTICS_SQL: { query: (input) => { parameters = input; return { data: [] }; } },
  }, { access: {} });
  const html = await response.text();
  assert.match(html, /No events recorded in this period/);
  assert.match(html, /Page views<\/p><strong>0<\/strong>/);
  assert.match(html, /href="\?days=30" aria-current="page"/);
  assert.ok(Date.parse(parameters.params.start) <= Date.now() - 30 * 86400000);
  assert.ok(Date.parse(parameters.params.start) > Date.now() - 31 * 86400000);
});

test('does not present malformed query results as zero activity', async () => {
  for (const result of [null, { data: [{ event: 'page_view', section: 'library', events: 'not a count' }] }]) {
    const response = await dashboard.fetch(new Request('https://dashboard.example/'), {
      ANALYTICS_SQL: { query: () => result },
    }, { access: {} });
    assert.equal(response.status, 503);
  }
});
