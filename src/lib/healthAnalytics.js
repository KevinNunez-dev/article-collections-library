export const healthEvents = [
  'page_view',
  'explore_rpt',
  'learn_more',
  'appointment',
  'article_open',
  'topic_open',
  'locations_open',
  'directions',
  'google_reviews',
  'careers_open',
  'interface_action',
  'scroll_depth',
  'engaged_15s',
];

export const healthSections = ['library', 'article', 'topic', 'locations', 'other'];

export const healthClickTargets = {
  header_appointment: 'appointment',
  hero_explore: 'explore_rpt',
  hero_learn_more: 'learn_more',
  hero_reviews: 'google_reviews',
  reviews_summary: 'google_reviews',
  reviews_profile: 'google_reviews',
  article_appointment: 'appointment',
  guide_appointment: 'appointment',
  bottom_cta: 'explore_rpt',
  bottom_appointment: 'appointment',
  hiring_banner: 'careers_open',
  article_careers: 'careers_open',
  article_card: 'article_open',
  search_result: 'article_open',
  topics_menu: 'interface_action',
  guide_minimize: 'interface_action',
  guide_close: 'interface_action',
  guide_reopen: 'interface_action',
  guide_restart: 'interface_action',
  hero_clinic_home: 'explore_rpt',
  hero_clinic_landing: 'explore_rpt',
  hero_contact: 'appointment',
  bottom_clinic_home: 'explore_rpt',
  bottom_clinic_landing: 'explore_rpt',
  bottom_contact: 'appointment',
  copy_clinic_home: 'explore_rpt',
  copy_clinic_landing: 'explore_rpt',
  copy_contact: 'appointment',
  clinic_panel_clinic_home: 'explore_rpt',
  clinic_panel_clinic_landing: 'explore_rpt',
  clinic_panel_contact: 'appointment',
  footer_contact: 'appointment',
};

export const scrollDepths = ['25', '50', '75', '100'];

export const healthClinicClickPlacements = {
  header_appointment: { destination: 'Contact page', placement: 'Header appointment button' },
  article_appointment: { destination: 'Contact page', placement: 'Article appointment button' },
  guide_appointment: { destination: 'Contact page', placement: 'Question guide appointment button' },
  bottom_appointment: { destination: 'Contact page', placement: 'Bottom banner appointment button (legacy)' },
  hero_clinic_home: { destination: 'RPT Clinic homepage', placement: 'Article hero button' },
  hero_clinic_landing: { destination: 'RPT landing page', placement: 'Article hero button' },
  hero_contact: { destination: 'Contact page', placement: 'Article hero button' },
  bottom_clinic_home: { destination: 'RPT Clinic homepage', placement: 'Bottom banner button' },
  bottom_clinic_landing: { destination: 'RPT landing page', placement: 'Bottom banner button' },
  bottom_contact: { destination: 'Contact page', placement: 'Bottom banner button' },
  copy_clinic_home: { destination: 'RPT Clinic homepage', placement: 'Article text link' },
  copy_clinic_landing: { destination: 'RPT landing page', placement: 'Article text link' },
  copy_contact: { destination: 'Contact page', placement: 'Article text link' },
  clinic_panel_clinic_home: { destination: 'RPT Clinic homepage', placement: 'Article clinic panel' },
  clinic_panel_clinic_landing: { destination: 'RPT landing page', placement: 'Article clinic panel' },
  clinic_panel_contact: { destination: 'Contact page', placement: 'Article clinic panel' },
  footer_contact: { destination: 'Contact page', placement: 'Footer contact link' },
};

export function classifyHealthClinicClick(href, placement) {
  if (!URL.canParse(href)) return null;
  const url = new URL(href);
  if (url.protocol !== 'https:' || url.hostname !== 'rptclinic.com' || url.port) return null;
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  const destination = pathname === '/' ? 'clinic_home'
    : pathname === '/contact' ? 'contact'
      : pathname === '/health/clinic/rpt' ? 'clinic_landing' : '';
  const target = `${placement}_${destination}`;
  if (!destination || !Object.hasOwn(healthClinicClickPlacements, target) || !Object.hasOwn(healthClickTargets, target)) return null;
  return { event: healthClickTargets[target], detail: target };
}
