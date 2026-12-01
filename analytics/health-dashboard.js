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

export default {
  async fetch(request, env, ctx) {
    if (!ctx.access) return new Response('Access required', { status: 403, headers });
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers });
    const url = new URL(request.url);
    if (url.pathname !== '/') return new Response('Not found', { status: 404, headers });
    const days = ['1', '7', '30'].includes(url.searchParams.get('days')) ? url.searchParams.get('days') : '1';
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
    if (!Array.isArray(result.data)) {
      console.error('Health analytics report returned an unexpected response');
      return new Response('Report temporarily unavailable. Check the Worker logs.', { status: 503, headers });
    }
    const rows = result.data.map((row) => `<tr><td>${escapeHtml(row.event)}</td><td>${escapeHtml(row.section)}</td><td>${escapeHtml(row.events)}</td></tr>`).join('');
    return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Health library analytics</title><style>
      body{font-family:system-ui,sans-serif;line-height:1.5;color:#17345c;background:#f5f8fc;margin:0}main{max-width:60rem;margin:3rem auto;padding:0 1rem}h1{margin-bottom:.25rem}p{color:#52657d}nav{display:flex;gap:1rem;margin:1.5rem 0}a{color:#1248a3}table{width:100%;border-collapse:collapse;background:#fff}th,td{text-align:left;padding:.8rem;border-bottom:1px solid #dce6f2}th{background:#eaf3ff}td:last-child,th:last-child{text-align:right}
    </style></head><body><main><h1>Health library analytics</h1><p>Aggregate events from the past ${days} day(s). Counts may be sampled and do not represent unique visitors or completed appointments.</p><nav aria-label="Reporting period"><a href="?days=1">24 hours</a><a href="?days=7">7 days</a><a href="?days=30">30 days</a></nav>${rows ? `<table><thead><tr><th>Event</th><th>Section</th><th>Events</th></tr></thead><tbody>${rows}</tbody></table>` : '<p>No events in this period.</p>'}</main></body></html>`, { headers });
  },
};
