/* GA4 bootstrap for docs.atomic.dev, inlined into <head> by docusaurus.config.ts.
 * The gtag.js and AttriFast tags themselves stay in the config's `scripts`.
 *
 * - Off docs.atomic.dev (local servers, previews) GA4 is disabled, so test
 *   traffic never reaches the production property. Events still land in
 *   window.dataLayer and the console for checking.
 * - Website handoff: when a visitor who accepted analytics on atomic.dev follows
 *   a Docs or Get started CTA, atomic.dev leaves a two-minute
 *   `atomic_docs_handoff` cookie. It is read once and deleted here, and its CTA
 *   and the visitor's original campaign are added to the landing page_view as
 *   cta_type, placement, entry_source, entry_medium, entry_campaign, entry_page.
 *   Without the cookie the page_view is sent exactly as before.
 * - Links from the docs to the Founding Teams page send `cta_click`
 *   (cta_type: founding_team, placement). */
(function () {
  var MEASUREMENT_ID = "G-NWP8LGDP27";
  var PRODUCTION_HOST = "docs.atomic.dev";
  var HANDOFF_COOKIE = "atomic_docs_handoff";
  var HANDOFF_MAX_AGE_MS = 120000;
  var PLACEMENT = /^[a-z0-9_]{1,40}$/;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments);
  };
  var gtag = window.gtag;

  if (location.hostname !== PRODUCTION_HOST) {
    window["ga-disable-" + MEASUREMENT_ID] = true;
    gtag = function () {
      window.gtag.apply(window, arguments);
      if (arguments[0] === "event") console.info("[atomic-analytics] preview event", arguments[1], arguments[2] || {});
    };
    console.info("[atomic-analytics] Non-production host: GA4 disabled; events stay in window.dataLayer.");
  }

  function clean(value) {
    if (typeof value !== "string") return "";
    var text = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
    return /@|:\/\//.test(text) ? "" : text;
  }

  function readHandoff(now) {
    var match = document.cookie.match(/(?:^|;\s*)atomic_docs_handoff=([^;]*)/);
    if (!match) return null;
    // Read once: a reload or the next page must not count as another landing.
    var expired = HANDOFF_COOKIE + "=; Path=/; Max-Age=0; SameSite=Lax";
    document.cookie = expired;
    if (/(^|\.)atomic\.dev$/.test(location.hostname)) document.cookie = expired + "; Domain=atomic.dev";

    var data;
    try {
      data = JSON.parse(decodeURIComponent(match[1]));
    } catch (error) {
      return null;
    }
    if (!data || data.v !== 1 || !(now >= data.at && now - data.at <= HANDOFF_MAX_AGE_MS)) return null;
    if (data.t !== "docs" && data.t !== "get_started") return null;
    if (!PLACEMENT.test(data.p)) return null;

    var params = { cta_type: data.t, placement: data.p };
    var fields = { entry_source: data.s, entry_medium: data.m, entry_campaign: data.c, entry_page: data.lp };
    for (var key in fields) {
      var value = clean(fields[key]);
      if (value) params[key] = value;
    }
    return params;
  }

  var landing = readHandoff(Date.now());
  gtag("js", new Date());
  if (landing) {
    gtag("config", MEASUREMENT_ID, { send_page_view: false });
    gtag("event", "page_view", landing);
  } else {
    gtag("config", MEASUREMENT_ID);
  }

  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
    if (!link) return;
    var url;
    try {
      url = new URL(link.getAttribute("href"), location.href);
    } catch (error) {
      return;
    }
    if (url.hostname !== "atomic.dev" && url.hostname !== "www.atomic.dev") return;
    if (!/^\/founding\/?$/.test(url.pathname)) return;
    var placement = link.closest(".navbar") ? "docs_nav" : link.closest("footer") ? "docs_footer" : "docs_content";
    gtag("event", "cta_click", { cta_type: "founding_team", placement: placement });
  });
})();
