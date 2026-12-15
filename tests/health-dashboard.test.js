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

test('serves the particle script only through Access without querying analytics', async () => {
  const request = new Request('https://dashboard.example/dashboard-particles.js');
  const env = { ANALYTICS_SQL: { query: () => { throw new Error('Unexpected analytics query'); } } };
  assert.equal((await dashboard.fetch(request, env, {})).status, 403);
  const response = await dashboard.fetch(request, env, { access: {} });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/javascript/);
  assert.match(await response.text(), /prefers-reduced-motion/);
});

test('serves the dashboard favicon only through Access without querying analytics', async () => {
  const request = new Request('https://dashboard.example/favicon.svg');
  const env = { ANALYTICS_SQL: { query: () => { throw new Error('Unexpected analytics query'); } } };
  assert.equal((await dashboard.fetch(request, env, {})).status, 403);
  const response = await dashboard.fetch(request, env, { access: {} });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^image\/svg\+xml/);
  assert.match(await response.text(), /^<svg\b/);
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
  assert.match(html, /<script defer src="\/dashboard-particles\.js"><\/script>/);
  assert.match(html, /<link rel="icon" type="image\/svg\+xml" href="\/favicon\.svg">/);
  assert.match(response.headers.get('content-security-policy'), /script-src 'self'/);
  assert.match(response.headers.get('content-security-policy'), /img-src 'self'/);
  assert.match(html, /50%/);
  assert.match(html, /30 sec/);
  assert.match(html, /Header appointment button/);
  assert.match(html, /2026-12-01/);
  assert.match(html, /Top articles/);
  assert.match(html, /href="\?view=body&amp;days=7"/);
  assert.doesNotMatch(html, /Body-area article heat map/);
  assert.match(html, /id="heat-back" href="\?view=body&amp;days=7#body-back" aria-label="Back and spine: 8 article views/);
  assert.match(html, /Areas are inferred from article titles and can overlap/);
  assert.doesNotMatch(html, /href="\?view=engagement/);
  assert.ok(Date.parse(queries[0].params.start) > Date.now() - 8 * 86400000);
  assert.ok(Date.parse(queries[0].params.start) <= Date.now() - 7 * 86400000);
  assert.match(queries[0].query, /COUNT\(\*\) AS events/);
  assert.doesNotMatch(queries[0].query, /_sample_interval/);
});

test('limits each body-area list to the five most viewed articles', async () => {
  const ids = ['sciatica', 'back-pain', 'lower-back-pain', 'neck-pain', 'shoulder-pain', 'upper-back-pain', 'left-side-back-pain', 'right-side-back-pain'];
  const response = await dashboard.fetch(new Request('https://dashboard.example/?view=body'), {
    ANALYTICS_SQL: { query: (input) => input.query.includes('formatDateTime')
      ? { data: [] }
      : { data: ids.map((article, index) => ({ event: 'page_view', section: 'article', article, detail: '', events: ids.length - index })) } },
  }, { access: {} });
  const html = await response.text();
  assert.match(html, /Body-area article heat map/);
  assert.match(html, /id="heat-back"[^>]*aria-label="Back and spine: 27 article views/);
  assert.match(html, /id="heat-legs"[^>]*aria-label="Legs: 8 article views/);
  assert.match(html, /searches are not collected/);
  const backList = html.match(/<section id="body-back">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(backList);
  assert.equal((backList.match(/<li>/g) || []).length, 5);
  assert.match(backList, /article=sciatica/);
  assert.doesNotMatch(backList, /article=right-side-back-pain/);
});

test('classifies gluteal pain and migraines while leaving general muscle pain unclassified', async () => {
  const views = { 'glute-pain': 17, migraines: 2, 'muscle-strain': 12 };
  const response = await dashboard.fetch(new Request('https://dashboard.example/?view=body'), {
    ANALYTICS_SQL: { query: (input) => input.query.includes('formatDateTime')
      ? { data: [] }
      : { data: Object.entries(views).map(([article, events]) => ({ event: 'page_view', section: 'article', article, detail: '', events })) } },
  }, { access: {} });
  const html = await response.text();
  assert.match(html, /id="heat-hips"[^>]*aria-label="Hips and pelvis: 17 article views/);
  assert.match(html, /id="heat-head"[^>]*aria-label="Head and jaw: 2 article views/);
  assert.match(html, /12 article views could not be assigned to a body area/);
});

test('shows an honest empty state and respects the selected period', async () => {
  const queries = [];
  const response = await dashboard.fetch(new Request('https://dashboard.example/?days=30'), {
    ANALYTICS_SQL: { query: (input) => { queries.push(input); return { data: [] }; } },
  }, { access: {} });
  const html = await response.text();
  assert.match(html, /No events recorded in this period/);
  assert.match(html, /Page views<\/p><strong>0<\/strong>/);
  assert.match(html, /href="\?view=overview&amp;days=30" aria-current="page"/);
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

test('preserves the article filter across reports and applies it to clicks and daily views', async () => {
  const queries = [];
  const env = {
    ANALYTICS_SQL: { query: (input) => {
      queries.push(input);
      if (input.query.includes('formatDateTime')) return { data: [{ day: '2026-12-01', hour: '09', events: 2 }] };
      return { data: [
        { event: 'page_view', section: 'article', article: 'sciatica', detail: '', events: 2 },
        { event: 'appointment', section: 'article', article: 'sciatica', detail: 'guide_appointment', events: 1 },
        { event: 'google_reviews', section: 'article', article: 'back-pain', detail: 'hero_reviews', events: 5 },
      ] };
    } },
  };
  const response = await dashboard.fetch(new Request('https://dashboard.example/?view=clicks&days=30&article=sciatica'), env, { access: {} });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /Clicks on this article/);
  assert.match(html, /Question guide appointment button/);
  assert.doesNotMatch(html, /Article hero: Google rating/);
  assert.match(html, /href="\?view=activity&amp;days=30&amp;article=sciatica"/);
  assert.match(html, /href="\?view=clicks&amp;days=30">Clear filter/);
  assert.match(queries[1].query, /blob3 = \$article/);
  assert.equal(queries[1].params.article, 'sciatica');
  const activity = await dashboard.fetch(new Request('https://dashboard.example/?view=activity&days=30&article=sciatica'), env, { access: {} });
  const activityHtml = await activity.text();
  assert.match(activityHtml, /Article views by day/);
  assert.match(activityHtml, /09:00–09:59/);
  assert.doesNotMatch(activityHtml, /back-pain/);
  const engagement = await dashboard.fetch(new Request('https://dashboard.example/?view=engagement&days=30&article=sciatica'), env, { access: {} });
  const engagementHtml = await engagement.text();
  assert.match(engagementHtml, /<h1>Articles<\/h1>/);
  assert.match(engagementHtml, /Article: <strong>Sciatica Pain/);
  assert.match(engagementHtml, /<th>25%<\/th>[\s\S]*<th>75%<\/th><th>End<\/th>/);
  assert.match(engagementHtml, /href="\?view=articles&amp;days=7&amp;article=sciatica"/);
  assert.equal((await dashboard.fetch(new Request('https://dashboard.example/?article=unknown'), {}, { access: {} })).status, 400);
});

test('each report renders its own section and keeps the selected reporting period', async () => {
  const env = { ANALYTICS_SQL: { query: () => ({ data: [] }) } };
  for (const [view, heading] of [
    ['overview', 'Top articles'],
    ['articles', 'Article performance'],
    ['clicks', 'Clicks by placement'],
    ['body', 'Body-area article heat map'],
    ['activity', 'Event details'],
  ]) {
    const response = await dashboard.fetch(new Request(`https://dashboard.example/?view=${view}&days=30`), env, { access: {} });
    const html = await response.text();
    assert.match(html, new RegExp(heading));
    assert.ok(html.includes(`href="?view=${view}&amp;days=30" aria-current="page"`));
    if (view !== 'body') assert.doesNotMatch(html, /Body-area article heat map/);
  }
});

test('opens legacy article bookmarks in the filtered articles report', async () => {
  const env = { ANALYTICS_SQL: { query: () => ({ data: [] }) } };
  const response = await dashboard.fetch(new Request('https://dashboard.example/?days=30&article=sciatica'), env, { access: {} });
  const html = await response.text();
  assert.match(html, /<h1>Articles<\/h1>/);
  assert.match(html, /Article: <strong>Sciatica Pain/);
  assert.match(html, /href="\?view=clicks&amp;days=30&amp;article=sciatica"/);
  assert.match(html, /href="\?view=articles&amp;days=7&amp;article=sciatica"/);
  assert.match(html, /href="\?view=body&amp;days=30"/);
});

test('summarizes known clinic destinations and ranks placements by source without guessing legacy destinations', async () => {
  const rows = [
    { event: 'appointment', section: 'article', article: 'sciatica', detail: 'copy_contact', events: 3 },
    { event: 'appointment', section: 'library', article: '', detail: 'header_appointment', events: 2 },
    { event: 'explore_rpt', section: 'article', article: 'sciatica', detail: 'hero_clinic_home', events: 4 },
    { event: 'explore_rpt', section: 'article', article: 'back-pain', detail: 'bottom_clinic_landing', events: 1 },
    { event: 'explore_rpt', section: 'article', article: 'sciatica', detail: 'hero_explore', events: 50 },
  ];
  const env = { ANALYTICS_SQL: { query: (input) => ({ data: input.query.includes('formatDateTime') ? [] : rows }) } };
  const overview = await (await dashboard.fetch(new Request('https://dashboard.example/?view=overview'), env, { access: {} })).text();
  assert.match(overview, /Contact page<\/span><strong>5<\/strong>/);
  assert.match(overview, /RPT Clinic homepage<\/span><strong>4<\/strong>/);
  assert.match(overview, /RPT landing page<\/span><strong>1<\/strong>/);
  const clicks = await (await dashboard.fetch(new Request('https://dashboard.example/?view=clicks&article=sciatica'), env, { access: {} })).text();
  assert.match(clicks, /Article text link<\/td><td>Contact page<\/td><td>Sciatica Pain[^<]*<\/td><td>3<\/td>/);
  assert.match(clicks, /Article hero button<\/td><td>RPT Clinic homepage<\/td><td>Sciatica Pain[^<]*<\/td><td>4<\/td>/);
  assert.doesNotMatch(clicks, /<td>RPT landing page<\/td>/);
  assert.match(clicks, /legacy clicks with unspecified destinations are excluded/);
});
