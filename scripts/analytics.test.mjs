import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";

const source = await readFile(new URL("../src/analytics/docs-analytics.js", import.meta.url), "utf8");
const MEASUREMENT_ID = "G-NWP8LGDP27";

/* Runs the inlined head script against a fake page with a cookie jar. */
function load({ hostname = "docs.atomic.dev", cookie = null, now = Date.now() } = {}) {
  const jar = new Map(cookie === null ? [] : [["atomic_docs_handoff", cookie]]);
  const writes = [];
  const listeners = {};
  const window = {};
  const document = {
    get cookie() { return [...jar].map(([name, value]) => `${name}=${value}`).join("; "); },
    set cookie(value) {
      writes.push(value);
      const [pair] = value.split(";");
      const [name, ...rest] = pair.split("=");
      if (/Max-Age=0/.test(value)) jar.delete(name);
      else jar.set(name, rest.join("="));
    },
    addEventListener: (name, callback) => { listeners[name] = callback; },
  };
  runInNewContext(source, {
    window, document, location: { hostname, href: `https://${hostname}/getting-started/installation` },
    URL, console: { info() {} }, Date: class extends Date { static now() { return now; } },
  });
  // JSON round trip: values created inside the VM have another realm's prototypes.
  const calls = () => JSON.parse(JSON.stringify(window.dataLayer.map(args => Array.from(args)).filter(([command]) => command !== "js")));
  const click = (href, area = "article") => listeners.click({
    target: {
      closest: selector => (selector === "a[href]"
        ? { getAttribute: () => href, closest: inner => (inner === ".navbar" && area === "navbar") || (inner === "footer" && area === "footer") }
        : null),
    },
  });
  return { window, writes, jar, calls, click };
}

const handoff = (overrides = {}, at = Date.now()) => encodeURIComponent(JSON.stringify({
  v: 1, t: "get_started", p: "nav", s: "synthetic", m: "qa", c: "v1_funnel_test", lp: "/", at, ...overrides,
}));

test("without a handoff the docs page view is configured exactly as before", () => {
  const page = load();
  assert.deepEqual(page.calls(), [["config", MEASUREMENT_ID]]);
  assert.equal(page.window[`ga-disable-${MEASUREMENT_ID}`], undefined);
  assert.equal(page.writes.length, 0);
});

test("local servers and previews disable the production GA4 property", () => {
  for (const hostname of ["localhost", "deploy-preview-12--atomic-docs.netlify.app", "atomicdotdev.github.io"]) {
    assert.equal(load({ hostname }).window[`ga-disable-${MEASUREMENT_ID}`], true);
  }
});

test("a website CTA handoff adds the CTA and original campaign to the landing page view, once", () => {
  const now = Date.now();
  const page = load({ cookie: handoff({}, now - 5000), now });
  assert.deepEqual(page.calls(), [
    ["config", MEASUREMENT_ID, { send_page_view: false }],
    ["event", "page_view", {
      cta_type: "get_started", placement: "nav", entry_source: "synthetic", entry_medium: "qa",
      entry_campaign: "v1_funnel_test", entry_page: "/",
    }],
  ]);
  assert.deepEqual(page.writes, [
    "atomic_docs_handoff=; Path=/; Max-Age=0; SameSite=Lax",
    "atomic_docs_handoff=; Path=/; Max-Age=0; SameSite=Lax; Domain=atomic.dev",
  ]);
  assert.equal(page.jar.size, 0, "a reload sees no handoff and sends a plain page view");
});

test("stale, malformed, or unexpected handoffs are discarded without adding parameters", () => {
  const now = Date.now();
  for (const cookie of [
    handoff({}, now - 121000),
    handoff({}, now + 5000),
    handoff({ v: 2 }, now),
    handoff({ t: "founding_team" }, now),
    handoff({ p: "Nav Bar" }, now),
    "%7Bnot-json",
  ]) {
    const page = load({ cookie, now });
    assert.deepEqual(page.calls(), [["config", MEASUREMENT_ID]]);
    assert.equal(page.jar.size, 0);
  }
  const page = load({ cookie: handoff({ s: "someone@example.com", c: "https://example.com/x", lp: undefined }, now), now });
  assert.deepEqual(page.calls()[1], ["event", "page_view", { cta_type: "get_started", placement: "nav", entry_medium: "qa" }]);
});

test("Founding Teams links in the docs send a CTA click, other links do not", () => {
  const page = load();
  page.click("https://atomic.dev/founding/");
  page.click("https://atomic.dev/founding", "navbar");
  page.click("https://www.atomic.dev/founding/", "footer");
  page.click("https://atomic.dev/");
  page.click("https://atomic.storage/");
  page.click("/getting-started/installation");
  page.click("https://atomic.dev.example.com/founding/");
  assert.deepEqual(page.calls().slice(1), [
    ["event", "cta_click", { cta_type: "founding_team", placement: "docs_content" }],
    ["event", "cta_click", { cta_type: "founding_team", placement: "docs_nav" }],
    ["event", "cta_click", { cta_type: "founding_team", placement: "docs_footer" }],
  ]);
});

test("the built docs load GA4 and AttriFast once and link to Founding Teams without internal UTMs", async () => {
  const html = await readFile(new URL("../build/getting-started/installation.html", import.meta.url), "utf8");
  assert.equal(html.match(/googletagmanager\.com\/gtag\/js\?id=G-NWP8LGDP27/g)?.length, 1);
  assert.equal(html.match(/api\.attrifast\.com\/af\.js/g)?.length, 1);
  assert.equal(html.match(/atomic_docs_handoff=\(\[\^;\]\*\)/g)?.length, 1, "the bootstrap is inlined once");
  assert.equal(html.match(/ga-disable-/g)?.length, 1);
  const selfHosting = await readFile(new URL("../build/teams/self-hosting.html", import.meta.url), "utf8");
  assert.match(selfHosting, /href="https:\/\/atomic.dev\/founding\/"/);
  assert.doesNotMatch(selfHosting, /atomic\.dev\/founding\/\?utm_/);
});

test("built links to atomic.dev keep the referrer; links to other sites hide it", async () => {
  const anchors = (html, href) => (html.match(/<a [^>]*>/g) || []).filter(tag => href.test(tag));
  const selfHosting = await readFile(new URL("../build/teams/self-hosting.html", import.meta.url), "utf8");
  const founding = anchors(selfHosting, /href="https:\/\/atomic\.dev\/founding\/"/);
  assert.equal(founding.length, 3, "markdown links");
  for (const tag of founding) assert.match(tag, /rel="noopener"/, tag);
  const outside = anchors(selfHosting, /href="https:\/\/atomic\.storage/);
  assert.ok(outside.length > 0);
  for (const tag of outside) assert.match(tag, /rel="noopener noreferrer"/, tag);

  const page = await readFile(new URL("../build/getting-started/installation.html", import.meta.url), "utf8");
  for (const href of ["https://atomic.dev", "https://atomic.dev/careers", "https://atomic.dev/about"]) {
    const tags = anchors(page, new RegExp(`href="${href.replace(/[./]/g, "\\$&")}"`));
    assert.ok(tags.length > 0, href);
    for (const tag of tags) assert.match(tag, /rel="noopener"/, tag);
  }
  for (const tag of anchors(page, /href="https:\/\/(github\.com|x\.com|www\.linkedin\.com)/)) {
    assert.match(tag, /rel="noopener noreferrer"/, tag);
  }
});
