const headers = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

const eventLabels = {
  page_view: 'Page views',
  explore_rpt: 'Explore robotic precision therapy',
  learn_more: 'Learn more',
  appointment: 'Appointment links',
  article_open: 'Article links',
  topic_open: 'Topic links',
  locations_open: 'Location links',
  directions: 'Directions links',
  google_reviews: 'Google review links',
};
const sectionLabels = {
  library: 'Library homepage',
  article: 'Articles',
  topic: 'Topics',
  locations: 'Locations',
  other: 'Other library pages',
};
const clickEvents = Object.keys(eventLabels).filter((event) => event !== 'page_view');

function label(labels, key) {
  return Object.hasOwn(labels, key) ? labels[key] : key;
}

function count(value) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value);
}

function bars(items) {
  const maximum = Math.max(0, ...items.map((item) => item.count));
  return `<ul class="bars">${items.map((item) => `<li>
    <div class="bar-label"><span>${escapeHtml(item.label)}</span><strong>${count(item.count)}</strong></div>
    <div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:${maximum ? item.count / maximum * 100 : 0}%"></div></div>
  </li>`).join('')}</ul>`;
}

export default {
  async fetch(request, env, ctx) {
    if (!ctx.access) return new Response('Access required', { status: 403, headers });
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers });
    const url = new URL(request.url);
    if (url.pathname !== '/') return new Response('Not found', { status: 404, headers });
    const days = ['1', '7', '30'].includes(url.searchParams.get('days')) ? url.searchParams.get('days') : '7';
    const start = new Date(Date.now() - Number(days) * 86400000).toISOString();
    let result;
    try {
      result = await env.ANALYTICS_SQL.query({
        query: `SELECT blob1 AS event, blob2 AS section, COUNT(*) AS events
          FROM events.analyticsEngine.health_library_events
          WHERE timestamp >= $start
          GROUP BY event, section ORDER BY events DESC`,
        params: { start },
      });
    } catch (error) {
      console.error('Health analytics report query failed', error);
      return new Response('Report temporarily unavailable. Check the dataset and Worker logs.', { status: 503, headers });
    }
    if (!result || !Array.isArray(result.data) || result.data.some((row) =>
      !row || typeof row.event !== 'string' || typeof row.section !== 'string'
      || (typeof row.events !== 'number' && (typeof row.events !== 'string' || row.events.trim() === ''))
      || !Number.isFinite(Number(row.events)) || Number(row.events) < 0
    )) {
      console.error('Health analytics report returned an unexpected response');
      return new Response('Report temporarily unavailable. Check the Worker logs.', { status: 503, headers });
    }
    const totals = new Map();
    const viewsBySection = new Map();
    for (const row of result.data) {
      const value = Number(row.events);
      totals.set(row.event, (totals.get(row.event) || 0) + value);
      if (row.event === 'page_view') viewsBySection.set(row.section, (viewsBySection.get(row.section) || 0) + value);
    }
    const trackedClicks = clickEvents.reduce((sum, event) => sum + (totals.get(event) || 0), 0);
    const actionBars = clickEvents.map((event) => ({ label: eventLabels[event], count: totals.get(event) || 0 }));
    const sectionBars = Object.keys(sectionLabels).map((section) => ({ label: sectionLabels[section], count: viewsBySection.get(section) || 0 }));
    const rows = result.data.map((row) => `<tr><td>${escapeHtml(label(eventLabels, row.event))}</td><td>${escapeHtml(label(sectionLabels, row.section))}</td><td>${count(Number(row.events))}</td></tr>`).join('');
    const period = days === '1' ? '24 hours' : `${days} days`;
    const periodLinks = ['1', '7', '30'].map((value) =>
      `<a href="?days=${value}"${value === days ? ' aria-current="page"' : ''}>${value === '1' ? '24 hours' : `${value} days`}</a>`
    ).join('');
    return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Health library analytics</title><style>
      *{box-sizing:border-box}body{font-family:system-ui,sans-serif;line-height:1.5;color:#17345c;background:#f4f7fb;margin:0}main{max-width:78rem;margin:0 auto;padding:2.5rem 1rem 4rem}h1,h2,p{margin-top:0}h1{font-size:clamp(1.8rem,4vw,2.5rem);margin-bottom:.3rem}h2{font-size:1.15rem;margin-bottom:.3rem}p{color:#52657d}.eyebrow{color:#1763ae;font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin-bottom:.5rem}.top{display:flex;justify-content:space-between;align-items:end;gap:1rem;flex-wrap:wrap}.top p{margin-bottom:0}nav{display:flex;gap:.4rem;flex-wrap:wrap;margin:1.5rem 0}a{color:#1248a3}nav a{padding:.5rem .85rem;border:1px solid #cfdeed;border-radius:.5rem;background:#fff;text-decoration:none}nav a[aria-current]{background:#173f79;color:#fff;border-color:#173f79}.notice{background:#eaf3ff;border:1px solid #c9def6;border-radius:.75rem;padding:1rem;margin-bottom:1.25rem}.notice p{margin:0}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem}.card,.panel{background:#fff;border:1px solid #dce6f2;border-radius:.8rem;padding:1.2rem}.card p{margin:0;font-size:.9rem}.card strong{display:block;font-size:2rem;color:#153e77}.panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:1rem;margin-top:1rem}.panel p{font-size:.9rem}.bars{list-style:none;padding:0;margin:1rem 0 0}.bars li+li{margin-top:.8rem}.bar-label{display:flex;justify-content:space-between;gap:1rem;font-size:.9rem}.bar-track{height:.5rem;background:#e8eff7;border-radius:1rem;margin-top:.3rem;overflow:hidden}.bar-fill{height:100%;background:#3578cf;border-radius:1rem}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:.7rem;border-bottom:1px solid #e6edf5}th{font-size:.85rem}td:last-child,th:last-child{text-align:right}.detail{margin-top:1rem}.footnote{font-size:.85rem;margin-top:1.5rem}a:focus-visible{outline:3px solid #2672ce;outline-offset:3px}
    </style></head><body><main>
      <div class="top"><div><p class="eyebrow">Private report</p><h1>Health library analytics</h1><p>Aggregate activity for the past ${period}.</p></div><a href="?days=${days}">Refresh report</a></div>
      <nav aria-label="Reporting period">${periodLinks}</nav>
      <div class="notice"><p>${rows ? 'Only visitors who accepted optional analytics are included.' : 'No events recorded in this period. Analytics only counts visitors who accept; new data may take time to appear.'} Counts may be sampled. They are not unique visitors or completed appointments.</p></div>
      <section class="cards" aria-label="Overview">
        <div class="card"><p>Page views</p><strong>${count(totals.get('page_view') || 0)}</strong><p>Across tracked library pages</p></div>
        <div class="card"><p>Tracked link clicks</p><strong>${count(trackedClicks)}</strong><p>Selected links only</p></div>
        <div class="card"><p>Appointment clicks</p><strong>${count(totals.get('appointment') || 0)}</strong><p>Not confirmed appointments</p></div>
        <div class="card"><p>Article link clicks</p><strong>${count(totals.get('article_open') || 0)}</strong><p>All articles combined</p></div>
      </section>
      <div class="panels">
        <section class="panel"><h2>What readers click</h2><p>Selected link clicks, across all tracked library pages.</p>${bars(actionBars)}</section>
        <section class="panel"><h2>Where pages are viewed</h2><p>Page views by broad section, not individual articles.</p>${bars(sectionBars)}</section>
      </div>
      <section class="panel detail"><h2>Event details</h2><p>Section indicates where an event happened, not its destination.</p>${rows ? `<div class="table-wrap"><table><thead><tr><th>Event</th><th>Section</th><th>Count</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p>No events in this period.</p>'}</section>
      <p class="footnote">Only selected actions on /health pages are tracked; other clinic and location pages are outside this tracker. Article names, search terms and visitor IDs are not collected. Blockers, network errors and navigation can prevent events from being recorded.</p>
    </main></body></html>`, { headers });
  },
};
