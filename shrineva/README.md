# SHRINEVA — website

Leasing site for **SHRINEVA**, a commercial building (open ground level plus three identical floors) at Plot No. D-15, Lalpur Housing Scheme, Bada Lalpur, Varanasi 221003, on a 24 m wide north-facing road, opposite the **upcoming** Apollo Hospital.

Angular 16 + Tailwind 3 app, **genuinely pre-rendered** per route at build time (Angular's own server renderer; the browser then reuses that HTML), deployed as static files plus one small PHP endpoint for enquiries. Domain: **shrineva.in**. Enquiries: **leasing@shrineva.in**.

## Run and build

```bash
npm install          # Node 18.x
npm start            # dev server
npm run build        # browser build + server build, then prerender + SEO files + gates. Always run the full build.
```

`npm run build` runs `ng build` (to `dist/shrineva`) and `ng run shrineva:server:production` (to `dist/shrineva-server`, build tool only, **never uploaded**). The initial bundle budget (`angular.json`) warns at 880 kB and fails at 1 MB; the ChaiX answers and engine (about 30 kB compressed) are a separate chunk that loads only when used. `postbuild` then runs:

1. `scripts/prerender.js`: renders every route of the real app with `renderModule` and writes `dist/shrineva/<route>/index.html` (13 routes) plus `404.html`. Each file holds the page exactly as a visitor sees it, with title, description, canonical, hreflang, Open Graph and JSON-LD written by `SeoService` during the render. Nothing is hidden. The home page also gets two `<link rel="preload">` for the first picture (tall for phones, wide for computers; a browser takes one). Any render error or timeout fails the build.
2. `scripts/build-seo.js`: writes `sitemap.xml` (hreflang alternates, the two PDFs, every picture with its description, and a `lastmod` that moves only when the content does), `robots.txt` (30 named search, AI-search, AI-assistant and AI-model crawlers, all allowed), `llms.txt`, `llms-full.txt` and the IndexNow key file, then runs the **quality gates**:
   - English titles 50-60 and descriptions 145-155 characters (Hindi route: 30-62 and 80-160); FAQ answers 40-60 words; exactly one H1; one canonical; `<html lang>` and hreflang pairs correct
   - valid JSON-LD: `Organization` (leasing contact), `Place` (the building), `WebSite`, `WebPage`, `BreadcrumbList`; never `RealEstateAgent`, `Accommodation`, `Residence`, `Apartment` or `LocalBusiness` (that would claim a staffed walk-in office); FAQPage matches the visible FAQ
   - no forbidden claims: "column-free" / "pillar-free", "60-70 m", "handover" (use "project completion"), a completion month without "target" and "subject to approvals", a year in a title or meta description, studio / residential wording, any VDA wording beyond the short badge
   - "Apollo" never without "upcoming / under construction" (Hindi: "निर्माणाधीन")
   - the home preload and first hero image are the hero image; the VDA badge appears exactly when `approvals.vda.show` is true
   - never "Stadium Road", never time-of-day wording (golden hour / night view), no lift capacity other than 10 passengers
   - the progress section (`#status`) with the targeted month and "Updated …" is on `/`, `/leasing` and `/walkthrough`; JSON-LD carries `dateModified` and the targeted completion; every named crawler is in `robots.txt` and none is shut out; every sitemap and llms link exists; the IndexNow key file is present
   - no hidden-text patterns, every `<img>` has alt, width, height and a loading mode, every link and asset resolves, every route is in the `.htaccess` whitelist
3. `scripts/test-chaix.js`: the ChaiX test (questions in English and Hindi, every specification row, wording rules, point-wise structure); see `docs/chaix.md`.

**SSR rules** (so the prerender keeps working): code that touches `window`, `document`, observers or timers is guarded with `isPlatformBrowser`. Nothing may start a timer or interval on the server, or the render never settles (40 s limit).

## Pages

| Page | Purpose |
|---|---|
| `/` | **First screen**, dark like the cover of the brochure: the building in the evening whose lights go on floor by floor (see "The opening"), visit, brochure, location, contact line, six facts. **Ask in one word** (opens ChaiX with the question). **The floors**: Ground, 1, 2, 3, Fourth, Terrace; the building opens at that floor, the plan, the area and the height stand beside it. Uses in one list and the brochure, guided walkthrough, **project progress** with the site photographs, **specification sheet**, map and distances, FAQ (native `<details>`), enquiry form |
| `/walkthrough` | The 50-second film with chapters, the guided walkthrough stop by stop, map and distances, project progress, photographs of the building as it stands today |
| `/floor-plans` | The same floors section as on the home page, the **site plan**, PDFs. Links such as `#third` open a floor, `#plan-third` its plan (on phones); the old `#ground`, `#typical` and `#structure` still work |
| `/brochure` | Both PDFs (one tap, no form) and every page of the brochure and every plan as a picture: the page that a search for the brochure or a floor plan should find |
| `/healthcare-diagnostic-space`, `/office-bank-coaching-space`, `/retail-showroom-cafe-space` | Intent pages for ads and search: headline and picture in one view (`app-page-header` with `picture`), answer first, facts, form, FAQ. Copy and pictures (`pictures`, `card`) in `landing.config.ts`; `/?intent=healthcare\|office\|retail\|floor` changes the home headline for an ad. On phones the bar at the foot holds Call and WhatsApp, so those two buttons show from 640 px up |
| `/location-contact` | **Map first** (satellite at the brochure coordinates 25.383306, 82.978028; our own drawn map stands there until Google's has loaded), distances, address, phone, WhatsApp, email, site-visit form, FAQ |
| `/leasing` | What is available, how leasing works, downloads and the enquiry form first, then project progress and FAQ |
| `/hi` | Hindi page (hreflang pair of `/`): answer, facts, floors, uses, distances, FAQ, contact. Copy in `hindi.config.ts` |
| `/privacy-disclaimer`, `/terms` | Legal |

Every page also carries **ChaiX** (bottom right: a pill with the avatar that greets, says its name and then shows questions of one word; while the page is scrolled down only the avatar stays), the WhatsApp button, a header with the red-pin **Location** button on every screen size and "Schedule a visit" from tablet width up, and on phones a Call / WhatsApp / Visit bar. Any content picture can be pressed to enlarge it (one lightbox at the root of the app).

Old URLs (`/property`, `/spaces/*`, `/infrastructure`, `/growth`, `/gallery`, `/brokers`, `/location`, `/contact`, `/privacy`, `/disclaimer`, `/business-fit`) 301 to the new pages in `.htaccess`, in the app router and in `vercel.json`.

## Where things live

| What | File |
|---|---|
| Facts: areas, plan figures, address, GPS, phones, hours, domain, `sameAs` | `src/app/config/property.config.ts` |
| Titles, descriptions, H1, sitemap priority per route | `src/app/config/seo.config.ts` |
| FAQ text (page, FAQPage markup, static HTML and llms.txt all read it) | `src/app/config/faq.config.ts` |
| Page copy shared with the static HTML: level areas, leasing points and steps | `src/app/config/content.config.ts` |
| Intent pages | `src/app/config/landing.config.ts` |
| Distances | `src/app/config/location.config.ts` |
| Hindi page copy (derived from the same figures) | `src/app/config/hindi.config.ts`, `src/app/pages/hindi-page/` |
| The floors: status, area, height, facts, labels on the picture, plan. **When a floor is leased, change its entry in `FLOOR_STATUS`** | `src/app/config/floors.config.ts`, `src/app/components/floors/`; pictures in `src/assets/images/floors/` (`tools/pictures/floors.py`; no parked cars in them, owner, 28 Dec 2026) |
| Plan viewer and plan sheets | `src/app/components/plan-stage/`; the drawings are made by `tools/plans/` (`geom_fp.py` reads the architect's two drawings of 27.04.26 from `tools/plans/cad/`, which is not in the repository, `export_site.py` writes `src/assets/images/plans/`; `print_plans.py` draws the 1:100 plan of the printed brochure) |
| Specification sheet (`SPEC_GROUPS`, shown on the home page and in the brochure; ChaiX reads it too); key facts; the stack; the **project status and timeline** (`PROJECT_STATUS`: stages, targeted completion month, update date, tenant-changes note) and dated progress entries (`PROGRESS_UPDATES`); items still to be confirmed (`ASK_ITEMS`) | `src/app/config/content.config.ts`, `src/app/components/building-specs/` |
| The form, one design everywhere (owner, 29 Dec 2026): **how to meet** (at the site, phone call, video call, just a question), day, time of day, **name, mobile, email (required)** and a note, with "Download brochure" beside the send button and again after sending. The home page, the dialog, the contact / leasing / business pages and the Hindi pages all use it | `src/app/components/lead-form/` (words in `lead-text.ts`, English and Hindi), `booking-popup/`, `contact/`, `src/app/core/ui-events.ts` (`openLeadPath`), `src/app/core/services/lead.service.ts` |
| **ChaiX**, the chat assistant: everything it knows, the engine, the window, the build test (see `docs/chaix.md`) | `src/app/config/chaix.knowledge.ts`, `src/app/core/chaix/chaix-engine.ts`, `src/app/components/chaix/`, `scripts/test-chaix.js` |
| The space finder (retired from the site; kept for reference, not built) | `parked/space-finder/` |
| Language of the shell (switch, pop-up, action bar, ChaiX) | `navbar`, `lead-form/lead-text.ts`, `chaix/chaix.text.ts`, `core/services/page-lang.service.ts` |
| Project progress section (stages + real site photographs, `#status`) | `src/app/components/project-timeline/` (photos from `SITE_PHOTOS` in `media.config.ts`) |
| Prerender and SEO build | `scripts/prerender.js`, `scripts/build-seo.js`, `scripts/lib/load-ts.js`, `src/main.server.ts`, `src/app/app.server.module.ts` |
| Images: first screen, tour stops (each in 640, 1000 and 1600 px, `pictureSet()` writes the `srcset`), plans, site photographs, film, brochure pages | `src/app/config/media.config.ts`, `src/assets/images/`, made by `tools/pictures/` (`hero.py`, `opening.py`, `flow.py`, `floors.py`, `renders.py`, `photos.py`, `map.js`, `share.js`, `film.py`, `brochure_pages.py`). **Pictures are cached for a year: a changed picture needs a new file name** |
| Brochure (8 pages) and floor-plan set (6 pages) PDFs, and the printed edition: generated from the same facts, in the site's fonts and colours (see "Brochure" below) | `src/assets/shrineva-brochure.pdf`, `src/assets/shrineva-floor-plans.pdf`, `tools/brochure/` |
| Logo (always the designed artwork, never typed text) | `src/app/components/brand-logo/`, `src/assets/images/logo-*.webp` |
| The scroll flow of the home page: the building turns, its floors come apart, one goes to its plan, and the brochure opens | `src/scripts/flow.js`, `floors/`, `main-layout/`; pictures `src/assets/images/flow/` (`tools/pictures/flow.py`) |
| The header while the page scrolls | `src/scripts/head.js`, `src/app/components/navbar/` |
| For AI assistants: MCP server, its card, tools in the page | `src/api/mcp.php`, `scripts/lib/agent.js`, `src/scripts/agent.js` |
| Structured data | `src/app/core/seo/schema.ts` |
| Enquiry delivery | `src/app/core/services/lead.service.ts`, `src/api/lead.php`, `src/api/config.php` |
| Apache rules | `src/.htaccess` |

**Rule for editing:** change a fact once in `property.config.ts` (or the config above); pages, schema, sitemap text, llms.txt and the static HTML all read from it. Do not type areas or distances into templates.

**Logo:** use `<app-brand-logo>` (`variant="lockup"` for header and footer, `variant="wordmark"` for large headings). The SG monogram and the SHRINEVA lettering are cut from the owner's logo with a transparent background.

## Brochure and plan-set PDFs

`node tools/brochure/build-brochure.js` rebuilds both PDFs (needs Playwright, Pillow, pikepdf and `pdftoppm`), checks them (`check-pdf.py` fails on anything see-through: some viewers draw a fade they cannot handle in pink) and writes the pages as pictures for `/brochure`. Brochure: cover, at a glance, floor by floor, floor plans, fourth floor and upper deck, site photographs, from the gate to your floor, map with specification and contact. Plan set: cover with the location, ground level, Floors 1 to 3, fourth floor, upper deck, map with specification. The sizes shown on the site are in `BROCHURE` (`media.config.ts`) and are checked by the build.

**Printed edition:** `node tools/brochure/build-brochure.js --press`, then `to-press.py` (CMYK for coated paper, outlines, 3 mm bleed, crop marks), `press-proof.py` (how it looks on paper), `impose.py` (A3 sheets for a digital printer) and `printer-sheet.js` (page order and paper for the press). Its middle pages carry one floor at 1:100. QR sheets and site boards: `build-qr-sheets.js`, `build-board.js`.

**Rules for every public picture and text:** the floors on offer are Floors 1 to 3 (the fourth floor and the roof appear as structure, with the building as a whole); the completion month is a target and always carries "subject to approvals"; no footfall claims.

**The brochure and the plan set download straight away from the site** (no form). Both PDFs are open to search engines (owner, 28 Dec 2026): they are in the sitemap, in the structured data (`DigitalDocument`) and on `/brochure`.

## The opening

On every load and every refresh of the home page the page starts dark with the SG mark and the name; the logo goes to its place in the header while the building goes up behind it: its outline, floor by floor, the outside closes, the lights go on (about 8 seconds in all). The words and buttons are there from the third second, and a tap, a key or scrolling ends it at once. It does not play while walking from page to page inside the site or after the back button. The other pages show the logo for a moment.

- `src/scripts/opening.js`, written into the page by `scripts/prerender.js`: seven pictures from one camera, blended by the graphics chip with one draw call per frame. `tools/pictures/opening.py` makes the pictures and the three small maps.
- **It never costs a visitor time.** A device without a working graphics chip, one that cannot keep up, reduced motion, data saver or a 2G line: the logo for 0.6 s, then the finished building, and nothing else is loaded. Speed tests run on machines without a graphics chip, so they measure this version. `window.__svFilm = 1` before the page loads shows the film in such a browser (for our own tests).
- The first picture: `home-hero/`, `tools/pictures/hero.py`. On computers the picture is always as high as the window and the building begins at 46 % of it (`--xb` in `home-hero.component.scss`): the words end before it at every size, and the sign is never cut.

## The scroll flow (home page)

`src/scripts/flow.js` runs without the app. Computers: the first screen and the floors lie over each other in one held frame while the page scrolls on under it; the building turns from the street to the view from above, its floors come apart, the first floor goes to its place beside its plan, and further down the building becomes the brochure, whose pages turn. Phones and tablets: the first screen is an ordinary one, the floors and the brochure are held. `<html class="flow-on">` switches the tall layout on; reduced motion or a very low window leave one ordinary page. Only `transform` and `opacity` change, nothing is laid out while scrolling, and the clock stops when nothing moves.

## Project timeline and site photographs

`PROJECT_STATUS` in `content.config.ts` drives the section on the home page (stages, real photographs, the "want changes to your floor?" note), the stage list on `/leasing` and `/walkthrough`, the FAQ answer "When will the SHRINEVA building be complete…", the structured data (`Place` properties and `dateModified`), `llms.txt` / `llms-full.txt` and brochure page 3. **To update it:** change a stage's `state` (`done`, `active`, `next`, `target`), `updated`, `updatedISO` and, when there are new photographs, `photosTaken` and the `SITE_PHOTOS` list; then rebuild the brochure (`node tools/brochure/build-brochure.js`), run `npm run build`, upload, and run `npm run indexnow`. The sitemap `lastmod` is `SITE_UPDATED` in `seo.config.ts`: change it whenever a page's text, pictures or plans change.

## SEO and AI discoverability

- **Crawlable by everything:** every page is pre-rendered, real HTML (no JavaScript needed to read it), with title, description, canonical, hreflang, Open Graph and JSON-LD.
- **`robots.txt`:** names every search engine, AI-search crawler (OAI-SearchBot, Claude-SearchBot, PerplexityBot, DuckAssistBot, Meta-WebIndexer), AI assistant fetcher (ChatGPT-User, Claude-User, Perplexity-User, MistralAI-User, Meta-ExternalFetcher) and model crawler (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, meta-externalagent, Amazonbot, CCBot and others) and allows them; only `/api/` is closed. Every group carries `Content-Signal: search=yes, ai-input=yes, ai-train=no` (owner, 29 Dec 2026: search and AI answers yes, training no; `SIGNAL` in `scripts/build-seo.js`). To keep a training crawler out completely, move its token in `AGENTS` (`scripts/build-seo.js`) to a `Disallow: /` group. A CDN or host "block AI bots" setting overrides this file: check `https://shrineva.in/robots.txt` after go-live.
- **`llms.txt` / `llms-full.txt`:** the summary and the whole site in Markdown, built from the same config as the pages. Google says Search does not use them; other assistants may.
- **MCP server** (`https://shrineva.in/mcp`, `src/api/mcp.php`): six read-only tools (building facts, one floor, location, documents, find an answer, how to book a visit) for assistants that speak the Model Context Protocol, versions 2026-07-28 and 2025-03-26 to 2025-11-25. It answers from `api/property.json`, which the build writes from the same config as the pages; it stores nothing and sends nothing. Its card is `/.well-known/mcp/server-card.json` (also `/mcp/server-card`), the catalogue `/.well-known/ai-catalog.json`.
- **Tools in the page** (WebMCP, `src/scripts/agent.js`): an assistant in the visitor's browser gets the same tools and one that opens the form filled in; the visitor sends it. The forms also carry `toolname` and `tooldescription`.
- **The name.** Google reads "shrineva" as a misspelling of "srinivas" until it has learnt the brand (it corrects names that look like common words, and says this takes time). Titles, headings, structured data (`alternateName`), PDF titles and picture names therefore say "SHRINEVA Varanasi"; the Hindi spelling is in `PROPERTY.brand.also`. Keep the pair together in new texts and in profiles outside the site.
- **IndexNow:** `npm run indexnow` (or the browser URL in `scripts/indexnow.js`) pings Bing and the other IndexNow engines after each upload. Google is told through Search Console.

## Content rules

- Facts only. No rent, price, deposit or other charge is quoted anywhere, and no footfall figure is published ("footfall potential" is the only wording). Approvals are limited to the owner's own statements, "VDA approved" and "Vastu compliant" (see the VDA badge note below). The completion month (March 2027) is shown only as a target, always with "subject to approvals"; the word is "project completion", never "handover" (tenants may ask for changes and the works then continue). There is no fit-out stage and no stage has its own date. The Apollo Hospital is always "upcoming / under construction". Use of any floor is "subject to floor suitability and applicable statutory approvals".
- Areas are about 3,500 sq ft gross and about 3,100 sq ft carpet per upper floor, approximate and subject to final measurement.
- Renders are labelled indicative. Photographs are labelled as construction progress. The renders themselves are not edited. No time-of-day labels anywhere (the first screen shows the evening, as on the brochure; no toggle).
- The road is "a 24 m (80 ft) wide north-facing road"; "Stadium Road" is not used (the build fails on it). The lift is a 10-passenger lift; no operating hours are shown.
- The space finder (a planning aid) is retired from the site and kept in `parked/space-finder/` for reference; nothing on the site refers to it.
- The studio / residential plan is not mentioned anywhere (there is no switch for it: the old proposed-residential form was removed, and the build fails if "studio", "2 BHK" or "serviced stay" appear).
- Floors are described as "Open-plan commercial floor plates with flexible tenant layouts". Never "column-free" (the build fails on it).
- **VDA badge:** shown on the owner's instruction (20 Nov 2026) as the short label "VDA approved" only (`approvals.vda` in `property.config.ts`; set `show: false` to remove it). Its scope (plan sanction, number, date) is still to be confirmed with the owner; no wider approval wording is allowed.

## Add a page

1. Create the page component and route in `src/app/app-routing.module.ts`.
2. Add it to `SEO_ROUTES` in `seo.config.ts` (give a translated page `lang` and `alternates`), and to the nav list in `scripts/build-seo.js`.
3. Add the path to the route whitelist line in `src/.htaccess`. The build fails if you forget.

## Public domain

Configured for **https://shrineva.in**. To change it:

```bash
node scripts/set-domain.js https://example.com
npm run build
```

## Where enquiries go

**One form, everywhere.** How to meet (at the site, phone call, video call, just a question), a day (the next five, or another within 60 days), a time of day, then **name, mobile number and email (required)** and a note. "Just a question" leaves out day and time and asks for the question. "Download brochure" stands beside the send button and in the thank-you, with an entry for the visitor's own Google Calendar and the directions. ChaiX's "Send my question to the team" uses the same handler.

```
visitor's browser ──► /api/lead.php (this site's hosting)
                          ├─ checks the fields, the host, the size; ignores bots (hidden field); at most 6 per visitor per 10 minutes
                          ├─ keeps a private copy: leads.csv + leads-YYYY-MM.jsonl  (folder "shrineva-leads" above public_html, else api/_data)
                          ├─ checks that the address can get mail at all (its domain has a mail server); if not: error "mailbox"
                          └─ emails leasing@shrineva.in (Reply-To = the visitor, so Reply answers them)
                      if the handler cannot be reached ──► FormSubmit (third party) ──► the leasing inbox
                      if that fails too, or the error is "mailbox" ──► the page says that the form could not send it, keeps what was typed
                                            and offers the same request as a WhatsApp message with one tap
```

The page shows "received" only when the handler confirms that the mail was handed to the mail system. If the mail system refuses it, the handler answers with an error (the visitor is told to call or WhatsApp) but the enquiry is still stored in `leads.csv`, so nothing is lost. The email subject names the path and the visitor (`[SHRINEVA] New site-visit request: <name> · <mobile>`, `New brochure download: …`, `New question: …`, `New question from the ChaiX chat: …`), and the body lists the name, mobile, email, the query, the page and the floor or business the visitor was looking at, and the UTM tags. The server checks the name and the mobile number; the email address is checked when one is given (the forms on the site require it).

**What has been tested, and what only you can test.** Tested here with a local PHP server and a stand-in mail program: validation and error messages, all three paths, the pop-up (phone, 320 px, landscape), ChaiX, the Hindi pop-up, the "mail failed" path (no false "sent", typed values kept, lead still stored), and the emails produced (To `leasing@shrineva.in`, Reply-To the visitor). **Not testable from here:** whether Hostinger's mail system delivers into the `leasing@shrineva.in` inbox. That needs the mailbox and the live site, so the first deployment ends with a real test (step 3 below).

**First deployment**

1. Create the mailbox `leasing@shrineva.in` (Hostinger → Emails). **On 29 Dec 2026 it did not exist: the domain had no mail plan and no MX record**, so no enquiry could reach it. Until it exists the form offers WhatsApp instead; the private copy in `leads.csv` is always kept.
2. For reliable delivery add `api/config.local.php` on the server (git-ignored, never committed; the Hostinger zip leaves it out):

   ```php
   <?php return [
     'transport' => 'smtp',
     'smtp' => ['host' => 'smtp.hostinger.com', 'port' => 465, 'secure' => 'ssl',
                'user' => 'leasing@shrineva.in', 'pass' => '********'],
     'from' => 'leasing@shrineva.in',
   ];
   ```
3. **Send the test:** from your phone on the live site submit one enquiry on each path (visit, brochure, question) and one through ChaiX. Four emails should reach `leasing@shrineva.in` within a minute or two. Look in the spam folder once and mark them "not spam". If nothing arrives but the entries are in `shrineva-leads/leads.csv`, the site works and only the mail transport needs the SMTP settings in step 2. To have a copy land in a personal inbox as well, add that address to `recipients` in `api/config.php` (or forward from the mailbox).
4. The first FormSubmit backup submission emails an activation link; click it or the backup stays silent. (It only runs when the handler cannot be reached.)
5. Add SPF, DKIM and DMARC for the domain in hPanel.

One public phone number everywhere (site, ChaiX, structured data, `llms.txt`, brochure and plan-set PDFs): +91 81140 80609, which is also the WhatsApp number. One public email: leasing@shrineva.in (owner, 22 Nov 2026). `property.config.ts` holds one number on purpose; do not add a second one.

## Analytics

`src/environments/environment*.ts` hold `ga4MeasurementId` (G-…), `googleAdsId` (AW-…) and `googleAdsLabels`. They are empty; nothing loads until set, but events still go to `window.dataLayer`. With IDs set, gtag.js loads once, GA4 and Ads are configured, and each conversion also sends its Ads label (tested with dummy IDs).

Events: `shrineva_commercial_lead` (a submitted enquiry on any path, including the pop-up and ChaiX), `shrineva_phone_click`, `shrineva_whatsapp_click`, `shrineva_brochure_download` (any `.pdf` link). Phone, WhatsApp and PDF clicks are caught by one delegated listener. Other events carry names and counts only, never typed text: `lead_dialog_open`, `lead_path_select`, `lead_form_error`, `site_visit_click`, `brochure_click`, `specs_question_click`, `floor_choose` / `floor_view` / `floor_enlarge`, `brochure_page_view`, `tour_step` / `tour_play` / `tour_zoom` / `tour_fullscreen` / `tour_enlarge`, `site_photo_open`, `map_mode`, and the ChaiX events listed in `docs/chaix.md` (`chaix_open`, `chaix_question`, ...). UTM tags and `gclid` are kept for the session and sent with every enquiry. If an older `leads.csv` exists on the server, rename it before the first new lead (columns changed).

## Deploy to Hostinger (static upload)

1. `npm run build`.
2. hPanel → File Manager (or FTP): back up `public_html`, remove the old site, upload the **contents** of `dist/shrineva/` including the hidden `.htaccess` and the `api/` folder. Do **not** upload `dist/shrineva-server/`.
3. Delete old folders if present: `location/`, `contact/`, `privacy/`, `disclaimer/`, `property/`, `spaces/`, `growth/`, `gallery/`, `business-fit/`, `infrastructure/`, `brokers/`.
4. Check: `curl -I http://shrineva.in/` (301 to https), `curl -I https://www.shrineva.in/` (301 to apex), `curl -I https://shrineva.in/contact` (301 to `/location-contact`), `curl -I https://shrineva.in/nope` (404).
5. Follow "Where enquiries go". In Google Search Console add the domain and submit `sitemap.xml`; do the same in Bing Webmaster Tools.

**Rollback:** keep the previous `public_html` as a zip; to roll back, delete the new files and restore it. `vercel.json` is included as an alternative; the PHP endpoint does not run there (forms use the FormSubmit route).

## Performance

The first download is pre-rendered HTML plus one application bundle (about 860 kB before compression; the build warns at 880 kB and fails at 1 MB). The ChaiX brain (about 30 kB compressed) is a separate download that loads when ChaiX is opened or its button is approached. The floors section uses pictures and drawings only (no 3D model to load). Other levers: Brotli and long caching in `.htaccess`, preloaded hero, tour images loaded on demand, the live map iframe only when near the viewport, a system Devanagari font on `/hi`, no CSS blur filters on large areas.

**Measured on 29 Dec 2026.** Lighthouse 13.9.1, simulated slow 4G and 4x CPU slowdown, headless Chromium without a graphics chip (so without the film of the opening): home 98-99 on phones (five runs of the final build; single runs of earlier builds between 94 and 99) and 100 on computers, all other pages 96-100 on phones; accessibility, best practices and SEO 100 everywhere; layout shift 0. Scrolling through the whole flow of the home page on a processor slowed four times: no pause over 50 ms (the version before had one of 0.7 s, the start of the app in the middle of the first scroll). Also run in Safari's engine (WebKitGTK 2.52) at phone and computer size. Not tested: a real iPhone, Firefox.

**What keeps the first screen cheap, and what not to undo:**

- **Deferred app start** (`scripts/lib/boot-loader.js`). Every page is complete HTML; the Angular bundle is fetched quietly after the first paint and starts at once when the visitor presses something, types or moves a mouse, **in the first pause of 0.6 s while they scroll** (starting takes a slow phone half a second: never in the middle of a scroll), at once when the address names a part of the page (`/floor-plans#ground`), or after 7 seconds. The first navigation never moves the page (`navigation-memory.service.ts`). A button pressed earlier shows a busy state and is pressed again once the app is ready. `<html data-app="loading|ready">` shows the state.
- **One layout at the start.** The scripts in the page ask for the window's size as media queries; `innerHeight`, `scrollY`, `offsetWidth` or `document.fonts.ready` read while the page is being built make the browser lay it out twice. The floors and the brochure section of the home page are left out of the first layout (`content-visibility: hidden` until `flow.js` sets `is-live`: at rest, at the first scroll, or at once when the address has a #part). On computers nothing of the floors shows before `is-set`: they lie over the first screen.
- **The hero picture is `decoding="sync"`**: when the app starts it is drawn again, and with `async` it was missing for one frame.
- **The app does not listen to scrolling.** The header, the reading line and the flow are small scripts outside it; a scroll listener inside the app makes Angular check the whole page at every event. Keep it that way (use `runOutsideAngular`).
- **Fonts never cause a fallback search.** The first layout is slow if the browser has to look through system fonts for a character the page font lacks. The four brand fonts are Latin subsets (`src/fonts/`), and a 1.3 kB symbols font (`SV Symbols`, Noto Sans Math under the SIL OFL) covers the arrows, primes and the approximately-equal sign that the subsets lack. It is embedded as a data URI in `src/styles.scss` so it is ready before the first layout; do not turn it into a file URL. SVG text names a bundled font too. `scripts/build-seo.js` fails the build if any page other than the Hindi pages contains a character that no bundled font has. To regenerate the symbols font see `src/fonts/README.md`.
- **Sections below the first screen are skipped until they are near.** They carry the class `cv` (`content-visibility: auto`, in `src/styles.scss`), and the footer has measured placeholder heights, so the page does not change length when it is drawn. `layOutAllSections()` (`src/app/shared/util/cv.ts`) switches the skipping off (`<html class="cv-off">`) before a scripted jump: the section rail, ChaiX links and a `#hash` on the Hindi page. A plain `href="#enquiry"` link jumps before any script runs, so the lead-form sections on the English pages are deliberately not `cv`; keep it that way.
- **The closed mobile menu is not laid out.** It is `content-visibility: hidden` while `inert`, with a discrete transition so that it still fades out (`navbar.component.scss`).

## Known follow-ups

- Angular 16 is out of support: plan an upgrade.
- Add GA4 / Ads IDs and profile URLs (`sameAs`: LinkedIn, YouTube, Instagram, Facebook, listing portals; the Google Business Profile is there) when available; `sameAs` is the strongest way to tie the site to the business for search and AI tools.
- Fill `PROGRESS_UPDATES` (`content.config.ts`) with dated entries; the section on `/walkthrough` appears with the first one. Update `PROJECT_STATUS` as stages complete.
- Hindi pages do not carry the timeline yet; add it to `hindi.config.ts` once the English wording is final.
- Floor-plan hotspots (lift, stairs, columns, windows, fire exit) need architect-verified coordinates before they are built. A labelled map needs the owner's pins (Google My Maps link).
- Hindi copy needs review by a Hindi reader. Booking pop-up, action bar and WhatsApp message switch to Hindi on `/hi`.
- Ground level is described as "covered parking for 12+ cars" everywhere (site, brochure, plan set); confirm with the owner.
- The map pin is at the brochure coordinates; a plot outline needs the corner coordinates (or a Google My Maps link) from the owner.
- Fire-fighting systems, power backup, water and connectivity appear only as "ask the leasing team" items until the owner confirms them (`ASK_ITEMS` in `content.config.ts`).
- No CAPTCHA on the enquiry endpoint (honeypot and rate limit only); consider Cloudflare Turnstile if spam appears.
- Not tested yet: Firefox and real devices (Chromium and WebKit engines were). Layout was swept at 320, 360, 390, 412 px, landscape phone, 768, 1024, 1280, 1440 and 1920 px, in the resting state and with the menu, ChaiX, the pop-up and the lightbox open.
- Enquiry emails go to `leasing@shrineva.in` only. Decide whether a personal inbox should also get a copy (see "First deployment", step 3).
- Dev builds print one Angular `NG0100` (value changed after check) warning from the walkthrough; production is unaffected.
- The map on the home and location pages loads live Google tiles; with no network (or a blocked Google) our own drawn map stays and the "Directions" and "Open in Google Maps" buttons beside it still work.
