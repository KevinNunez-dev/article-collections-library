import { healthClickTargets, healthEvents, healthSections, scrollDepths } from '../src/lib/healthAnalytics.js';
import articles from './health-articles.generated.js';

const maxBytes = 512;

async function readBody(request) {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) return body + decoder.decode();
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
}

export default {
  async fetch(request, env) {
    const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
    if (new URL(request.url).pathname !== '/health/_events') return new Response('Not found', { status: 404, headers });
    if (request.headers.get('Origin') !== env.ALLOWED_ORIGIN) return new Response('Forbidden', { status: 403, headers });
    headers['Access-Control-Allow-Origin'] = env.ALLOWED_ORIGIN;
    headers.Vary = 'Origin';
    if (request.method === 'OPTIONS') {
      headers['Access-Control-Allow-Methods'] = 'POST';
      headers['Access-Control-Allow-Headers'] = 'Content-Type';
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers });
    if (!['text/plain', 'application/json'].includes(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase())) {
      return new Response('Unsupported content type', { status: 415, headers });
    }
    const body = await readBody(request);
    if (body === null) return new Response('Request too large', { status: 413, headers });
    let payload;
    try {
      payload = JSON.parse(body);
    } catch {
      return new Response('Invalid JSON', { status: 400, headers });
    }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)
      || !healthEvents.includes(payload.event) || !healthSections.includes(payload.section)) {
      return new Response('Invalid event', { status: 400, headers });
    }
    const keys = Object.keys(payload);
    const legacy = keys.length === 2 && keys.includes('event') && keys.includes('section');
    const expanded = keys.length === 4 && ['event', 'section', 'article', 'detail'].every((key) => keys.includes(key));
    if (legacy) {
      if (['scroll_depth', 'engaged_15s', 'careers_open', 'interface_action'].includes(payload.event)) return new Response('Invalid event', { status: 400, headers });
    } else if (expanded) {
      const { event, section, article, detail } = payload;
      const validArticle = typeof article === 'string'
        && (section === 'article' ? Object.hasOwn(articles, article) : article === '');
      const validDetail = typeof detail === 'string' && (
        event === 'scroll_depth' ? section === 'article' && scrollDepths.includes(detail)
          : event === 'engaged_15s' ? section === 'article' && detail === ''
            : event === 'page_view' ? detail === ''
              : detail === '' || (Object.hasOwn(healthClickTargets, detail) && healthClickTargets[detail] === event)
      );
      if (!validArticle || !validDetail) return new Response('Invalid event', { status: 400, headers });
    } else {
      return new Response('Invalid event', { status: 400, headers });
    }
    env.HEALTH_ANALYTICS.writeDataPoint({
      blobs: legacy ? [payload.event, payload.section] : [payload.event, payload.section, payload.article, payload.detail],
      indexes: ['health-library'],
    });
    return new Response(null, { status: 204, headers });
  },
};
