import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sections = ['seo', 'contactinfo', 'masthead', 'reviews', 'treatpain', 'logos', 'treatment', 'mediacoverage', 'testimonials', 'ourapproach', 'faqs', 'specialists', 'location', 'contactform', 'footer'];

export function getClinicData(slug: string) {
  const base = join(process.cwd(), 'src', 'landing', 'page_data', 'clinic');
  return Object.fromEntries(sections.map((section) => {
    const own = join(base, slug, `${section}.json`);
    const file = existsSync(own) ? own : join(base, 'default', `${section}.json`);
    return [section, JSON.parse(readFileSync(file, 'utf8'))];
  }));
}
