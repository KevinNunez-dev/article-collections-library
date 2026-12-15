import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const cities = [
  ['troy', 'Troy'], ['birmingham', 'Birmingham'], ['bloomfield-hills', 'Bloomfield Hills'],
  ['bloomfield-township', 'Bloomfield Township'], ['rochester', 'Rochester'],
  ['rochester-hills', 'Rochester Hills'], ['royal-oak', 'Royal Oak'], ['clawson', 'Clawson'],
  ['beverly-hills', 'Beverly Hills'], ['franklin', 'Franklin'],
  ['west-bloomfield-township', 'West Bloomfield Township'], ['auburn-hills', 'Auburn Hills'],
  ['lake-orion', 'Lake Orion'], ['oakland-township', 'Oakland Township'], ['clarkston', 'Clarkston'],
];

test('built city pages have distinct metadata, Troy clinic details and sitemap entries', async () => {
  const sitemap = await readFile(new URL('../dist/health/sitemap.xml', import.meta.url), 'utf8');
  for (const [slug, city] of cities) {
    const url = `https://rptclinic.com/health/clinic/rpt/${slug}/`;
    const html = await readFile(new URL(`../dist/health/clinic/rpt/${slug}/index.html`, import.meta.url), 'utf8');
    assert.ok(html.includes(`<title>Robotic-Assisted Therapy for ${city}, MI | RPT Clinic</title>`), city);
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), city);
    assert.match(html, new RegExp(`<h1[^>]*>Robotic-Assisted Therapy for ${city}, Michigan</h1>`));
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, city);
    assert.ok(html.includes('3250 W Big Beaver'), city);
    assert.ok(html.includes('DPT-led'), city);
    assert.ok(html.includes(`origin=${encodeURIComponent(`${city}, MI`)}`), city);
    assert.ok(html.includes(`Directions from ${city}`), city);
    assert.ok(html.includes('Troy Patient Reviews'), city);
    assert.ok(html.includes('Media Coverage'), city);
    assert.ok(html.includes('Hour Detroit Sponsored Content'), city);
    assert.ok(html.includes('Mayur Hole'), city);
    assert.doesNotMatch(html, /Communities served from our Troy clinic|Visiting RPT Clinic from/);
    assert.match(html, /href="#contact" id="btn-email"/);
    assert.doesNotMatch(html, /7138 Sashabaw|251 Diversion Street/);
    assert.doesNotMatch(html, /Pain Resolution 4 to 6 Sessions|Outperforms Other Methods|Most patients feel relief within their first few sessions/);
    assert.ok(sitemap.includes(`<loc>${url}</loc>`), city);
  }
});

test('the original clinic prototype keeps its existing content', async () => {
  const html = await readFile(new URL('../dist/health/clinic/rpt/index.html', import.meta.url), 'utf8');
  assert.match(html, /Pain Relief Treatment/);
  assert.match(html, /Locations Near You/);
  assert.doesNotMatch(html, /Communities served from our Troy clinic/);
});
