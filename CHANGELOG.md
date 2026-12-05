# Changelog

## 1.12.0 — 2026-12-05

A site adopts it in two steps: add `rehypeShortAnswer` to `rehypePlugins` in
`astro.config.mjs`, and style `.short-answer` in its own stylesheet. Without
those the version bump changes nothing.

### Added
- **`rehypeShortAnswer`: "The Short Answer" as a card.** Wraps the
  "## The Short Answer" heading and the paragraph under it in
  `<aside class="short-answer">`, the way `rehypeKeyTakeaways` wraps Key
  Takeaways, so a site can give the two the same look. Only the heading and its
  first paragraph go in the card: a table, list or cards that follow stay in the
  article flow, and a disclosure line before the heading stays above the card.
  A heading with no paragraph directly under it is left as it is. The article
  text does not change.

## 1.11.1 — 2026-12-03

Use this instead of 1.10.0 and 1.11.0 on every site.

### Fixed
- **Share menu styling on sites with their own resets and link styles.** The
  menu's defaults had zero specificity, so on Album Amicorum (Tailwind 3,
  where the reset is not in a cascade layer, and every link is styled by a long
  `:not()` chain) the icon stacked above the label, "Copy link" lost its
  padding and the network names were underlined in the accent colour. Every
  rule now carries two classes, and the menu items' colour and underline are
  `!important`. heyrupert.com and No Black Swan look the same as before.
  To restyle: the `--share-*` variables, or a rule at least as specific as
  `.seo-share .seo-share__button`, loaded after seo-core's.

### Checked
- Built against all four sites: heyrupert.com (48 articles), No Black Swan
  (22), Album Amicorum (22) and The Homeschool Barn (no articles yet). All
  build and pass the audit; every article has both menus.

## 1.11.0 — 2026-12-03

Sites adopt it with the version bump alone. Built against heyrupert.com and
No Black Swan: both build and pass the audit unchanged.

### Added
- **A second share menu at the top of the article**, between the header and
  the body (before the table of contents). `ArticleLayout` now renders two by
  default, top and bottom. `share={{ position: "top" | "bottom" | "both" }}`
  sets it; default "both".
- **The menu opens on hover** with a mouse and closes shortly after the pointer
  leaves. A click on the button while it is open from hover keeps it open, as
  before, until a click outside or Escape. Touch and keyboard are unchanged:
  phones still get the system share sheet, Enter and Space toggle the menu.
- **Audit: `shareMenus`** (default 2). The number of share menus every article
  page must have; `shareMenu` reports a page with fewer and now checks every
  menu on the page. A site that sets the position to "top" or "bottom" sets
  `shareMenus: 1`.
- Export: type `SharePosition`. `ShareMenu.astro` takes `placement`
  ("top" | "bottom") for its margin and reports it in `data-share`.

## 1.10.0 — 2026-12-03

Sites adopt it with the version bump alone (TNV "Core Version"): every article,
old and new, gets a share menu on the next build. Built against heyrupert.com
(48 articles) and No Black Swan (22): both build and pass the audit unchanged.

### Added
- **Share menu on every article.** `ArticleLayout` renders a "Share" button
  after the article body, before the footer. It is not a slot, so a site that
  replaces the header, table of contents or footer still has it. The menu:
  LinkedIn, X, Facebook, WhatsApp, Email, Copy link. Each network is a plain
  link to that network's own share window with the article's canonical URL
  (and title where the network takes one), so it works without JavaScript.
  On phones and tablets the button opens the system share sheet instead, which
  lists the installed apps; that is the only route to Instagram, which has no
  web share link. If the sheet fails, the menu opens.
- **`share` prop on `ArticleLayout`** (`ShareOptions | false`):
  ```astro
  <ArticleLayout share={{ networks: ["linkedin", "x", "copy"], label: "Share" }} ... />
  ```
  Omitted: on, with `DEFAULT_SHARE_NETWORKS`. `share={false}` removes the menu.
- **Styling.** The defaults inherit the page's font and colours and have zero
  specificity, so any site rule on `.seo-share`, `.seo-share__button`,
  `.seo-share__menu` or `.seo-share__item` wins. `--share-border`,
  `--share-radius`, `--share-menu-bg`, `--share-menu-color` and `--share-gap`
  adjust the rest.
- **Audit: `shareMenu`** (default "error"). An article page without the share
  menu, with an empty one, or whose links do not carry the page's canonical
  URL. Every article rendered by 1.10.0 has the menu, so nothing starts
  failing; a site that passes `share={false}` sets `shareMenu: "off"`.
- **Audit: `linkPreviewTags`** (default "error"). An article page missing
  `og:title`, `og:description`, `og:image`, `og:url` or `twitter:card`; an
  `og:url` that is not the canonical; an `og:image` that is not in dist or is
  WebP, AVIF or SVG. These are what LinkedIn, Facebook, X and WhatsApp build
  the shared link's card from. Both sites pass today.
- Component export `seo-core/components/ShareMenu.astro`, for use on pages
  other than articles.
- Exports: `shareLinks`, `shareHref`, `DEFAULT_SHARE_NETWORKS`,
  `SHARE_NETWORK_LABELS`, `shareMenuProblems`, `linkPreviewProblems`,
  `LINK_PREVIEW_TAGS`; types `ShareOptions`, `ShareNetwork`, `ShareLink`.

### Changed
- Audit `externalLinks` no longer counts links inside the share menu, so the
  menu cannot make an article with too few sources pass.

### Not covered
- How each network renders the card: they fetch and cache the page
  themselves. LinkedIn's Post Inspector and Facebook's Sharing Debugger show
  and refresh what they hold.
- Share counts and click tracking.

## 1.9.0 — 2026-11-11

### Added
- **Audit: `aiCrawlerAccess`** (default "error"). Fails the build when
  robots.txt shuts an AI crawler out of the whole site: `Disallow: /` in the
  group that applies to it (its own, else `*`). Checks the
  `DEFAULT_AI_CRAWLERS` names, training and search. Path rules such as
  `Disallow: /portal/` are not a block. No site blocks one today, so nothing
  starts failing; a site that blocks a crawler on purpose sets
  `aiCrawlerAccess: "off"`.
- Export: `blockedCrawlers(robotsTxt, agents?)`.

### Not covered
- Host firewall rules (Vercel Bot Management, Cloudflare). They are set in the
  host dashboard and return 403 whatever robots.txt says.

## 1.8.0 — 2026-11-09

Sites adopt it with the version bump alone (TNV "Core Version"). Every new or
widened check reports as a warning by default, so no build starts failing.
From the heyrupert.com AI-visibility run (300 prompts on ChatGPT, Google AI
Mode and Perplexity): pages that answer engines read but did not use either
lacked a direct answer to the exact prompt or a quotable table.

### Added
- **Audit: `promptCoverage`** (default "warn"). An article may list the
  answer-engine prompts it is meant to win in frontmatter:
  ```yaml
  prompts:
    - prompt: "Is it worth paying someone to help me raise a pre-seed round?"
      heading: "Is it worth paying someone to help raise a pre-seed round?"
  ```
  For each entry the audit checks the built page: the prompt has a `heading`;
  an h2/h3 with that text exists; the section opens with a paragraph of at
  most `answerFirstMaxWords` words (default 60), not a table, list or a long
  preamble. Articles without `prompts`, and drafts, are skipped, so nothing
  changes until the generator writes the field.
- **Article schema: `prompts`** (`{ prompt, heading? }[]`, default `[]`).
- **Audit: `pricingTables`** (default "warn"). An article whose h1 or title is
  about cost, price, pricing or fees and has no `<table>`.
- Exports: `COMPARISON_HEADING`, `PRICING_HEADING`, `frontmatterPrompts`,
  `promptCoverageProblems`, type `ArticlePrompt`.
- Dependency: `js-yaml` (the version Astro already installs), to read
  frontmatter `prompts`.

### Changed
- **Audit: `comparisonTables` covers lists and alternatives**, not only
  "vs"/"versus" headings: "alternatives", "compared", "comparison", and
  "best/top … services|tools|firms|agencies|platforms|software|consultants|…".
  "Best practices…" and similar phrases do not match. Still "warn" by default.

### Not changed
- `externalLinks` stays "warn" (minimum 3). Sites that want it enforced set
  `externalLinks: "error"`.

## 1.7.0 — 2026-11-08

Sites adopt it with the version bump alone (TNV "Core Version"); no site code
changes. Fixes from the heyrupert.com technical audit. No audit check changes,
so no build starts failing.

### Fixed
- **RSS: raw HTML in article bodies is no longer escaped twice.** The feed's
  markdown renderer ran with `html: false`, so blocks such as the stat grid
  (`<ul class="glance-grid">`) appeared in feed readers as literal tags. It now
  passes HTML through, as the article pages do. TNV section markers
  (`<!-- …:START -->`) are stripped from the feed, as in the markdown copies.
- **Article schema: author `description` no longer ends mid-sentence.** The
  bio was cut at 300 characters (e.g. "…a home veterinary care company that
  raised"). It now keeps as many whole sentences as fit in 300 characters
  (`clipToSentence`).
- **Person schema `url` is the profile page without the fragment.** With a
  custom `authorPath` such as `/about/#jane`, `url` was
  `https://site/about/#jane` on articles while the profile page said
  `https://site/about/`. `@id` keeps the fragment; `url` drops it.
- **Person schema `image` on articles is an 800px rendition** (never upscaled)
  instead of the 96px byline thumbnail. A profile page that renders the same
  photo at width 800 now gets the identical file URL, so the Person node is
  the same on every page.

### Added
- **Middleware: baseline security headers on every response.**
  `X-Content-Type-Options: nosniff`, `Referrer-Policy:
  strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`,
  `Permissions-Policy: camera=(), microphone=(), geolocation=(),
  browsing-topics=()`. None restricts the scripts, styles or embeds a page
  loads. Options on `createBotMiddleware`:
  - `securityHeaders: false` turns them off;
  - `securityHeaders: { exclude: ["/portal"] }` skips proxied apps;
  - `securityHeaders: { contentSecurityPolicy: "…" }` (or
    `contentSecurityPolicyReportOnly`) adds a site-specific CSP. No CSP is
    sent by default.
- `securityHeaders()` and `SECURITY_HEADERS` exports (from `seo-core/middleware`).
- `clipToSentence()` helper (exported).

### Changed
- `createBotMiddleware` now returns a pass-through `Response` carrying the
  security headers for ordinary pages, where it used to return `undefined`.
  Crawler reporting, machine-copy headers and the trailing-slash redirect work
  exactly as before.

## 1.6.0 — 2026-11-08

Sites adopt it with the version bump alone (TNV "Core Version"). The new
response headers apply to every site that runs `site/middleware.js`. The
trailing-slash redirect is opt-in. New audit checks only warn, so no build
starts failing.

### Added
- **Middleware: canonical header on markdown copies.** `/…/index.md` responses
  get `Link: <…/>; rel="canonical"` pointing at the HTML page, so search
  engines fold the copy into the article rather than index a duplicate.
- **Middleware: `X-Robots-Tag: noindex` on `/llms.txt` and `/llms-full.txt`.**
  AI crawlers still fetch them; they stay out of search results.
- **Middleware: opt-in trailing-slash redirect.**
  `createBotMiddleware({ endpoint, trailingSlash: { exclude: ["/api", "/portal"] } })`
  308-redirects `/page` → `/page/` and `/x/index.html` → `/x/`. It skips paths
  with a file extension, non-GET/HEAD requests and the excluded prefixes. Use
  this instead of vercel.json `"trailingSlash": true` when the site proxies
  another app (that setting would also redirect `/api/*`).
- `DEFAULT_ROBOTS` export (the article schema default, now shared) for site
  layouts to use on every page.
- `machineCopyHeaders()`, `trailingSlashTarget()` (from `seo-core/middleware`) and
  `trailingSlashProblem()` helpers.
- Audit `robotsMeta` (default "warn"): flags an indexable page whose robots meta
  is missing or lacks `max-image-preview:large`.
- Audit `comparisonTables` (default "warn"): flags an article whose h1 or title
  says "vs" or "versus" but has no `<table>`.
- Audit `trailingSlashRedirect` (default "warn"): flags a site whose vercel.json
  doesn't set `"trailingSlash": true` and whose middleware doesn't opt in to
  `trailingSlash`. New `siteRoot` option (default: the parent of `distDir`).

### Changed
- `createBotMiddleware` now returns a `Response` for the cases above and
  `undefined` otherwise. Crawler reporting works exactly as before.

## 1.5.0 — 2026-11-07

Additive. Sites adopt it with the version bump alone (TNV "Core Version"); no
site code changes. Article pages only; the audit result is unchanged.

### Changed
- Article share image (`og:image`, `twitter:image`, Article schema `image`) is
  now JPEG instead of WebP. LinkedIn, Slack, iMessage and several AI answer
  surfaces do not reliably preview WebP.
- The share image is cropped to the exact `ogImageSize` (`fit: "cover"`).
  Before, Astro kept the source's proportions, so a site declaring 1200×630
  served 1200×675 while `og:image:height` said 630.
- Article schema `about` lists each topic once. The pillar keyword and a tag
  with the same text (any case or spacing) no longer appear twice.

### Added
- Article schema `citation`: one `CreativeWork` (name, url) per entry in the
  article's `externalLinks`, the same sources the page already shows.
- `uniqueTopics()` helper (exported).
- `.github/workflows/release-tag.yml`: when a push to `main` carries a
  `package.json` version with no tag, run typecheck and tests, require a
  matching CHANGELOG entry, then create tag `v<version>`. No manual tagging.

## 1.4.1 — 2026-11-06

Fix. Sites adopt it with the version bump alone (TNV "Core Version"). Sites
that removed `site/middleware.js` after 1.4.0 can put it back once on 1.4.1.

### Fixed
- `seo-core/middleware` crashed every request on Vercel with
  `500 MIDDLEWARE_INVOCATION_FAILED`. Vercel runs Routing Middleware on
  Node.js without transpiling `node_modules`, and Node will not load `.ts`
  files from `node_modules` (`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`).
  The middleware is now plain JavaScript (`index.js`, `bot-tracking.js`) with
  types in `index.d.ts`. Same API, same behavior.
- The middleware can no longer fail a page view: any error while reporting a
  crawler hit is swallowed and the request passes through.

### Added
- Tests: `seo-core/middleware` must load in plain Node through the package
  `exports`, and the middleware must not throw on a malformed request.

## 1.4.0 — 2026-11-06

Additive, but its middleware broke production on Vercel: use 1.4.1.

### Added
- Article links open in a new tab (`openLinksInNewTab`, applied in
  `ArticleBody`).
- `seo-core/middleware`: `createBotMiddleware`, `isCrawler` and
  `CRAWLER_UA_TOKENS`, reporting AI and search crawler hits to TNV Analytics.
  Inert until the site sets `TNV_BOT_TOKEN`.

## 1.3.1 — 2026-10-27

Text only. No detection rule changed, so every site keeps the same statuses.

### Changed
- Placeholders: each check now carries plain-language fix instructions for
  site owners working in Cursor or Claude Chat, kept in
  `src/placeholders/guides.ts` and merged into `BLUEPRINT_PLACEHOLDERS` by id.
  - `help` is now one line on what is still wrong.
  - New optional `steps` (numbered actions) and `prompt` (text to paste into
    Claude Chat or Cursor). `checkPlaceholders` passes both through.

### Fixed
- Page images: the help said to save images in `src/assets/`. The template
  renders them with a plain `<img src>`, so they must go in `public/` (the
  guide uses `public/images/` and `src: /images/<file>`).

## 1.3.0 — 2026-10-26

Additive. Nothing in the main entry point changed, so sites adopt it with the
version bump alone (TNV "Core Version"): same build output, same audit result.

### Added
- `seo-core/placeholders`: a live list of what a site built from the template
  still has to replace, and a checker that reports each item's status.
  - `BLUEPRINT_PLACEHOLDERS`: 19 checks for the SEO Blueprint (15 required,
    4 suggested), grouped Site config, Design, Images, Pages, Legal,
    Collections. Each has a stable `id`, a `label`, a `help` line and one of
    five kinds: `markers`, `value`, `exists`, `originals` (template files by
    SHA-256, read from the site's `scripts/template-originals.json`) and
    `imageBriefs` (YAML `image:` briefs with no `src:`).
  - `checkPlaceholders(files, manifest?)` returns per check `placeholder`,
    `replaced`, `review` (template text gone, a person must confirm: privacy,
    terms, testimonials) or `unknown` (expected file or setting missing), with
    file, line and the offending text, plus totals and `clear`.
  - `files` is any `SiteFiles` reader (`list()` + `read()`): `localSiteFiles(root)`
    for a local folder, or one over the GitHub API.
  - `seo-core/placeholders/blueprint.json`: the same list as plain JSON, for
    tools that read it from GitHub at a site's pinned tag. A test keeps it
    equal to `BLUEPRINT_PLACEHOLDERS`.
  - Helpers: `globToRegExp`, `templateFileHash`, `findImageBriefsWithoutSrc`.

## 1.2.0 — 2026-10-24

Additive. Sites adopt it with the version bump alone (TNV "Core Version"); no
site code changes, no new dependencies. Both new audit rules default to "warn",
so an existing site keeps building and only sees new warnings.

### Added
- `LENGTH_RULES`: one source for title and description lengths — article title
  55–60, article and service description 140–160, page title 50–60 (legal
  pages: max 60, see `LEGAL_PAGE_PATHS`), page meta description 140–160.
  Helpers `describeLengthRule()` and `fitsLengthRule()`, type `LengthRule`.
- Audit rule `pageMetaLengths` (default "warn"): a non-article page whose
  `<title>` or meta description is outside `LENGTH_RULES`. Skips 404 and
  paginated listings. The homepage meta description stays an error.
- Audit rule `placeholders` (default "warn"), only once `SITE_URL` is not
  `https://example.com`: a page that still shows `[PLACEHOLDER`, `[GAP:`,
  `Image placeholder`, `Placeholder name` or `Role to be confirmed`, or whose
  title or meta description starts with "Placeholder". Exported as
  `PLACEHOLDER_MARKERS`.

### Changed
- `articleBaseSchema`, `serviceSchema` and the article audit checks read their
  limits from `LENGTH_RULES`. The numbers are unchanged.

## 1.1.0 — 2026-10-20

Additive. Sites adopt it with the version bump alone (TNV "Core Version"); no
site code changes, no new dependencies.

### Added
- Page structured data, completed after every build by the existing
  `seoSitemap()` integration (`enrichPageSchema`). On each indexable page that
  already has JSON-LD it adds only what is missing:
  - a page node (`WebPage`; `AboutPage` for `/about/`, `ContactPage` for
    `/contact/`, `CollectionPage` for `/articles/`) with name, description,
    language, `isPartOf` the WebSite and its breadcrumb. The About page points
    `mainEntity` at its Person; the homepage points `about` at the Organization;
  - a `BreadcrumbList` on every page except the homepage, named from page titles;
  - Organization `description` (homepage meta description) and `alternateName`
    (the domain, e.g. "heyrupert") when the site does not set them.
  Option `pageSchema` on `seoSitemap()`: `{ pageTypes, exclude, organization }`,
  or `false` to turn it off.
- `ArticleLayout` prop `timeZone` (IANA name, default `America/Los_Angeles`).
- `zonedDateTime()`, `stripContentMarkers()`, `enrichPageSchema()`,
  `DEFAULT_PAGE_TYPES`, `DEFAULT_TIME_ZONE`, `SEO_CORE_VERSION`,
  `resetContentCacheOnUpgrade()`.

### Changed
- Article `datePublished` / `dateModified` (JSON-LD) and
  `article:published_time` / `article:modified_time` (meta) are full ISO 8601
  date-times at local midnight with the zone's offset
  (`2026-08-03T00:00:00-07:00`), which clears Google's "invalid datetime" and
  "missing timezone" warnings. The sitemap `lastmod` follows. Visible dates and
  `<time datetime>` are unchanged.
- `schemaType` defaults to `BlogPosting` (was `Article`). Articles that set it
  explicitly keep their value.
- The markdown alternate (`index.md`) and `llms-full.txt` no longer contain TNV
  section markers (`<!-- CMS-INTERNAL:START -->`, `WHERE-THINGS-STAND`, ...).
  The HTML keeps them for TNV.

### Fixed
- After a seo-core version change, `seoSitemap()` clears Astro's content cache
  once, so entries cached by a previous build (locally or in the host's build
  cache) are re-parsed with the current schema defaults.

## 1.0.0 — 2026-10-16

First stable contract. Breaking: every consumer migrates once (see "Migrating from 0.9.x").

### Added
- `seoSitemap()` Astro integration. After the build it writes one `/sitemap.xml`
  from the pages that exist in `dist/`: indexable, self-canonical pages only
  (no 404, redirect stubs or `noindex` pages), `lastmod` from
  `article:modified_time`. Options: `path`, `exclude`.
  Replaces `@astrojs/sitemap`.
- `DEFAULT_AI_CRAWLERS` (11 crawlers, CCBot allowed) and `DEFAULT_SITEMAP_PATH`.
- `ArticleLayout` named slots `header`, `toc`, `footer`, and props `logo`,
  `authorPath`, `ogImageSize`, `articleClass`, `bodyClass`, `defaultStyles`.
  Slug/filename guard, `<time datetime>` on dates, `inLanguage` on WebPage and
  Article nodes, `data-article-body` on the body wrapper.
- Configurable author profile path (`authorPath`) for Person JSON-LD, the
  byline, AuthorBio, llms.txt and the markdown alternate. A path with a
  fragment (`/about/#jane`) becomes the Person `@id`.
- Audit rules, each with an `off | warn | error` level:
  - `organizationLogo` (error): logo is SVG, a favicon, missing, not
    PNG/JPEG/WebP, or under 112×112px (`MIN_LOGO_PX`).
  - `emptySameAs` (warn): Organization `sameAs` is empty.
  - `externalLinks` (warn) + `minExternalLinks` (3): unique external links per article.
  - `unlinkedAttributions` (warn): "according to <Source>" with no link in the same sentence.
  - `slugMatchesFilename` (error): frontmatter `slug` differs from the filename.
  - Always on: the sitemap file exists and `robots.txt` references it
    (`sitemapPath`, default `/sitemap.xml`).
- `imageSize()`, `orgId()`, `websiteId()`, `authorUrl()`, `llmsHeader()`.
- `npm test` (node:test via tsx) and `npm run typecheck`.

### Changed (breaking)
- `SiteIdentity.logo` is required; `orgNode` no longer hardcodes `/favicon.svg`.
- `generateRobotsTxt`: `aiCrawlers` is optional (defaults to
  `DEFAULT_AI_CRAWLERS`); the `Sitemap:` line uses `sitemapPath`, default
  `/sitemap.xml` (was a hardcoded `/sitemap-index.xml`).
- `AuthorBio` takes `href` instead of `slug`.
- `generateLlmsFullTxt` no longer takes `team` / `services` (they were unused).
- `ArticleLayout` default column styles moved to the `.seo-core-article` class
  (applied unless `defaultStyles={false}`).
- Organization and WebSite `url` now end with a slash.

### Fixed
- `abs()` no longer adds a trailing slash to file URLs. Article `og:image`,
  JSON-LD `image` and author photo URLs were emitted as `…/hero.webp/`.
- llms.txt / llms-full.txt no longer print a doubled period after a tagline
  that ends with one. Empty Team / Services sections are omitted.
- `generateLlmsTxt` / `generateArticleMarkdown` / `generateRss` accept entries
  whose `body` is undefined.
- Draft detection now scans `llms-full.txt` and the configured sitemap, and
  matches whole slugs only.

### Migrating from 0.9.x
1. Pin `"seo-core": "github:DoriFussmann/seo-core#v1.0.0"` and run `npm install`
   (the lockfile must move with it).
2. Add a raster logo (PNG/JPEG/WebP, at least 112×112px) under `public/` and
   pass `logo` everywhere a `SiteIdentity` is built (`orgNode`, `websiteNode`)
   and to `ArticleLayout`.
3. Sitemap: remove `@astrojs/sitemap` (dependency and integration) and add
   `seoSitemap()` to `integrations` in `astro.config.mjs`. Search Console and
   Bing should then be pointed at `/sitemap.xml`.
4. robots: drop any local crawler list unless the site deliberately differs;
   `generateRobotsTxt({ siteUrl })` is enough.
5. `generateLlmsFullTxt`: remove the `team` and `services` arguments.
6. Sites that render `AuthorBio` themselves: pass `href` instead of `slug`.
7. Sites whose author pages are not `/team/<slug>/`: pass `authorPath` to
   `ArticleLayout`, `generateLlmsTxt` and `generateArticleMarkdown`.
8. Run the build and the audit. Fix any `organizationLogo` or
   `slugMatchesFilename` errors; review the new warnings.
