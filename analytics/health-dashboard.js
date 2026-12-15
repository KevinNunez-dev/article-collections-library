import articles, { bodyAreas } from './health-articles.generated.js';
import dashboardClient from './dashboard-client.generated.js';
import { healthClickTargets, healthClinicClickPlacements } from '../src/lib/healthAnalytics.js';

const headers = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
};

const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#07192d"/><path d="M32 6 58 32 32 58 6 32Z" fill="#49c7ef"/><path d="M19 36h5v7h-5zm10-9h5v16h-5zm10-7h5v23h-5z" fill="#07192d"/></svg>';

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
const reportViews = {
  overview: 'Overview',
  articles: 'Articles',
  clicks: 'Clicks',
  body: 'Body map',
  activity: 'Activity',
};

function label(labels, key) {
  return Object.hasOwn(labels, key) ? labels[key] : key;
}

function targetLabel(key) {
  return healthClinicClickPlacements[key]?.placement || label(targetLabels, key);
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

function groupBodyAreas(stats, unknownViews) {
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
  return { grouped, unclassified };
}

function bodyFigure(grouped, days, preview = false) {
  const maximum = Math.max(0, ...grouped.map((region) => region.views));
  const colors = ['#dce6f2', '#a8d7f0', '#60b8d7', '#f7be62', '#e66a42', '#bc3034'];
  const svg = grouped.map((region) => {
    const level = region.views ? Math.max(1, Math.ceil(region.views / maximum * 5)) : 0;
    const target = `${preview ? `?view=body&amp;days=${days}` : ''}#body-${region.id}`;
    return `<a id="heat-${region.id}" href="${target}" aria-label="${escapeHtml(region.name)}: ${count(region.views)} article views. Show top articles"><g fill="${colors[level]}">${region.shape}</g></a>`;
  }).join('');
  return `<div class="body-figure"><svg viewBox="0 0 200 430" role="group" aria-label="Select a body area to see its most viewed articles">${svg}</svg><p class="heat-legend"><span>Fewer views</span><i></i><span>More views</span></p></div>`;
}

function bodyHeatmap(grouped, days, unclassified) {
  const topArticles = (region) => region.articles.sort((a, b) => b.views - a.views).slice(0, 5);
  const info = grouped.map((region) => `<div class="heat-info info-${region.id}"><strong>${escapeHtml(region.name)}: ${count(region.views)} views</strong>${region.articles.length ? `<ol>${topArticles(region).map((article) => `<li>${escapeHtml(articles[article.id])} (${count(article.views)})</li>`).join('')}</ol>` : '<p>No views recorded.</p>'}</div>`).join('');
  const selectors = grouped.map((region) => `.body-map:has(#heat-${region.id}:hover) .info-${region.id},.body-map:has(#heat-${region.id}:focus) .info-${region.id}{display:block}`).join('');
  const lists = grouped.map((region) => `<section id="body-${region.id}"><h3>${escapeHtml(region.name)} <span>${count(region.views)} views</span></h3>${region.articles.length ? `<ol>${topArticles(region).map((article) => `<li><a href="?view=articles&amp;days=${days}&amp;article=${encodeURIComponent(article.id)}">${escapeHtml(articles[article.id])}</a> <span>${count(article.views)}</span></li>`).join('')}</ol>` : '<p>No views recorded.</p>'}</section>`).join('');
  return `<section class="panel detail"><h2>Body-area article heat map</h2>
    <p>Article views only; searches are not collected. Areas are inferred from article titles. A view can count in multiple areas, and the diagram does not describe a visitor's symptoms.</p>
    <div class="body-map">${bodyFigure(grouped, days)}
    <div class="body-map-help"><p class="heat-default">Hover or focus an area for its top five articles. Select an area to jump to its list below.</p>${info}</div></div>
    <p>${count(unclassified)} article views could not be assigned to a body area. Older events without article identifiers are not included.</p>
    <div class="body-area-lists">${lists}</div><style>${selectors}</style></section>`;
}

export default {
  async fetch(request, env, ctx) {
    if (!ctx.access) return new Response('Access required', { status: 403, headers });
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers });
    const url = new URL(request.url);
    if (url.pathname === '/dashboard-particles.js') {
      return new Response(dashboardClient, { headers: { ...headers, 'Content-Type': 'text/javascript; charset=utf-8' } });
    }
    if (url.pathname === '/favicon.svg') {
      return new Response(favicon, { headers: { ...headers, 'Content-Type': 'image/svg+xml; charset=utf-8' } });
    }
    if (url.pathname !== '/') return new Response('Not found', { status: 404, headers });
    const days = ['1', '7', '30'].includes(url.searchParams.get('days')) ? url.searchParams.get('days') : '7';
    const requestedArticle = url.searchParams.get('article');
    if (requestedArticle && !Object.hasOwn(articles, requestedArticle)) return new Response('Unknown article', { status: 400, headers });
    const requestedView = url.searchParams.get('view');
    const view = requestedView === 'engagement' ? 'articles' : requestedView && Object.hasOwn(reportViews, requestedView) ? requestedView : requestedArticle ? 'articles' : 'overview';
    const selectedArticle = view === 'overview' || view === 'body' ? '' : requestedArticle || '';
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
        const name = row.detail ? targetLabel(row.detail) : `${label(eventLabels, row.event)} (other placement)`;
        targetCounts.set(name, (targetCounts.get(name) || 0) + value);
      }
    }
    const reportLink = (name, article = '', period = days) => `?view=${name}&amp;days=${period}${article ? `&amp;article=${encodeURIComponent(article)}` : ''}`;
    const trackedClicks = clickEvents.reduce((sum, event) => sum + (totals.get(event) || 0), 0);
    const scopedRows = selectedArticle ? result.data.filter((row) => row.article === selectedArticle) : result.data;
    const destinations = ['Contact page', 'RPT Clinic homepage', 'RPT landing page'];
    const destinationCounts = new Map(destinations.map((destination) => [destination, 0]));
    const destinationDetails = new Map();
    for (const row of scopedRows) {
      if (!Object.hasOwn(healthClinicClickPlacements, row.detail) || healthClickTargets[row.detail] !== row.event) continue;
      const { destination, placement } = healthClinicClickPlacements[row.detail];
      const value = Number(row.events);
      destinationCounts.set(destination, destinationCounts.get(destination) + value);
      const source = row.article ? label(articles, row.article) : label(sectionLabels, row.section);
      const key = JSON.stringify([destination, placement, source]);
      destinationDetails.set(key, (destinationDetails.get(key) || 0) + value);
    }
    const destinationBars = destinations.map((destination) => ({ label: destination, count: destinationCounts.get(destination) }));
    const destinationRows = [...destinationDetails.entries()].sort((a, b) => b[1] - a[1]).map(([key, value]) => {
      const [destination, placement, source] = JSON.parse(key);
      return `<tr><td>${escapeHtml(placement)}</td><td>${escapeHtml(destination)}</td><td>${escapeHtml(source)}</td><td>${count(value)}</td></tr>`;
    }).join('');
    const actionBars = clickEvents.map((event) => ({ label: eventLabels[event], count: scopedRows.filter((row) => row.event === event).reduce((sum, row) => sum + Number(row.events), 0) }));
    const sectionBars = Object.keys(sectionLabels).map((section) => ({ label: sectionLabels[section], count: viewsBySection.get(section) || 0 }));
    const rows = scopedRows.filter((row) => clickEvents.includes(row.event) || row.event === 'page_view').map((row) => `<tr><td>${escapeHtml(label(eventLabels, row.event))}</td><td>${escapeHtml(label(sectionLabels, row.section))}</td><td>${escapeHtml(row.article ? label(articles, row.article) : '—')}</td><td>${escapeHtml(row.detail ? targetLabel(row.detail) : '—')}</td><td>${count(Number(row.events))}</td></tr>`).join('');
    const sortedArticles = [...articleStats.entries()].sort((a, b) => b[1].views - a[1].views || articles[a[0]].localeCompare(articles[b[0]]));
    const scopedArticles = selectedArticle ? sortedArticles.filter(([id]) => id === selectedArticle) : sortedArticles;
    const articleTable = (entries, compact = false) => entries.length ? `<div class="table-wrap"><table><thead><tr><th>Article</th><th>Views</th>${compact ? '' : '<th>25%</th>'}<th>50%</th>${compact ? '' : '<th>75%</th><th>End</th>'}<th>Engaged / view</th><th>Appointment clicks</th></tr></thead><tbody>${entries.map(([id, stats]) =>
      `<tr><td><a href="${reportLink('articles', id)}">${escapeHtml(articles[id])}</a></td><td>${count(stats.views)}</td>${compact ? '' : `<td>${percentage(stats.depth25, stats.views)}</td>`}<td>${percentage(stats.depth50, stats.views)}</td>${compact ? '' : `<td>${percentage(stats.depth75, stats.views)}</td><td>${percentage(stats.depth100, stats.views)}</td>`}<td>${stats.views ? `${count(stats.intervals * 15 / stats.views)} sec` : '—'}</td><td>${count(stats.appointments)}</td></tr>`
    ).join('')}</tbody></table></div>` : '<p class="empty">No article-level activity recorded in this period.</p>';
    const targetBars = [...targetCounts.entries()].sort((a, b) => b[1] - a[1]).map(([label, count]) => ({ label, count }));
    const dailyCounts = new Map();
    const hourlyCounts = new Map();
    for (const row of dailyResult.data) {
      const value = Number(row.events);
      dailyCounts.set(row.day, (dailyCounts.get(row.day) || 0) + value);
      hourlyCounts.set(row.hour, (hourlyCounts.get(row.hour) || 0) + value);
    }
    const dailyEntries = [...dailyCounts.entries()].sort((a, b) => b[0].localeCompare(a[0]));
    const dailyTable = (entries) => entries.length ? `<div class="table-wrap"><table><thead><tr><th>Detroit date</th><th>Views</th></tr></thead><tbody>${entries.map(([day, value]) => `<tr><td>${escapeHtml(day)}</td><td>${count(value)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No views recorded in this period.</p>';
    const hourlyRows = [...hourlyCounts.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([hour, value]) => `<tr><td>${escapeHtml(hour)}:00–${escapeHtml(hour)}:59</td><td>${count(value)}</td></tr>`).join('');
    const bodyData = groupBodyAreas(articleStats, unknownArticleViews);
    const bodyPreview = bodyData.grouped.filter((region) => region.views).sort((a, b) => b.views - a.views).slice(0, 5).map((region) => ({ label: region.name, count: region.views }));
    const period = days === '1' ? '24 hours' : `${days} days`;
    const periodLinks = ['1', '7', '30'].map((value) =>
      `<a href="${reportLink(view, selectedArticle, value)}"${value === days ? ' aria-current="page"' : ''}>${value === '1' ? '24 hours' : `${value} days`}</a>`
    ).join('');
    const navigation = Object.entries(reportViews).map(([id, title]) =>
      `<a href="${reportLink(id, id === 'overview' || id === 'body' ? '' : selectedArticle)}"${id === view ? ' aria-current="page"' : ''}><span class="nav-marker" aria-hidden="true"></span>${title}</a>`
    ).join('');
    const filterNotice = selectedArticle ? `<div class="filter"><span>Article: <strong>${escapeHtml(articles[selectedArticle])}</strong></span><a href="${reportLink(view)}">Clear filter</a></div>` : '';
    const overview = `<section class="cards" aria-label="Overview">
      <div class="card"><p>Page views</p><strong>${count(totals.get('page_view') || 0)}</strong><small>Tracked library pages</small></div>
      <div class="card"><p>Tracked clicks</p><strong>${count(trackedClicks)}</strong><small>Selected links and buttons</small></div>
      <div class="card"><p>Appointment clicks</p><strong>${count(totals.get('appointment') || 0)}</strong><small>Not confirmed appointments</small></div>
      <div class="card"><p>Article link clicks</p><strong>${count(totals.get('article_open') || 0)}</strong><small>All articles combined</small></div>
    </section>
    <div class="overview-grid">
      <section class="panel wide"><div class="panel-heading"><div><h2>Top articles</h2><p>Views and reading progress</p></div><a href="${reportLink('articles')}">All articles →</a></div>${articleTable(sortedArticles.slice(0, 6), true)}</section>
      <section class="panel"><div class="panel-heading"><div><h2>Body-area interest</h2><p>Article views by topic area</p></div><a href="${reportLink('body')}">Body map →</a></div><div class="body-preview">${bodyFigure(bodyData.grouped, days, true)}<div class="body-preview-stats">${bodyPreview.length ? bars(bodyPreview) : '<p class="empty">No body-area views recorded in this period.</p>'}</div></div><p>Areas are inferred from article titles and can overlap.</p></section>
      <section class="panel"><div class="panel-heading"><div><h2>Page views by section</h2><p>All tracked library pages</p></div></div>${bars(sectionBars)}</section>
      <section class="panel"><div class="panel-heading"><div><h2>Recent daily views</h2><p>Detroit time</p></div><a href="${reportLink('activity')}">Activity →</a></div>${dailyTable(dailyEntries.slice(0, 7))}</section>
      <section class="panel"><div class="panel-heading"><div><h2>Clicks to RPT Clinic</h2><p>Known destinations, not traffic sources</p></div><a href="${reportLink('clicks')}">Click details →</a></div>${bars(destinationBars)}<p>Newly tracked links count from rollout; older clicks with unknown destinations are excluded.</p></section>
      <section class="panel"><div class="panel-heading"><div><h2>Top click placements</h2><p>Selected links and buttons</p></div><a href="${reportLink('clicks')}">All clicks →</a></div>${targetBars.length ? bars(targetBars.slice(0, 5)) : '<p class="empty">No clicks recorded in this period.</p>'}</section>
    </div>`;
    const reports = {
      overview,
      articles: `<section class="panel"><div class="panel-heading"><div><h2>Article performance and engagement</h2><p>Article-level tracking began with the expanded analytics rollout. Select an article to filter reports. Milestones measure article copy; engagement is estimated in 15-second intervals.</p></div></div>${articleTable(scopedArticles)}</section>`,
      clicks: `<div class="report-grid"><section class="panel"><h2>${selectedArticle ? 'Clicks on this article' : 'Clicks by placement'}</h2><p>Selected links and buttons; counts are not unique people.</p>${targetBars.length ? bars(targetBars) : '<p class="empty">No clicks recorded in this period.</p>'}</section><section class="panel"><h2>Actions by type</h2><p>${selectedArticle ? 'For this article' : 'Across the library'}.</p>${bars(actionBars)}</section></div>
        <section class="panel detail"><h2>RPT destination clicks by placement and source</h2><p>Contact, homepage and landing-page clicks with known destinations. New placements count from rollout; legacy clicks with unspecified destinations are excluded. Sources are the library section or article where the click occurred, not organic traffic sources.</p>${destinationRows ? `<div class="table-wrap"><table><thead><tr><th>Placement</th><th>Destination</th><th>Source page</th><th>Clicks</th></tr></thead><tbody>${destinationRows}</tbody></table></div>` : '<p class="empty">No known destination clicks recorded in this period.</p>'}</section>`,
      body: view === 'body' ? bodyHeatmap(bodyData.grouped, days, bodyData.unclassified) : '',
      activity: `<div class="report-grid"><section class="panel"><h2>${selectedArticle ? 'Article views by day' : 'Page views by day'}</h2><p>Detroit time; the first and last day may be partial.</p>${dailyTable(dailyEntries)}</section><section class="panel"><h2>${selectedArticle ? 'Article views by hour' : 'Page views by hour'}</h2><p>Combined across the selected period, in Detroit time.</p>${hourlyRows ? `<div class="table-wrap"><table><thead><tr><th>Local hour</th><th>Views</th></tr></thead><tbody>${hourlyRows}</tbody></table></div>` : '<p class="empty">No views recorded in this period.</p>'}</section></div>
        <section class="panel detail"><h2>Event details</h2><p>Section and article indicate where an event happened, not its destination. Earlier events have no article or placement.</p>${rows ? `<div class="table-wrap"><table><thead><tr><th>Event</th><th>Section</th><th>Article</th><th>Placement</th><th>Count</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p class="empty">No events recorded in this period.</p>'}</section>`,
    };
    return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(reportViews[view])} | Health library analytics</title><link rel="icon" type="image/svg+xml" href="/favicon.svg"><style>
      *{box-sizing:border-box}body{margin:0;background:#f5f7fb;color:#17345c;font:14px/1.5 system-ui,sans-serif}a{color:#1555a5}a:focus-visible{outline:3px solid #2672ce;outline-offset:3px}h1,h2,h3,p{margin-top:0}h1{font-size:1.65rem;line-height:1.2;margin-bottom:.25rem}h2{font-size:1rem;margin-bottom:.2rem}p{color:#60728a}small{color:#718096}
      .shell{display:grid;grid-template-columns:210px minmax(0,1fr);min-height:100vh}.sidebar{background:#fff;border-right:1px solid #e0e6ef;padding:1.5rem 1rem}.sidebar-inner{position:sticky;top:1.5rem}.brand-name{font-size:1rem;font-weight:750;color:#17345c}.brand-name span{display:block;color:#718096;font-size:.72rem;font-weight:500}.nav-label{margin:2rem .7rem .6rem;color:#8794a5;font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;font-weight:750}.report-nav{display:grid;gap:.2rem}.report-nav a{display:flex;align-items:center;gap:.65rem;color:#53657d;text-decoration:none;border-radius:.5rem;padding:.65rem .75rem;font-weight:600}.report-nav a:hover,.report-nav a[aria-current]{background:#eaf2ff;color:#1555a5}.nav-marker{width:.45rem;height:.45rem;border-radius:50%;background:#a9bbd1}.report-nav a[aria-current] .nav-marker{background:#2672ce}
      main{min-width:0;padding:1.6rem clamp(1rem,2.4vw,2.5rem) 2.5rem}.top{display:flex;align-items:end;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1rem}.top p{margin:0}.top-actions{display:flex;align-items:center;gap:1rem;flex-wrap:wrap}.period-nav{display:flex;gap:.25rem;padding:.2rem;border:1px solid #dce4ef;border-radius:.5rem;background:#fff}.period-nav a{padding:.4rem .65rem;border-radius:.35rem;text-decoration:none;color:#60728a;font-size:.8rem}.period-nav a[aria-current]{background:#173f79;color:#fff}.refresh,.panel-heading a{font-size:.8rem;font-weight:650;white-space:nowrap;text-decoration:none}.notice,.filter{display:flex;justify-content:space-between;gap:1rem;align-items:center;padding:.65rem .9rem;border:1px solid #d9e7f7;border-radius:.5rem;background:#eef5ff;margin-bottom:1rem}.notice p{margin:0;font-size:.78rem}.filter{background:#fff;font-size:.85rem}
      .cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));background:#fff;border:1px solid #e0e6ef;border-radius:.65rem;margin-bottom:1rem}.card{padding:1rem 1.15rem;min-width:0}.card+.card{border-left:1px solid #edf0f5}.card p{font-size:.78rem;margin:0}.card strong{display:block;font-size:1.65rem;line-height:1.3;color:#153e77}.card small{font-size:.72rem}
      .overview-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}.overview-grid .wide{grid-column:span 2}.report-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}.panel{min-width:0;background:#fff;border:1px solid #e0e6ef;border-radius:.65rem;padding:1rem 1.1rem}.panel-heading{display:flex;justify-content:space-between;align-items:start;gap:1rem;margin-bottom:.6rem}.panel p{font-size:.78rem;margin-bottom:.6rem}.panel-heading p{margin:0}.detail{margin-top:1rem}.empty{padding:.75rem 0;color:#718096}.bars{list-style:none;padding:0;margin:.8rem 0 0}.bars li+li{margin-top:.65rem}.bar-label{display:flex;justify-content:space-between;gap:.6rem;font-size:.78rem}.bar-track{height:.3rem;background:#edf2f8;border-radius:1rem;margin-top:.25rem;overflow:hidden}.bar-fill{height:100%;background:#3578cf;border-radius:1rem}
      .table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:.78rem}th,td{text-align:left;padding:.55rem .6rem;border-bottom:1px solid #edf0f5}th{color:#718096;font-size:.7rem;font-weight:650;white-space:nowrap}td:not(:first-child),th:not(:first-child){text-align:right;white-space:nowrap}td:first-child{min-width:10rem}td a{text-decoration:none}td a:hover{text-decoration:underline}.footnote{font-size:.72rem;margin:1.2rem 0 0}
      .body-map{display:flex;align-items:center;gap:2rem;flex-wrap:wrap}.body-figure{width:min(220px,100%);flex:none}.body-figure svg{width:100%;height:auto}.body-figure svg a{cursor:pointer}.body-figure svg a g{stroke:#fff;stroke-width:2}.body-figure svg a:hover g,.body-figure svg a:focus g{stroke:#17345c;stroke-width:3}.body-map-help{flex:1;min-width:min(100%,240px)}.heat-info{display:none}.body-map:has(svg a:hover) .heat-default,.body-map:has(svg a:focus) .heat-default{display:none}.heat-legend{display:flex;align-items:center;gap:.4rem;font-size:.7rem!important}.heat-legend i{width:4rem;height:.5rem;background:linear-gradient(90deg,#a8d7f0,#bc3034);border-radius:1rem}.body-area-lists{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:.75rem}.body-area-lists section{background:#f4f7fb;border-radius:.5rem;padding:.8rem}.body-area-lists h3{margin:0;font-size:.9rem}.body-area-lists h3 span,.body-area-lists li span{color:#60728a;font-size:.78rem}.body-area-lists ol,.heat-info ol{padding-left:1.3rem}
      .body-preview{display:flex;align-items:center;gap:1rem}.body-preview .body-figure{width:clamp(90px,9vw,135px)}.body-preview .heat-legend{font-size:.6rem!important;gap:.2rem;white-space:nowrap}.body-preview .heat-legend i{width:1.5rem;flex:none}.body-preview-stats{flex:1;min-width:0}.body-preview-stats .bars{margin:0}
      @media(max-width:1050px){.overview-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.overview-grid .wide{grid-column:span 2}}@media(max-width:760px){.shell{display:block}.sidebar{padding:.8rem 1rem;border-right:0;border-bottom:1px solid #e0e6ef}.sidebar-inner{position:static}.brand-name span,.nav-label{display:none}.report-nav{display:flex;overflow-x:auto;gap:.2rem;margin-top:.6rem}.report-nav a{white-space:nowrap;padding:.5rem .65rem}.nav-marker{display:none}main{padding:1rem}.cards{grid-template-columns:repeat(2,minmax(0,1fr))}.card:nth-child(3){border-left:0}.card:nth-child(n+3){border-top:1px solid #edf0f5}.overview-grid,.report-grid{grid-template-columns:1fr}.overview-grid .wide{grid-column:auto}.top-actions{width:100%;justify-content:space-between}}
      body{background:#07192d;background-image:radial-gradient(ellipse at 82% 10%,#0a4050 0,transparent 50%),linear-gradient(135deg,#0b2548,#071929 75%);background-attachment:fixed;color:#edf7ff;font-size:14px}
      #dashboard-particles{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.38;overflow:hidden}
      .shell{position:relative;z-index:1;grid-template-columns:230px minmax(0,1fr)}
      a{color:#8ed8ff}a:focus-visible{outline-color:#a6e4ff}p,small{color:#b4cadb}
      h1{font-size:clamp(1.8rem,2.4vw,2.4rem);font-weight:750;letter-spacing:-.035em}h2{font-size:1.02rem;letter-spacing:-.01em}
      .sidebar{background:rgba(4,17,33,.88);border-color:rgba(154,214,242,.16);padding:2rem 1.15rem;backdrop-filter:blur(16px)}
      .brand-name{color:#fff;font-size:1.15rem;letter-spacing:-.025em}.brand-name:before{content:'';display:inline-block;width:.65rem;height:.65rem;margin-right:.55rem;background:#49c7ef;box-shadow:0 0 16px #2fb9ef;transform:rotate(45deg)}.brand-name span{color:#9cb7ca;letter-spacing:.04em;margin-top:.2rem}
      .nav-label{color:#8eaabe;margin-top:2.6rem}.report-nav{gap:.35rem}.report-nav a{color:#bdd1e0;border:1px solid transparent;padding:.75rem .8rem}.report-nav a:hover,.report-nav a[aria-current]{background:rgba(52,151,204,.18);border-color:rgba(94,198,242,.26);color:#fff}.nav-marker{background:#789aae}.report-nav a[aria-current] .nav-marker{background:#54d1ff;box-shadow:0 0 10px #54d1ff}
      main{padding:2rem clamp(1rem,3vw,3rem) 3rem}.top{margin-bottom:1.5rem}.top p{color:#b4cadb}.period-nav{background:rgba(9,30,51,.88);border-color:rgba(148,205,232,.23);border-radius:.7rem}.period-nav a{color:#c0d3e2}.period-nav a:hover{color:#fff}.period-nav a[aria-current]{background:#267fab;color:#fff}.refresh,.panel-heading a{color:#9edfff}
      .notice,.filter{color:#eaf7ff;background:rgba(26,79,103,.77);border-color:rgba(144,221,246,.34);border-radius:.7rem;padding:.8rem 1rem}.notice p{color:#e3f3fb}.filter{background:rgba(24,62,85,.84)}
      .cards{gap:1rem;background:none;border:0;border-radius:0;margin-bottom:1rem}.card,.panel{background:linear-gradient(135deg,rgba(49,104,129,.72),rgba(17,54,76,.82));border:1px solid rgba(163,226,247,.32);box-shadow:0 12px 35px rgba(0,8,20,.2),inset 0 1px rgba(220,247,255,.12);backdrop-filter:blur(10px);border-radius:.85rem}
      .card{padding:1.2rem 1.25rem}.card+.card,.card:nth-child(3),.card:nth-child(n+3){border:1px solid rgba(163,226,247,.32)}.card p{color:#d5ecf7;font-weight:600}.card strong{color:#fff;font-size:2rem;letter-spacing:-.04em;margin:.2rem 0}.card small{color:#c1dce9}
      .overview-grid,.report-grid{gap:1rem}.panel{padding:1.25rem}.panel p{color:#d2e7f2}.panel-heading{margin-bottom:1rem}.empty{color:#d2e7f2}.bar-label{color:#dbeefa}.bar-track{height:.35rem;background:#254159}.bar-fill{background:linear-gradient(90deg,#1883ba,#5fd7ec)}
      th,td{border-color:rgba(169,211,230,.14)}th{color:#c9e2ee}td{color:#edf7ff}td a{color:#a6dfff}.footnote{color:#aec6d6}
      .body-figure svg a g{stroke:#bed5e1}.body-figure svg a:hover g,.body-figure svg a:focus g{stroke:#fff}.body-area-lists section{background:rgba(34,83,105,.72);border:1px solid rgba(172,226,246,.23)}.body-area-lists h3 span,.body-area-lists li span{color:#d5ecf7}
      @media(max-width:760px){.sidebar{padding:1rem;border-right:0;border-bottom:1px solid rgba(154,214,242,.16)}main{padding:1.2rem 1rem 2rem}.cards{gap:.75rem}.card{padding:1rem}.card strong{font-size:1.7rem}.report-nav a{padding:.5rem .65rem}}
      @media(prefers-reduced-motion:reduce){#dashboard-particles{display:none}}
    </style><script defer src="/dashboard-particles.js"></script></head><body><div id="dashboard-particles" aria-hidden="true"></div><div class="shell"><aside class="sidebar"><div class="sidebar-inner"><div class="brand-name">RPT Clinic <span>Health library analytics</span></div><p class="nav-label">Reports</p><nav class="report-nav" aria-label="Analytics reports">${navigation}</nav></div></aside><main>
      <div class="top"><div><h1>${escapeHtml(reportViews[view])}</h1><p>Health library · past ${period}</p></div><div class="top-actions"><nav class="period-nav" aria-label="Reporting period">${periodLinks}</nav><a class="refresh" href="${reportLink(view, selectedArticle)}">Refresh</a></div></div>
      <div class="notice"><p>${result.data.length ? 'Activity after opting out of library analytics is not collected.' : 'No events recorded in this period. Activity after opting out is not collected; new data may take time to appear.'} Counts may be sampled. They are not unique visitors or completed appointments.</p></div>
      ${filterNotice}${reports[view]}
      <p class="footnote">Activity after opting out of analytics is not collected; earlier aggregate events remain. Engagement time is estimated in 15-second increments while the page is visible and activity is recent; idle time and incomplete intervals are excluded. Scroll and time ratios compare independent event counts with views in the selected period, not linked sessions, and may be affected by period boundaries, sampling, blockers or network errors. Search terms, form answers and visitor IDs are not collected. Clicks are not completed appointments.</p>
    </main></div></body></html>`, { headers });
  },
};
