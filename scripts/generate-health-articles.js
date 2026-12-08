import { readdir, readFile, writeFile } from 'node:fs/promises';
import matter from 'gray-matter';
import { articleBodyAreas } from '../src/lib/articleBodyAreas.js';

const directory = new URL('../src/content/articles/', import.meta.url);
const files = (await readdir(directory)).filter((file) => file.endsWith('.md')).sort();
const articles = {};
const bodyAreas = {};

for (const file of files) {
  const { data } = matter(await readFile(new URL(file, directory), 'utf8'));
  if (data.draft || data.seo?.noindex) continue;
  if (typeof data.title !== 'string' || !data.title.trim()) throw new Error(`Missing article title: ${file}`);
  const id = file.slice(0, -3);
  articles[id] = data.title;
  bodyAreas[id] = articleBodyAreas(data.title);
}

if (Object.keys(articles).length === 0) throw new Error('No published articles found for analytics.');
await writeFile(new URL('../analytics/health-articles.generated.js', import.meta.url), `export const bodyAreas = ${JSON.stringify(bodyAreas, null, 2)};\nexport default ${JSON.stringify(articles, null, 2)};\n`);
