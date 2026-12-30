import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { parse } from "parse5";

const socialDir = "/assets/social/";

async function readHead(file) {
  const html = await readFile(path.join("build", file), "utf8");
  const document = parse(html.slice(0, html.indexOf("</head>") + "</head>".length));
  const head = document.childNodes.find((node) => node.tagName === "html")
    .childNodes.find((node) => node.tagName === "head");
  return head.childNodes;
}

function readMeta(head, key) {
  const matches = head.filter((node) => node.tagName === "meta" && node.attrs.some(
    ({ name, value }) => ["name", "property"].includes(name) && value === key,
  ));
  assert.equal(matches.length, 1, `Expected exactly one ${key} tag`);
  return matches[0].attrs.find(({ name }) => name === "content")?.value;
}

test("published docs pages have crawlable page-specific share metadata and PNG cards", async () => {
  const files = (await readdir("build", { recursive: true })).filter(
    (file) => file.endsWith(".html") && file !== "404.html",
  );
  const cards = new Set();
  for (const file of files) {
    const head = await readHead(file);
    const isNoindex = head.some((node) => node.tagName === "meta" &&
      node.attrs.some(({ name, value }) => name === "name" && value === "robots") &&
      node.attrs.some(({ name, value }) => name === "content" && /\bnoindex\b/i.test(value)));
    if (isNoindex) continue;
    const image = new URL(readMeta(head, "og:image"));
    const title = readMeta(head, "og:title");
    const description = readMeta(head, "og:description");
    assert(title && description, file);
    assert.equal(readMeta(head, "twitter:card"), "summary_large_image", file);
    assert.equal(readMeta(head, "twitter:title"), title, file);
    assert.equal(readMeta(head, "twitter:description"), description, file);
    assert.equal(readMeta(head, "twitter:image"), image.href, file);
    assert.notEqual(image.pathname, "/img/atomic-logo.png", file);
    if (!image.pathname.startsWith(socialDir)) continue; // Authored images are allowed.
    assert(!cards.has(image.pathname), `${file} shares another page's card`);
    cards.add(image.pathname);
    assert.equal(readMeta(head, "og:image:width"), "1200", file);
    assert.equal(readMeta(head, "og:image:height"), "630", file);
    assert.equal(readMeta(head, "twitter:image:alt"), readMeta(head, "og:image:alt"), file);
    const png = await readFile(path.join("build", image.pathname.slice(1)));
    assert.equal(png.subarray(1, 4).toString(), "PNG", file);
    assert.equal(png.readUInt32BE(16), 1200, file);
    assert.equal(png.readUInt32BE(20), 630, file);
  }
  assert(cards.size > 0, "Expected at least one generated documentation card");
});

test("cards use the page's own description and keep the canonical URL", async () => {
  const quickStart = await readHead("getting-started/quick-start.html");
  const add = await readHead("commands/add.html");
  assert.match(readMeta(quickStart, "og:description"), /Install the Atomic CLI/);
  assert.equal(readMeta(add, "og:title"), "atomic add | Atomic");
  assert.match(readMeta(add, "og:description"), /Add files to be tracked/);
  assert.equal(readMeta(quickStart, "og:image:alt"), "Quick Start — Getting started · Atomic Docs");
  assert.equal(readMeta(quickStart, "og:url"), "https://docs.atomic.dev/getting-started/quick-start");
});
