import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  DEFAULT_SHARE_NETWORKS,
  generateRobotsTxt,
  linkPreviewProblems,
  renderSitemapXml,
  runAudit,
  shareHref,
  shareLinks,
  shareMenuProblems,
} from "../src/index";

const SITE = "https://site.test";
const URL_ = `${SITE}/articles/a/`;
const TITLE = "Fees & terms: what's fair?";
const PAGE_TITLE = "An article title that is long enough for the audit rule";
const DESC = "d".repeat(150);

test("shareHref: each network gets the page URL, encoded", () => {
  const enc = encodeURIComponent(URL_);
  assert.equal(shareHref("linkedin", URL_, TITLE), `https://www.linkedin.com/sharing/share-offsite/?url=${enc}`);
  assert.equal(shareHref("facebook", URL_, TITLE), `https://www.facebook.com/sharer/sharer.php?u=${enc}`);
  assert.equal(shareHref("x", URL_, TITLE), `https://x.com/intent/tweet?url=${enc}&text=${encodeURIComponent(TITLE)}`);
  assert.equal(shareHref("whatsapp", URL_, TITLE), `https://wa.me/?text=${encodeURIComponent(`${TITLE} ${URL_}`)}`);
  assert.equal(shareHref("email", URL_, TITLE), `mailto:?subject=${encodeURIComponent(TITLE)}&body=${enc}`);
  assert.equal(shareHref("copy", URL_, TITLE), "");
  // A title with & or ? must not break out of its parameter.
  assert.equal(new URL(shareHref("x", URL_, TITLE)).searchParams.get("text"), TITLE);
  assert.equal(new URL(shareHref("x", URL_, TITLE)).searchParams.get("url"), URL_);
});

test("shareLinks: default list and order; a site's list is kept in order, unknown names and repeats dropped", () => {
  assert.deepEqual(
    shareLinks(URL_, TITLE).map((l) => l.network),
    ["linkedin", "x", "facebook", "whatsapp", "email", "copy"],
  );
  assert.deepEqual(shareLinks(URL_, TITLE).map((l) => l.network), [...DEFAULT_SHARE_NETWORKS]);
  const custom = shareLinks(URL_, TITLE, ["copy", "linkedin", "linkedin", "myspace" as never]);
  assert.deepEqual(custom.map((l) => l.network), ["copy", "linkedin"]);
  assert.equal(custom[1].label, "LinkedIn");
  assert.deepEqual(shareLinks(URL_, TITLE, []), []);
});

function menu(url = URL_, links = shareLinks(url, TITLE), placement = "bottom") {
  const items = links
    .map((l) =>
      l.network === "copy"
        ? `<li><button data-share-network="copy" hidden>Copy link</button></li>`
        : `<li><a data-share-network="${l.network}" href="${l.href.replace(/&/g, "&amp;")}">${l.label}</a></li>`,
    )
    .join("");
  return `<div data-share="${placement}" data-share-url="${url}"><details><summary>Share</summary><ul>${items}</ul></details></div>`;
}

test("shareMenuProblems: passes on the menu ArticleLayout renders; reports a missing, empty or mis-pointed one", () => {
  assert.deepEqual(shareMenuProblems(`<article>${menu()}</article>`, URL_), []);
  assert.match(shareMenuProblems("<article><p>Body</p></article>", URL_).join("\n"), /no share menu/);
  assert.match(shareMenuProblems(`<article>${menu(URL_, [])}</article>`, URL_).join("\n"), /no networks/);
  const wrong = shareMenuProblems(`<article>${menu(`${SITE}/articles/b/`)}</article>`, URL_).join("\n");
  assert.match(wrong, /not the canonical/);
  assert.match(wrong, /bottom share menu: link "linkedin" does not carry the canonical URL/);
  assert.match(wrong, /link "email"/);
});

test("shareMenuProblems: counts the menus and checks each one", () => {
  const top = menu(URL_, undefined, "top");
  assert.deepEqual(shareMenuProblems(`<article>${top}<p>Body</p>${menu()}</article>`, URL_, 2), []);
  assert.match(shareMenuProblems(`<article>${menu()}</article>`, URL_, 2).join("\n"), /1 share menu\(s\), want 2/);
  assert.deepEqual(shareMenuProblems(`<article>${menu()}</article>`, URL_, 1), []);
  const topWrong = menu(`${SITE}/articles/b/`, undefined, "top");
  const problems = shareMenuProblems(`<article>${topWrong}${menu()}</article>`, URL_, 2).join("\n");
  assert.match(problems, /top share menu shares/);
  assert.doesNotMatch(problems, /bottom share menu/);
});

function previewHead(overrides: Record<string, string | null> = {}) {
  const tags: Record<string, string | null> = {
    "og:title": "T",
    "og:description": DESC,
    "og:image": `${SITE}/_astro/hero.jpg`,
    "og:url": URL_,
    "twitter:card": "summary_large_image",
    ...overrides,
  };
  return Object.entries(tags)
    .filter(([, v]) => v !== null)
    .map(([k, v]) => (k.startsWith("og:") ? `<meta property="${k}" content="${v}">` : `<meta name="${k}" content="${v}">`))
    .join("");
}

test("linkPreviewProblems: missing tags, og:url off the canonical, image format and image file", () => {
  const has = (p: string) => p === "/_astro/hero.jpg";
  assert.deepEqual(linkPreviewProblems(previewHead(), URL_, has), []);
  assert.match(
    linkPreviewProblems(previewHead({ "og:image": null, "twitter:card": null }), URL_, has).join("\n"),
    /missing link-preview tag\(s\): og:image, twitter:card/,
  );
  assert.match(linkPreviewProblems(previewHead({ "og:url": `${SITE}/articles/a` }), URL_, has).join("\n"), /og:url .* is not the canonical/);
  assert.match(linkPreviewProblems(previewHead({ "og:image": `${SITE}/_astro/hero.webp` }), URL_, () => true).join("\n"), /og:image is WEBP/);
  assert.match(linkPreviewProblems(previewHead({ "og:image": `${SITE}/_astro/gone.jpg` }), URL_, has).join("\n"), /og:image \/_astro\/gone\.jpg is not in dist/);
  // An image on another host cannot be checked against dist.
  assert.deepEqual(linkPreviewProblems(previewHead({ "og:image": "https://cdn.test/x.jpg" }), URL_, has), []);
});

function captured(fn: () => void): { warnings: string; errors: string; exited: boolean } {
  const warn: string[] = [];
  const err: string[] = [];
  const original = { warn: console.warn, error: console.error, log: console.log, exit: process.exit };
  let exited = false;
  console.warn = (m: unknown) => warn.push(String(m));
  console.error = (m: unknown) => err.push(String(m));
  console.log = () => {};
  process.exit = (() => {
    exited = true;
  }) as never;
  try {
    fn();
  } finally {
    Object.assign(console, { warn: original.warn, error: original.error, log: original.log });
    process.exit = original.exit;
  }
  return { warnings: warn.join("\n"), errors: err.join("\n"), exited };
}

function articlePage(body: string, head = previewHead()) {
  const sources = [1, 2, 3].map((n) => `<a href="https://source${n}.test/">s${n}</a>`).join(" ");
  return `<!doctype html><html><head><title>${PAGE_TITLE}</title>
<meta name="description" content="${DESC}">
<link rel="canonical" href="${URL_}">${head}
</head><body><main><article><h1>The article heading</h1><div data-article-body><p>Text. ${sources}</p></div>${body}</article></main></body></html>`;
}

function auditOnce(html: string, extra: Record<string, unknown> = {}) {
  const dist = mkdtempSync(join(tmpdir(), "seo-core-share-"));
  try {
    mkdirSync(join(dist, "articles", "a"), { recursive: true });
    mkdirSync(join(dist, "_astro"), { recursive: true });
    writeFileSync(join(dist, "_astro", "hero.jpg"), "x");
    writeFileSync(join(dist, "articles", "a", "index.html"), html);
    writeFileSync(join(dist, "sitemap.xml"), renderSitemapXml([]));
    writeFileSync(join(dist, "robots.txt"), generateRobotsTxt({ siteUrl: SITE }));
    return captured(() =>
      runAudit({
        siteUrl: SITE,
        siteName: "S",
        articlesBase: "articles",
        distDir: dist,
        organizationLogo: "off",
        requireKeyTakeaways: false,
        requireWts: false,
        ...extra,
      }),
    );
  } finally {
    rmSync(dist, { recursive: true, force: true });
  }
}

test("audit: an article with the share menu and preview tags passes; without them the build fails", () => {
  const ok = auditOnce(articlePage(menu(URL_, undefined, "top") + menu()));
  assert.equal(ok.exited, false, ok.errors);
  assert.doesNotMatch(ok.warnings, /share|link-preview|og:/);

  const onlyBottom = auditOnce(articlePage(menu()));
  assert.equal(onlyBottom.exited, true);
  assert.match(onlyBottom.errors, /1 share menu\(s\), want 2/);
  assert.equal(auditOnce(articlePage(menu()), { shareMenus: 1 }).exited, false);

  const bare = auditOnce(articlePage("", ""));
  assert.equal(bare.exited, true);
  assert.match(bare.errors, /articles\/a\/index\.html: no share menu/);
  assert.match(bare.errors, /articles\/a\/index\.html: missing link-preview tag\(s\)/);

  const warned = auditOnce(articlePage("", ""), { shareMenu: "warn", linkPreviewTags: "warn" });
  assert.equal(warned.exited, false, warned.errors);
  assert.match(warned.warnings, /no share menu/);

  const off = auditOnce(articlePage("", ""), { shareMenu: "off", linkPreviewTags: "off" });
  assert.equal(off.exited, false, off.errors);
  assert.doesNotMatch(off.warnings, /share menu|link-preview/);
});

test("audit: share links are not counted as the article's external sources", () => {
  const noSources = `<!doctype html><html><head><title>${PAGE_TITLE}</title>
<meta name="description" content="${DESC}"><link rel="canonical" href="${URL_}">${previewHead()}
</head><body><main><article><h1>The article heading</h1><div data-article-body><p>Text.</p></div>${menu()}</article></main></body></html>`;
  const result = auditOnce(noSources);
  assert.match(result.warnings, /0 external link\(s\)/);
});
