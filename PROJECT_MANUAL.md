# RPT Clinic Health Library Manual

This is the maintenance reference for the Astro health-library project.

## Adding an Article

Before editing:

1. Read this manual and inspect a recent, working article in `src/content/articles/`.
2. Use its Markdown and frontmatter structure as the starting point.
3. Write the article copy, metadata, FAQs, key takeaways, and relevant internal and external links.
4. Verify city, location, service-area, and treatment references against current project information. Describe RPT and the RX2600 Therapeutic Robot conservatively: they may address appropriate muscular contributors after assessment; do not promise diagnosis, cure, or guaranteed results.
5. Validate the content and run `npm run build`. Review the generated route and sitemap entry.
6. Review `git status` and `git diff`; stage and commit only the files intended for this change.
7. Check the relevant deployment workflow and its result. After deployment, request the intended public URL and verify the page there.

These are separate statuses: **committed**, **build passed**, **deployed**, and **live verified**. Report only the statuses actually confirmed. If a build or deployment tool is unavailable, say so. Do not use a different hosting workflow as a substitute or imply that a commit or successful build means the public site has been updated.

### Copy-ready article example

Create a file such as `src/content/articles/example-sciatica-guide.md`. The filename becomes the article slug. Replace the example copy, dates, image, and links before publishing.

```markdown
---
title: "Example Sciatica Guide: What to Know"
description: "A concise, plain-language summary of the article for search results."
excerpt: "A short description shown on health-library cards."
category: Pain Management
categorySlug: pain-management
tags: [sciatica, sciatic nerve pain, back pain]
bodySystems: [musculoskeletal, nervous system]
contentType: guide
publishedAt: 2026-10-21
updatedAt: 2026-10-21
author: RPT Clinic Editorial Team
readingTime: 4
image: /health/images/Back/backpain-1.jpg
imageAlt: Person managing back and leg discomfort
keyTakeaways:
  - Summarize one useful point from the article.
  - Explain when a reader should seek professional assessment.
  - State what treatment can and cannot be expected to address.
faq:
  - question: When should I seek help?
    answer: Arrange an assessment when symptoms persist, worsen, or limit daily activities. Seek urgent care for emergency warning signs.
related: [when-to-see-a-doctor-for-sciatic-nerve-pain, lower-back-pain]
seo:
  title: "Example Sciatica Guide: What to Know"
  description: "A search-focused summary that is accurate and distinct from the article description."
  image: /health/images/Back/backpain-1.jpg
  noindex: false
---

## Start with the reader's question

Answer the main question directly, then explain the useful details in clear language.

## What to consider next

Use practical lists and relevant links. Describe RPT Clinic and the RX2600 Therapeutic Robot accurately, without unsupported treatment promises.
```

The shared page layout appends `| RPT Clinic` to `seo.title`; do not add the brand suffix yourself. `reviewedBy`, `related`, and `draft` are supported optional fields. Follow the current brief for keyword requirements rather than carrying a keyword list over from another article batch.

## Local Development

Install dependencies once:

```powershell
npm install
```

Start the local site:

```powershell
npm run dev
```

Build the production site and run type checks:

```powershell
npm run build
```

The build must pass before pushing or deploying.

## Production Domain

The canonical site is configured as:

```text
https://rptclinic.com
```

The `site` constant in `astro.config.mjs` sets Astro's canonical site and sitemap domain. It is intentionally fixed to `https://rptclinic.com`; `PUBLIC_SITE_URL` does not override it. Do not change this domain or the `/health` asset prefix for an article-only task.

Important indexable URLs:

```text
/health/
/health/article-slug/
/topics/topic-slug/
/locations/
/locations/location-slug/
/robots.txt
/sitemap-index.xml
```

## Add or Edit an Article

Article files are Markdown files in:

```text
src/content/articles/
```

Create a filename from the desired slug, such as:

```text
src/content/articles/hamstring-pain.md
```

The URL becomes:

```text
https://rptclinic.com/health/hamstring-pain/
```

Follow the [Adding an Article workflow](#adding-an-article) above for the copy-ready frontmatter and article example. The required and optional fields are defined in `src/content.config.ts`.

Content standards:

- Read this manual and inspect a recent article before drafting; reuse the established Markdown and frontmatter conventions.
- Give the article a useful substance and a clear angle. Expand topic clusters: overlapping keywords are allowed, and similar topics are not by themselves a reason to merge or replace existing articles.
- Follow the keyword requirements in the current brief; do not assume another article's keyword list applies.
- Use direct answers, plain language, useful lists, and meaningful `tags` and `related` article IDs.
- Include a section on when urgent medical assessment is needed.
- Check location references and treatment descriptions against current project information. RPT Clinic and the RX2600 Therapeutic Robot may address appropriate muscular contributors after assessment; do not claim diagnosis, cure, or guaranteed outcomes.
- Use `https://rptclinic.com/contact/` for any appointment CTA.
- Do not add medical-review names or credentials. Articles display only the RPT Clinic Editorial Team attribution.
- `reviewedBy` is an optional schema field, not a required article field.
- The shared layout appends `| RPT Clinic` to the SEO title; do not repeat the suffix in article frontmatter.

After editing, run `npm run build` and inspect the generated article route and sitemap. Review `git diff --check`, `git status`, and the exact diff; stage only intended files.

## Internal and External Links

The project automatically adds up to three contextual internal links in article body text. It links terms such as `shoulder`, `wrist pain`, `calf pain`, and `muscle stiffness` to related library pages.

It also:

- Normalizes `RX2600` to `RX2600 Therapeutic Robot`.
- Adds up to two body links per article to `https://rx2600.com/`.
- Adds up to two body links per article to `https://rptclinic.com/`.

Those rules live in:

```text
src/lib/content.ts
```

To add a new automatic internal-link term, add a `[term, article-slug]` entry to `topicLinks` in that file.

## Article Images and Thumbnails

Public assets are served from:

```text
public/images/
```

Article-card thumbnail assignments and third-party thumbnail credits are centralized in:

```text
src/config/articleImages.ts
```

To connect a new article to a thumbnail, add an entry such as:

```ts
'hamstring-pain': '/images/Leg/hamstring.jpg',
```

Article cards automatically crop images into a fixed compact `4:3` thumbnail. For third-party photos, verify the license and display any required creator, source, license, and modification credits on every card that uses the photo.

Image rules:

- Use web-friendly JPG, PNG, WebP, or AVIF.
- Keep file names descriptive and lowercase when possible.
- Do not leave HEIC or MOV source files under `public/`; Astro copies everything in `public` into the deployed site. Store originals outside the project or outside `public`.
- The current lower-leg WebP images are in `public/images/Leg/`.

## Homepage and Library Search

The homepage is:

```text
src/pages/index.astro
```

The library archive is:

```text
src/pages/health/index.astro
```

Search behavior is in:

```text
src/components/LibrarySearch.astro
```

The archive’s left-side A-Z browsing and topic navigation is in:

```text
src/components/LibraryNavigator.astro
```

The navigator's letter links use `/health?letter=A`; sidebar searches use `/health?q=term`. The health archive shows 30 articles per page, ordered by most recently updated. Its page controls and A-Z filter apply to the complete archive; library search also searches all articles.

## Health Library Analytics

The health library has optional aggregate analytics. The build-time feature flag is **off by default**; when enabled, analytics starts on visits unless the visitor has opted out. The notice and footer link to the library privacy notice and analytics preferences. A preference is stored in the browser's local storage; previous refusals remain respected, while clearing storage removes the preference. The separate clinic landing pages use `src/landing/layouts/LandingLayout.astro` and retain their existing tracking; this preference does not govern them.

The tracker sends allowlisted events, broad sections, published article identifiers, scroll milestones, and selected click placements to a separate Cloudflare Worker endpoint. It estimates engagement in 15-second increments while the article is visible and activity is recent, stopping after one minute of inactivity and capping each view at 30 minutes. It does not send cookies, referrers, full URLs, search terms, form answers, or visitor IDs. Article topics can reveal health interests; Cloudflare may still process network-level information to deliver and secure requests, and events have timestamps. The endpoint rejects unknown fields, article identifiers, milestones, and placements. Have clinic leadership and legal counsel review the library privacy notice, the general clinic policy, existing landing-page tracking, and applicable consent obligations before enabling or publishing.

### Setup and activation

1. Authenticate Wrangler to the intended Cloudflare account and deploy the collector with `npx wrangler deploy --config wrangler.analytics.jsonc`. The collector is separate from the site and must remain public; the GitHub Pages workflow does not deploy it. Its configured allowed origin is `https://rptclinic.com`.
2. The collector endpoint is `https://health-library-analytics.kevin-nunez-dev.workers.dev/health/_events`. Before enabling the site, send a JSON POST to that URL with `Origin: https://rptclinic.com`, content type `application/json`, and body `{"event":"page_view","section":"library","article":"","detail":""}`. Confirm HTTP 204 and query the dataset as described below. Invalid fields and untrusted origins should be rejected. Account for test activity when interpreting results. Legacy two-field events remain accepted during rollout.
3. Deploy the reporting Worker with `npx wrangler deploy --config wrangler.dashboard.jsonc`. Cloudflare Access protects all traffic to **only** `health-library-dashboard` with the approved Cloudflare account members policy; other members of that account may also sign in. Do not enable account-wide Worker protection: the collector must remain public. The dashboard fails closed until an authenticated Access context is present. Verify both anonymous denial and authorized login, and confirm the report can query the dataset.
4. Set `PUBLIC_HEALTH_ANALYTICS_ENABLED=true` and `PUBLIC_HEALTH_ANALYTICS_ENDPOINT` to the collector URL **at build time** only after the collector and privacy checks work. For the production Cloudflare Worker build, configure both under **Settings > Builds > Variables and secrets**, preserving existing variables. The user describes a SiteGround script in the `health` folder that fetches the Cloudflare deployment for `rptclinic.com/health/`; its operation and timing must be verified separately. For the independent GitHub Pages workflow, set both repository Actions variables if that target also needs analytics. Leaving the enabled variable unset or `false` keeps the banner and tracker off.
5. On the deployed `/health/` site, verify that a new visitor sees the notice and sends a page view, a previous refusal remains respected, and turning analytics off stops future requests across pages and tabs. Verify that turning it back on sends a page view, scroll milestone, engagement interval, and a named test click. Inspect event payloads for unwanted data. Verify the privacy page and mobile notice. Account for test events in reports. Do not claim a live deployment or successful collection until these checks pass.

The collector and dashboard both bundle an allowlist generated from published article files by `scripts/generate-health-articles.js`; their Wrangler build commands generate it automatically. After adding, renaming, or retitling an article, redeploy **both** Workers before publishing the site so its events are accepted and its current title and body-area grouping appear in the report. Deploy the collector first, then the dashboard, then the site. `npm run build` also generates the list for local tests; run `node --test tests/health-analytics.test.js tests/health-analytics-preferences.test.js tests/health-dashboard.test.js tests/health-engagement.test.js tests/article-body-areas.test.js` after generating it.

The Worker accepts only the known values from `src/lib/healthAnalytics.js` and the generated article list; it does not authenticate visitors, so automated or forged events can affect counts. Consider Cloudflare rate limiting and monitoring for abuse. The frontend uses `keepalive` requests, but browser blockers, network errors, and navigation can prevent some events from being recorded.

### Viewing counts

Once Access has been configured and verified, open `https://health-library-dashboard.kevin-nunez-dev.workers.dev/` and sign in as an authorized Cloudflare account member. The dashboard defaults to seven days and supports 24-hour, 7-day, and 30-day views. It summarizes selected clicks, daily and hourly views in Detroit time, and per-article views, scroll milestones, estimated engagement time, appointment clicks, and named placements. Its body heat map groups article views by terms in article titles using `src/lib/articleBodyAreas.js`; sciatica contributes to both back and legs. It does not collect searches or imply a visitor has a symptom. Areas can overlap, some articles are unclassified, and the map shows the five most viewed articles for each area. Earlier events cannot be attributed to an article or placement. Scroll percentages and engagement time per view compare independent event totals, not linked sessions; period boundaries, sampling, blockers, and lost requests can affect them. Zero means no recorded events, not necessarily no visitors; activity after opting out is not collected, and events may take time to appear. Earlier aggregate events remain after an opt-out. Counts are not unique people or confirmed appointments. The dashboard remains unavailable until Access is configured.

Title-based classification includes gluteal pain under hips and pelvis, migraines under head and jaw, and tailbone pain under both back and hips. General articles that do not identify a specific body area remain unclassified. After changing classification rules, redeploy the dashboard Worker to recalculate body-area reports using existing article-attributed events; no visitor tracking changes are needed.

The overview summarizes the leading articles, page sections, recent days, click placements, and body areas, including a clickable body-map preview. Use the report navigation for complete article performance and engagement, click, body-map, and activity views. Selecting an article filters the article, click, and activity reports; the overview and body map remain library-wide. Existing engagement report links open the combined Articles report. Report and period selections are reflected in the URL.

The overview's clinic destination summary and Clicks report distinguish known clicks to the contact page, RPT Clinic homepage, and `/health/clinic/rpt/` landing page by placement and source article or section. They are not organic-traffic counts. Article-text, clinic-panel, footer, and destination-specific hero and bottom-banner placements begin recording only after the collector and site updates are deployed; older `hero_explore` and `bottom_cta` events lack a reliable destination and are excluded from destination totals. The article hero and bottom banner currently link to the clinic homepage, not the landing page. Only predefined destination and placement IDs are sent, never clicked URLs or their query strings. Deploy the collector first, then the dashboard, then the site when adding click IDs.

The dashboard reuses the landing-page Three.js particle component behind its reports. Its self-hosted browser bundle is generated by `scripts/generate-dashboard-client.js` during the dashboard Worker build and the site prebuild; it is served only after Cloudflare Access authentication. The dashboard's SVG favicon is also served by the Worker behind Access. The effect stops when the page is hidden or reduced motion is requested, and reports remain usable if WebGL is unavailable. Run both generation scripts before dashboard tests.

The dataset `health_library_events` is created after the first successful write. Alternatively, use Cloudflare's [Analytics Engine SQL API](https://developers.cloudflare.com/analytics/analytics-engine/sql-api/) with a private account API token having **Account Analytics Read** permission; never put the token in browser code or the repository. In PowerShell, set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` securely in your shell and run:

```powershell
.\scripts\health-analytics-report.ps1
.\scripts\health-analytics-report.ps1 -Days 7
```

The reports show aggregate counts for the requested period, weighted for Cloudflare sampling. Cloudflare currently retains Analytics Engine data for three months. These counts do not measure unique visitors; review [limits and pricing](https://developers.cloudflare.com/analytics/analytics-engine/pricing/) before deployment.

## Article Page Components

All health articles use one template:

```text
src/pages/health/[...slug].astro
```

It controls:

- Hero section and rotating article-header image
- Breadcrumbs and article metadata
- Key takeaways, article body, and FAQs
- Patient testimonials and comparison table when data exists
- Related health articles
- Recovery CTA band followed by the careers banner
- Careers banner linking to the RPT Clinic careers site
- The interactive question guide

Reusable article components are in:

```text
src/components/
```

The question guide is `ArticleNextStepGuide.astro`.

Desktop behavior: appears after approximately 40% scroll as a left-side panel. It can be minimized to a `?` bubble or closed for that page view. Mobile behavior: appears in the article flow after key takeaways.

Every article also displays the shared Google review carousel. JavaScript places it near 35-40% of page scroll at a suitable article-block or section boundary; the exact position varies with article length and screen size. Without JavaScript it remains after the article body. Its curated excerpts, profile link, and rating snapshot are maintained in `src/config/googleReviews.ts`; they do not update automatically. Use authorized review excerpts, preserve their meaning, and periodically verify the rating and count.

The shared media strip in `src/components/MediaProof.astro` links to RPT Clinic's coverage and identifies sponsored content. The location directory identifies the reviews as belonging to RPT Clinic in Troy; individual partner-location pages must not present them as that location's own reviews.

The shared team section in `src/components/MeetClinicTeam.astro` introduces members of RPT Clinic's Troy team, not article reviewers. Verify names and credentials against the clinic's current team page when updating it; do not attribute those clinicians to partner locations.

## Add a Location

The RPT Clinic landing page also has community-specific pages under `/health/clinic/rpt/<city>/`. The list is maintained in `src/landing/lib/serviceAreas.ts`, and the pages reuse the RPT landing design while identifying the Troy clinic as the destination. Their directions links start from the named community; visitors can adjust the starting point in Google Maps. City-page reviews are attributed to Troy, and sponsored media coverage is labeled. They are separate from the partner-location directory below. Update the community list only after confirming the intended service area, and avoid implying that RPT Clinic has a physical office in each community. City pages appear in the health sitemap; near-duplicate location pages can be treated as doorway pages by search engines, so maintain genuinely useful, verified local information rather than inventing location details. After changes, run `npm run build` followed by `node --test tests/city-landing-pages.test.js`.

All RX2600 locations come from:

```text
src/config/locations.ts
```

Add a new object to the `locations` array:

```ts
{
  slug: 'clinic-name-city-state',
  name: 'Clinic Name',
  address: 'Street address, Suite',
  city: 'City',
  region: 'MI',
  postalCode: '00000',
  phone: '(000) 000-0000',
  phoneHref: '+10000000000',
  website: 'https://example.com/',
  mapUrl: 'https://maps.app.goo.gl/example',
},
```

This automatically creates a page at:

```text
/locations/clinic-name-city-state/
```

The locator landing page is `src/pages/locations/index.astro`. The shared detail-page route is `src/pages/locations/[slug].astro`.

## Branding and Footer

Shared clinic and brand data:

```text
src/config/brand.ts
src/config/clinic.ts
```

The footer is:

```text
src/components/Footer.astro
```

The footer logo comes from the official RPT Clinic URL. Shared appointment links use `brand.appointmentUrl`, which should remain:

```text
https://rptclinic.com/contact/
```

The shared header, footer, and article-end careers banner link to `https://careers.rptclinic.com/`. Their shared URL is defined in `src/config/brand.ts`; the header link is in the `headerNav` list there.
The shared hiring banner appears above the navigation on library and clinic landing pages; its content and styling are in `src/components/HiringBanner.astro`.

## SEO Checklist Before Deployment

1. Run `npm run build` with no errors.
2. Confirm the `site` constant in `astro.config.mjs` is the intended canonical domain (`https://rptclinic.com` for this project).
3. Visit `/robots.txt` and confirm it points to `/sitemap-index.xml`.
4. Visit `/sitemap-index.xml` and confirm URLs use `https://rptclinic.com`.
5. In Google Search Console, add and verify `rptclinic.com`, then submit the sitemap.
6. Inspect representative article, topic, and location URLs in Search Console after launch.
7. Use Google Rich Results Test on a representative article to check article FAQ and breadcrumb structured data.
8. Verify mobile layout, article thumbnails, and outbound appointment links on the deployed domain.

## Deployment

The production build command in `package.json` is:

```text
npm run build
```

The generated static site is in `dist/`. Do not manually edit `dist`; edit files in `src/` or `public/`, then rebuild. Pushing `main` triggers the connected Cloudflare Worker build and deployment. The user describes a SiteGround script in the `health` folder that fetches that deployment for `rptclinic.com/health/`; verify its operation and timing rather than assuming propagation. The repository also contains an independent GitHub Pages workflow. A successful deployment to either target does not by itself prove that the public clinic URL is serving the change.

Typical source-control workflow:

```powershell
npm run build
git diff --check
git status
git add src/content/articles/example-sciatica-guide.md
git commit -m "Describe the change"
git push origin main
```

Replace the example path with the exact intended files. Review `git status` before staging to ensure no raw HEIC/MOV assets or unrelated changes are included.

After pushing, inspect the Cloudflare build and deployment result, then verify the public clinic URL. Treat these as separate confirmations:

1. **Committed:** the intended change is in the repository.
2. **Build passed:** the production build completed successfully.
3. **Deployed:** the intended hosting workflow reports a successful deployment to its target.
4. **Live verified:** the requested public URL was fetched and the expected content was confirmed.

Report only the stages actually verified. If the relevant deployment tool or access is unavailable, state that limitation; do not substitute an unrelated host or workflow or imply the site is live.
