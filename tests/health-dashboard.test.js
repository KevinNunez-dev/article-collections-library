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
  const queries = [];
  const response = await dashboard.fetch(new Request('https://dashboard.example/?days=999'), {
    ANALYTICS_SQL: { query: (input) => {
      queries.push(input);
      if (input.query.includes('formatDateTime')) return { data: [{ day: '2026-12-01', hour: '09', events: 20 }] };
      return { data: [
        { event: 'page_view', section: 'library', article: '', detail: '', events: 12 },
        { event: 'page_view', section: 'article', article: 'sciatica', detail: '', events: 8 },
        { event: 'scroll_depth', section: 'article', article: 'sciatica', detail: '50', events: 4 },
        { event: 'scroll_depth', section: 'article', article: 'sciatica', detail: '100', events: 2 },
        { event: 'engaged_15s', section: 'article', article: 'sciatica', detail: '', events: 16 },
        { event: 'appointment', section: 'article', article: 'sciatica', detail: 'header_appointment', events: 2 },
        { event: 'article_open', section: 'library', article: '', detail: 'article_card', events: '5' },
        { event: '<script>', section: 'article', article: '', detail: '', events: 3 },
      ] };
    } },
  }, { access: {} });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /past 7 days/);
  assert.match(html, /Page views<\/p><strong>20<\/strong>/);
  assert.match(html, /Tracked clicks<\/p><strong>7<\/strong>/);
  assert.match(html, /Appointment clicks<\/p><strong>2<\/strong>/);
  assert.match(html, /Article link clicks<\/p><strong>5<\/strong>/);
  assert.match(html, /Library homepage<\/span><strong>12<\/strong>/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /50%/);
  assert.match(html, /25%/);
  assert.match(html, /30 sec/);
  assert.match(html, /Header: make an appointment/);
  assert.match(html, /2026-12-01/);
  assert.match(html, /09:00–09:59/);
  assert.match(html, /Body-area article heat map/);
  assert.match(html, /id="heat-back"[^>]*aria-label="Back and spine: 8 article views/);
  assert.match(html, /id="heat-legs"[^>]*aria-label="Legs: 8 article views/);
  assert.match(html, /id="body-back"[\s\S]*?article=sciatica/);
  assert.match(html, /searches are not collected/);
  assert.ok(Date.parse(queries[0].params.start) > Date.now() - 8 * 86400000);
  assert.ok(Date.parse(queries[0].params.start) <= Date.now() - 7 * 86400000);
  assert.match(queries[0].query, /COUNT\(\*\) AS events/);
  assert.doesNotMatch(queries[0].query, /_sample_interval/);
});

test('limits each body-area list to the five most viewed articles', async () => {
  const ids = ['sciatica', 'back-pain', 'lower-back-pain', 'neck-pain', 'shoulder-pain', 'upper-back-pain', 'left-side-back-pain', 'right-side-back-pain'];
  const response = await dashboard.fetch(new Request('https://dashboard.example/'), {
    ANALYTICS_SQL: { query: (input) => input.query.includes('formatDateTime')
      ? { data: [] }
      : { data: ids.map((article, index) => ({ event: 'page_view', section: 'article', article, detail: '', events: ids.length - index })) } },
  }, { access: {} });
  const html = await response.text();
  const backList = html.match(/<section id="body-back">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(backList);
  assert.equal((backList.match(/<li>/g) || []).length, 5);
  assert.match(backList, /article=sciatica/);
  assert.doesNotMatch(backList, /article=right-side-back-pain/);
});

test('shows an honest empty state and respects the selected period', async () => {
  const queries = [];
  const response = await dashboard.fetch(new Request('https://dashboard.example/?days=30'), {
    ANALYTICS_SQL: { query: (input) => { queries.push(input); return { data: [] }; } },
  }, { access: {} });
  const html = await response.text();
  assert.match(html, /No events recorded in this period/);
  assert.match(html, /Page views<\/p><strong>0<\/strong>/);
  assert.match(html, /href="\?days=30" aria-current="page"/);
  assert.ok(Date.parse(queries[0].params.start) <= Date.now() - 30 * 86400000);
  assert.ok(Date.parse(queries[0].params.start) > Date.now() - 31 * 86400000);
});

test('does not present malformed query results as zero activity', async () => {
  for (const result of [null, { data: [{ event: 'page_view', section: 'library', events: 'not a count' }] }]) {
    const response = await dashboard.fetch(new Request('https://dashboard.example/'), {
      ANALYTICS_SQL: { query: () => result },
    }, { access: {} });
    assert.equal(response.status, 503);
  }
});

test('filters article click placement and daily views without interpolating the article into SQL', async () => {
  const queries = [];
  const response = await dashboard.fetch(new Request('https://dashboard.example/?days=30&article=sciatica'), {
    ANALYTICS_SQL: { query: (input) => {
      queries.push(input);
      if (input.query.includes('formatDateTime')) return { data: [{ day: '2026-12-01', hour: '09', events: 2 }] };
      return { data: [
        { event: 'page_view', section: 'article', article: 'sciatica', detail: '', events: 2 },
        { event: 'appointment', section: 'article', article: 'sciatica', detail: 'guide_appointment', events: 1 },
        { event: 'google_reviews', section: 'article', article: 'back-pain', detail: 'hero_reviews', events: 5 },
      ] };
    } },
  }, { access: {} });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /Clicks on this article/);
  assert.match(html, /Question guide: appointment CTA/);
  assert.match(html, /Article views by day/);
  assert.match(queries[1].query, /blob3 = \$article/);
  assert.equal(queries[1].params.article, 'sciatica');
  assert.equal((await dashboard.fetch(new Request('https://dashboard.example/?article=unknown'), {}, { access: {} })).status, 400);
});
