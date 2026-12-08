import articles, { bodyAreas } from './health-articles.generated.js';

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
  careers_open: 'Careers links',
  interface_action: 'Interface buttons',
};
const targetLabels = {
  header_appointment: 'Header: make an appointment',
  hero_explore: 'Article hero: explore RPT',
  hero_learn_more: 'Article hero: learn more',
  hero_reviews: 'Article hero: Google rating',
  reviews_summary: 'Reviews: rating summary',
  reviews_profile: 'Reviews: read on Google',
  article_appointment: 'Article: appointment CTA',
  guide_appointment: 'Question guide: appointment CTA',
  bottom_cta: 'Bottom banner: explore RPT',
  bottom_appointment: 'Bottom banner: appointment',
  hiring_banner: 'Header: hiring banner',
  article_careers: 'Article: careers banner',
  article_card: 'Article card',
  search_result: 'Library search result',
  topics_menu: 'Header: topics menu',
  guide_minimize: 'Question guide: minimize',
  guide_close: 'Question guide: close',
  guide_reopen: 'Question guide: reopen',
  guide_restart: 'Question guide: start over',
};
const sectionLabels = {
  library: 'Library homepage',
  article: 'Articles',
  topic: 'Topics',
  locations: 'Locations',
  other: 'Other library pages',
};
const bodyRegions = [
  { id: 'head', name: 'Head and jaw', shape: '<ellipse cx="100" cy="38" rx="22" ry="29"/>' },
  { id: 'neck', name: 'Neck', shape: '<path d="M91 66h18v23H91z"/>' },
  { id: 'shoulders', name: 'Shoulders', shape: '<path d="M90 87 69 92 56 108 69 121 84 111 90 114z M110 87 131 92 144 108 131 121 116 111 110 114z"/>' },
  { id: 'arms', name: 'Arms and elbows', shape: '<path d="M57 110 68 121 56 196 43 192z M143 110 132 121 144 196 157 192z"/>' },
  { id: 'hands', name: 'Hands and wrists', shape: '<path d="M43 194 56 198 52 223 42 233 35 225z M157 194 144 198 148 223 158 233 165 225z"/>' },
  { id: 'back', name: 'Back and spine', shape: '<path d="M86 89h28l18 25-8 39 5 49H71l5-49-8-39z"/>' },
  { id: 'hips', name: 'Hips and pelvis', shape: '<path d="M71 204h58l5 38-18 17-16-12-16 12-18-17z"/>' },
  { id: 'knees', name: 'Knees', shape: '<path d="M71 310h23v21H70z M106 310h23l1 21h-24z"/>' },
  { id: 'legs', name: 'Legs', shape: '<path d="M68 244 84 259 99 250 95 306H70z M132 244 116 259 101 250 105 306h25z M70 334h24l-5 55H73z M106 334h24l-3 55h-16z"/>' },
  { id: 'feet', name: 'Feet and ankles', shape: '<path d="M73 392h16l-2 17-10 10H59l1-8 12-8z M111 392h16l1 11 12 8 1 8h-18l-10-10z"/>' },
];
const clickEvents = Object.keys(eventLabels).filter((event) => event !== 'page_view');

function label(labels, key) {
  return Object.hasOwn(labels, key) ? labels[key] : key;
}

function count(value) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value);
}

function percentage(value, views) {
  return views ? `${count(value / views * 100)}%` : '—';
}

function bars(items) {
  const maximum = Math.max(0, ...items.map((item) => item.count));
  return `<ul class="bars">${items.map((item) => `<li>
    <div class="bar-label"><span>${escapeHtml(item.label)}</span><strong>${count(item.count)}</strong></div>
    <div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:${maximum ? item.count / maximum * 100 : 0}%"></div></div>
  </li>`).join('')}</ul>`;
}

function bodyHeatmap(stats, days, unknownViews) {
  const grouped = bodyRegions.map((region) => ({ ...region, views: 0, articles: [] }));
  let unclassified = unknownViews;
  for (const [id, values] of stats) {
    if (!values.views) continue;
    const areas = bodyAreas[id] || [];
    if (!areas.length) unclassified += values.views;
    for (const region of grouped) {
      if (areas.includes(region.id)) {
        region.views += values.views;
        region.articles.push({ id, views: values.views });
      }
    }
  }
  const maximum = Math.max(0, ...grouped.map((region) => region.views));
  const colors = ['#dce6f2', '#a8d7f0', '#60b8d7', '#f7be62', '#e66a42', '#bc3034'];
  const topArticles = (region) => region.articles.sort((a, b) => b.views - a.views).slice(0, 5);
  const svg = grouped.map((region) => {
    const level = region.views ? Math.max(1, Math.ceil(region.views / maximum * 5)) : 0;
    return `<a id="heat-${region.id}" href="#body-${region.id}" aria-label="${escapeHtml(region.name)}: ${count(region.views)} article views. Show top articles"><g fill="${colors[level]}">${region.shape}</g></a>`;
  }).join('');
  const info = grouped.map((region) => `<div class="heat-info info-${region.id}"><strong>${escapeHtml(region.name)}: ${count(region.views)} views</strong>${region.articles.length ? `<ol>${topArticles(region).map((article) => `<li>${escapeHtml(articles[article.id])} (${count(article.views)})</li>`).join('')}</ol>` : '<p>No views recorded.</p>'}</div>`).join('');
  const selectors = grouped.map((region) => `.body-map:has(#heat-${region.id}:hover) .info-${region.id},.body-map:has(#heat-${region.id}:focus) .info-${region.id}{display:block}`).join('');
  const lists = grouped.map((region) => `<section id="body-${region.id}"><h3>${escapeHtml(region.name)} <span>${count(region.views)} views</span></h3>${region.articles.length ? `<ol>${topArticles(region).map((article) => `<li><a href="?days=${days}&amp;article=${encodeURIComponent(article.id)}">${escapeHtml(articles[article.id])}</a> <span>${count(article.views)}</span></li>`).join('')}</ol>` : '<p>No views recorded.</p>'}</section>`).join('');
  return `<section class="panel detail"><h2>Body-area article heat map</h2>
    <p>Article views only; searches are not collected. Areas are inferred from article titles. A view can count in multiple areas, and the diagram does not describe a visitor's symptoms.</p>
    <div class="body-map"><div class="body-figure"><svg viewBox="0 0 200 430" role="group" aria-label="Select a body area to see its most viewed articles">${svg}</svg><p class="heat-legend"><span>Fewer views</span><i></i><span>More views</span></p></div>
    <div class="body-map-help"><p class="heat-default">Hover or focus an area for its top five articles. Select an area to jump to its list below.</p>${info}</div></div>
    <p>${count(unclassified)} article views could not be assigned to a body area. Older events without article identifiers are not included.</p>
    <div class="body-area-lists">${lists}</div><style>${selectors}</style></section>`;
}

export default {
  async fetch(request, env, ctx) {
    if (!ctx.access) return new Response('Access required', { status: 403, headers });
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers });
    const url = new URL(request.url);
    if (url.pathname !== '/') return new Response('Not found', { status: 404, headers });
    const days = ['1', '7', '30'].includes(url.searchParams.get('days')) ? url.searchParams.get('days') : '7';
    const requestedArticle = url.searchParams.get('article');
    if (requestedArticle && !Object.hasOwn(articles, requestedArticle)) return new Response('Unknown article', { status: 400, headers });
    const selectedArticle = requestedArticle || '';
    const start = new Date(Date.now() - Number(days) * 86400000).toISOString();
    let result;
    let dailyResult;
    try {
      result = await env.ANALYTICS_SQL.query({
        query: `SELECT blob1 AS event, blob2 AS section, blob3 AS article, blob4 AS detail, COUNT(*) AS events
          FROM events.analyticsEngine.health_library_events
          WHERE timestamp >= $start
          GROUP BY event, section, article, detail ORDER BY events DESC`,
        params: { start },
      });
      dailyResult = await env.ANALYTICS_SQL.query({
        query: `SELECT formatDateTime(timestamp, '%Y-%m-%d', 'America/Detroit') AS day,
                 formatDateTime(timestamp, '%H', 'America/Detroit') AS hour, COUNT(*) AS events
          FROM events.analyticsEngine.health_library_events
          WHERE timestamp >= $start AND blob1 = 'page_view'${selectedArticle ? ' AND blob3 = $article' : ''}
          GROUP BY day, hour ORDER BY day DESC LIMIT 1000`,
        params: selectedArticle ? { start, article: selectedArticle } : { start },
      });
    } catch (error) {
      console.error('Health analytics report query failed', error);
      return new Response('Report temporarily unavailable. Check the dataset and Worker logs.', { status: 503, headers });
    }
    if (!result || !Array.isArray(result.data) || result.data.some((row) =>
      !row || typeof row.event !== 'string' || typeof row.section !== 'string' || typeof row.article !== 'string' || typeof row.detail !== 'string'
      || (typeof row.events !== 'number' && (typeof row.events !== 'string' || row.events.trim() === ''))
      || !Number.isFinite(Number(row.events)) || Number(row.events) < 0
    ) || !dailyResult || !Array.isArray(dailyResult.data) || dailyResult.data.some((row) =>
      !row || typeof row.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.day)
      || typeof row.hour !== 'string' || !/^(?:[01]\d|2[0-3])$/.test(row.hour)
      || (typeof row.events !== 'number' && (typeof row.events !== 'string' || row.events.trim() === ''))
      || !Number.isFinite(Number(row.events)) || Number(row.events) < 0
    )) {
      console.error('Health analytics report returned an unexpected response');
      return new Response('Report temporarily unavailable. Check the Worker logs.', { status: 503, headers });
    }
    const totals = new Map();
    const viewsBySection = new Map();
    const articleStats = new Map();
    const targetCounts = new Map();
    let unknownArticleViews = 0;
    for (const row of result.data) {
      const value = Number(row.events);
      totals.set(row.event, (totals.get(row.event) || 0) + value);
      if (row.event === 'page_view') viewsBySection.set(row.section, (viewsBySection.get(row.section) || 0) + value);
      if (row.event === 'page_view' && row.article && !Object.hasOwn(articles, row.article)) unknownArticleViews += value;
      if (row.article && Object.hasOwn(articles, row.article)) {
        const stats = articleStats.get(row.article) || { views: 0, depth25: 0, depth50: 0, depth75: 0, depth100: 0, intervals: 0, appointments: 0 };
        if (row.event === 'page_view') stats.views += value;
        if (row.event === 'scroll_depth' && row.detail === '25') stats.depth25 += value;
        if (row.event === 'scroll_depth' && row.detail === '50') stats.depth50 += value;
        if (row.event === 'scroll_depth' && row.detail === '75') stats.depth75 += value;
        if (row.event === 'scroll_depth' && row.detail === '100') stats.depth100 += value;
        if (row.event === 'engaged_15s') stats.intervals += value;
        if (row.event === 'appointment') stats.appointments += value;
        articleStats.set(row.article, stats);
      }
      if (clickEvents.includes(row.event) && (!selectedArticle || row.article === selectedArticle)) {
        const name = row.detail ? label(targetLabels, row.detail) : `${label(eventLabels, row.event)} (other placement)`;
        targetCounts.set(name, (targetCounts.get(name) || 0) + value);
      }
    }
    const trackedClicks = clickEvents.reduce((sum, event) => sum + (totals.get(event) || 0), 0);
    const actionBars = clickEvents.map((event) => ({ label: eventLabels[event], count: totals.get(event) || 0 }));
    const sectionBars = Object.keys(sectionLabels).map((section) => ({ label: sectionLabels[section], count: viewsBySection.get(section) || 0 }));
    const rows = result.data.filter((row) => clickEvents.includes(row.event) || row.event === 'page_view').map((row) => `<tr><td>${escapeHtml(label(eventLabels, row.event))}</td><td>${escapeHtml(label(sectionLabels, row.section))}</td><td>${escapeHtml(row.article ? label(articles, row.article) : '—')}</td><td>${escapeHtml(row.detail ? label(targetLabels, row.detail) : '—')}</td><td>${count(Number(row.events))}</td></tr>`).join('');
    const articleRows = [...articleStats.entries()].sort((a, b) => b[1].views - a[1].views).map(([id, stats]) =>
      `<tr><td><a href="?days=${days}&amp;article=${encodeURIComponent(id)}">${escapeHtml(articles[id])}</a></td><td>${count(stats.views)}</td><td>${percentage(stats.depth25, stats.views)}</td><td>${percentage(stats.depth50, stats.views)}</td><td>${percentage(stats.depth75, stats.views)}</td><td>${percentage(stats.depth100, stats.views)}</td><td>${stats.views ? `${count(stats.intervals * 15 / stats.views)} sec` : '—'}</td><td>${count(stats.appointments)}</td></tr>`
    ).join('');
    const selectedStats = articleStats.get(selectedArticle);
    const selectedSummary = selectedStats ? `<p>${count(selectedStats.views)} views · ${percentage(selectedStats.depth50, selectedStats.views)} reached 50% · ${percentage(selectedStats.depth100, selectedStats.views)} reached the end · ${count(selectedStats.appointments)} appointment clicks</p>` : '<p>No article-level activity recorded for this period.</p>';
    const targetBars = [...targetCounts.entries()].sort((a, b) => b[1] - a[1]).map(([label, count]) => ({ label, count }));
    const dailyCounts = new Map();
    const hourlyCounts = new Map();
    for (const row of dailyResult.data) {
      const value = Number(row.events);
      dailyCounts.set(row.day, (dailyCounts.get(row.day) || 0) + value);
      hourlyCounts.set(row.hour, (hourlyCounts.get(row.hour) || 0) + value);
    }
    const dailyRows = [...dailyCounts.entries()].map(([day, value]) => `<tr><td>${escapeHtml(day)}</td><td>${count(value)}</td></tr>`).join('');
    const hourlyRows = [...hourlyCounts.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([hour, value]) => `<tr><td>${escapeHtml(hour)}:00–${escapeHtml(hour)}:59</td><td>${count(value)}</td></tr>`).join('');
    const period = days === '1' ? '24 hours' : `${days} days`;
    const periodLinks = ['1', '7', '30'].map((value) =>
      `<a href="?days=${value}${selectedArticle ? `&amp;article=${encodeURIComponent(selectedArticle)}` : ''}"${value === days ? ' aria-current="page"' : ''}>${value === '1' ? '24 hours' : `${value} days`}</a>`
    ).join('');
    return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Health library analytics</title><style>
      *{box-sizing:border-box}body{font-family:system-ui,sans-serif;line-height:1.5;color:#17345c;background:#f4f7fb;margin:0}main{max-width:78rem;margin:0 auto;padding:2.5rem 1rem 4rem}h1,h2,p{margin-top:0}h1{font-size:clamp(1.8rem,4vw,2.5rem);margin-bottom:.3rem}h2{font-size:1.15rem;margin-bottom:.3rem}p{color:#52657d}.eyebrow{color:#1763ae;font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin-bottom:.5rem}.top{display:flex;justify-content:space-between;align-items:end;gap:1rem;flex-wrap:wrap}.top p{margin-bottom:0}nav{display:flex;gap:.4rem;flex-wrap:wrap;margin:1.5rem 0}a{color:#1248a3}nav a{padding:.5rem .85rem;border:1px solid #cfdeed;border-radius:.5rem;background:#fff;text-decoration:none}nav a[aria-current]{background:#173f79;color:#fff;border-color:#173f79}.notice{background:#eaf3ff;border:1px solid #c9def6;border-radius:.75rem;padding:1rem;margin-bottom:1.25rem}.notice p{margin:0}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem}.card,.panel{background:#fff;border:1px solid #dce6f2;border-radius:.8rem;padding:1.2rem}.card p{margin:0;font-size:.9rem}.card strong{display:block;font-size:2rem;color:#153e77}.panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:1rem;margin-top:1rem}.panel p{font-size:.9rem}.bars{list-style:none;padding:0;margin:1rem 0 0}.bars li+li{margin-top:.8rem}.bar-label{display:flex;justify-content:space-between;gap:1rem;font-size:.9rem}.bar-track{height:.5rem;background:#e8eff7;border-radius:1rem;margin-top:.3rem;overflow:hidden}.bar-fill{height:100%;background:#3578cf;border-radius:1rem}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:.7rem;border-bottom:1px solid #e6edf5}th{font-size:.85rem}td:last-child,th:last-child{text-align:right}.detail{margin-top:1rem}.footnote{font-size:.85rem;margin-top:1.5rem}a:focus-visible{outline:3px solid #2672ce;outline-offset:3px}
      .body-map{display:flex;align-items:center;gap:2rem;flex-wrap:wrap}.body-figure{width:min(220px,100%);flex:none}.body-figure svg{width:100%;height:auto}.body-figure svg a{cursor:pointer}.body-figure svg a g{stroke:#fff;stroke-width:2}.body-figure svg a:hover g,.body-figure svg a:focus g{stroke:#17345c;stroke-width:3}.body-map-help{flex:1;min-width:min(100%,240px)}.heat-info{display:none}.body-map:has(svg a:hover) .heat-default,.body-map:has(svg a:focus) .heat-default{display:none}.heat-legend{display:flex;align-items:center;gap:.4rem;font-size:.7rem!important}.heat-legend i{width:4rem;height:.5rem;background:linear-gradient(90deg,#a8d7f0,#bc3034);border-radius:1rem}.body-area-lists{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:1rem}.body-area-lists section{background:#f4f7fb;border-radius:.5rem;padding:.8rem}.body-area-lists h3{margin:0;font-size:1rem}.body-area-lists h3 span,.body-area-lists li span{color:#52657d;font-size:.8rem}.body-area-lists ol,.heat-info ol{padding-left:1.3rem}
    </style></head><body><main>
      <div class="top"><div><p class="eyebrow">Private report</p><h1>Health library analytics</h1><p>Aggregate activity for the past ${period}.</p></div><a href="?days=${days}${selectedArticle ? `&amp;article=${encodeURIComponent(selectedArticle)}` : ''}">Refresh report</a></div>
      <nav aria-label="Reporting period">${periodLinks}</nav>
      <div class="notice"><p>${rows ? 'Only visitors who accepted optional analytics are included.' : 'No events recorded in this period. Analytics only counts visitors who accept; new data may take time to appear.'} Counts may be sampled. They are not unique visitors or completed appointments.</p></div>
      <section class="cards" aria-label="Overview">
        <div class="card"><p>Page views</p><strong>${count(totals.get('page_view') || 0)}</strong><p>Across tracked library pages</p></div>
        <div class="card"><p>Tracked clicks</p><strong>${count(trackedClicks)}</strong><p>Selected links and buttons</p></div>
        <div class="card"><p>Appointment clicks</p><strong>${count(totals.get('appointment') || 0)}</strong><p>Not confirmed appointments</p></div>
        <div class="card"><p>Article link clicks</p><strong>${count(totals.get('article_open') || 0)}</strong><p>All articles combined</p></div>
      </section>
      <div class="panels">
        <section class="panel"><h2>What readers click</h2><p>Selected links and buttons, across all tracked library pages.</p>${bars(actionBars)}</section>
        <section class="panel"><h2>Where pages are viewed</h2><p>Page views by broad section, not individual articles.</p>${bars(sectionBars)}</section>
      </div>
      <section class="panel detail"><h2>Article performance</h2><p>Article-level tracking begins only after the new consent is accepted. Scroll measures the article copy, not the entire page.</p>${articleRows ? `<div class="table-wrap"><table><thead><tr><th>Article</th><th>Views</th><th>25% reached</th><th>50% reached</th><th>75% reached</th><th>End reached</th><th>Engaged time / view</th><th>Appointment clicks</th></tr></thead><tbody>${articleRows}</tbody></table></div>` : '<p>No article-level activity recorded in this period.</p>'}</section>
      ${bodyHeatmap(articleStats, days, unknownArticleViews)}
      ${selectedArticle ? `<section class="panel detail"><h2>${escapeHtml(articles[selectedArticle])}</h2>${selectedSummary}<p><a href="?days=${days}">Show all articles</a></p></section>` : ''}
      <div class="panels"><section class="panel"><h2>${selectedArticle ? 'Clicks on this article' : 'Clicks by placement'}</h2><p>Selected links and buttons only. Counts are clicks, not unique visitors.</p>${targetBars.length ? bars(targetBars) : '<p>No clicks recorded in this period.</p>'}</section>
      <section class="panel"><h2>${selectedArticle ? 'Article views by day' : 'Page views by day'}</h2><p>Dates use Detroit time; the first and last day may be partial.</p>${dailyRows ? `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Views</th></tr></thead><tbody>${dailyRows}</tbody></table></div>` : '<p>No views recorded in this period.</p>'}</section></div>
      <section class="panel detail"><h2>${selectedArticle ? 'Article views by hour' : 'Page views by hour'}</h2><p>Combined across the selected period, in Detroit time.</p>${hourlyRows ? `<div class="table-wrap"><table><thead><tr><th>Local hour</th><th>Views</th></tr></thead><tbody>${hourlyRows}</tbody></table></div>` : '<p>No views recorded in this period.</p>'}</section>
      <section class="panel detail"><h2>Event details</h2><p>Section and article indicate where an event happened, not its destination. Earlier events have no article or placement.</p>${rows ? `<div class="table-wrap"><table><thead><tr><th>Event</th><th>Section</th><th>Article</th><th>Placement</th><th>Count</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p>No events in this period.</p>'}</section>
      <p class="footnote">Only consenting visitors on /health pages are counted. Engagement time is estimated in 15-second increments while the page is visible and activity is recent; idle time and incomplete intervals are excluded. Scroll and time ratios compare independent event counts with views in the selected period, not linked sessions, and may be affected by period boundaries, sampling, blockers or network errors. Search terms, form answers and visitor IDs are not collected. Clicks are not completed appointments.</p>
    </main></body></html>`, { headers });
  },
};
