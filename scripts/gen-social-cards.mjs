import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { parseFragment, serialize } from "parse5";
import satori from "satori";

const outDir = "build";
const assetDir = "assets/social";
const width = 1200;
const height = 630;
const pink = "#ff4ea8";
const muted = "#bcb5ce";
const sans = "Inter";
const mono = "IBM Plex Mono";

// Illustrations are 208×208 line icons; the title and summary are unique to
// the page, while the illustration identifies its section at a glance.
const sections = {
  "getting-started": ["Getting started", "M32 162H67V126H102V90H137V54H182 M163 35L182 54L163 73"],
  commands: ["Command reference", "M42 49H166V159H42Z M42 74H166 M65 95L84 112L65 129 M96 129H132"],
  concepts: ["Concepts", "M55 47L153 104L55 160 M55 47V160 M55 47H55.1 M153 104H153.1 M55 160H55.1"],
  agents: ["AI agents", "M76 74H132V130H76Z M91 58V43 M117 58V43 M91 145V160 M117 145V160 M60 89H44 M60 115H44 M148 89H164 M148 115H164 M94 94H114V110H94Z"],
  guides: ["Guides", "M60 33H117L148 64V175H60Z M117 33V64H148 M78 91H130 M78 113H130 M78 135H116"],
  scenarios: ["Scenarios", "M60 33H117L148 64V175H60Z M117 33V64H148 M78 91H130 M78 113H130 M78 135H116"],
  proposals: ["Proposals", "M104 39L164 104L104 169L44 104Z M104 75V108 M104 130H104.1"],
  teams: ["Teams", "M81 72A23 23 0 1 0 81 118A23 23 0 1 0 81 72 M43 157C47 124 115 124 119 157 M134 74A20 20 0 0 1 134 114 M133 132C150 134 161 143 165 157"],
  search: ["Search", "M90 48A43 43 0 1 0 90 134A43 43 0 1 0 90 48 M121 122L160 161"],
};
const defaultSection = ["Documentation", "M104 38L164 73V139L104 174L44 139V73Z M44 73L104 108L164 73 M104 108V174 M74 56L134 91"];

const h = (type, props, ...children) => ({ type, props: { ...props, children } });
const box = (style, ...children) => h("div", { style: { display: "flex", ...style } }, ...children);
const compact = (text) => text.replace(/\s+/gu, " ").trim();
function truncate(text, limit) {
  const chars = Array.from(text);
  if (chars.length <= limit) return text;
  const prefix = chars.slice(0, limit - 1).join("");
  const boundary = prefix.lastIndexOf(" ");
  return `${boundary > prefix.length * 0.8 ? prefix.slice(0, boundary) : prefix}…`;
}

function card({ title, description, route, section, icon, logo }) {
  const headline = truncate(title, 110);
  const fontSize = headline.length > 75 ? 47 : headline.length > 48 ? 56 : 69;
  return box(
    {
      width, height, flexDirection: "column", justifyContent: "space-between",
      padding: "58px 68px", color: "#f4eefe", backgroundColor: "#07041a",
      backgroundImage: "radial-gradient(circle at 100% 0%, #291344, #07041a 60%)",
      fontFamily: sans,
    },
    box({ alignItems: "center", justifyContent: "space-between", fontFamily: mono, letterSpacing: 2 },
      box({ alignItems: "center", gap: 16, fontSize: 25 },
        h("img", { src: logo, width: 45, height: 45 }),
        "ATOMIC DOCS",
      ),
      box({ fontSize: 18, color: muted }, "DOCS.ATOMIC.DEV"),
    ),
    box({ alignItems: "center", justifyContent: "space-between", gap: 44 },
      box({ flexDirection: "column", flex: 1, minWidth: 0 },
        box({ color: pink, fontFamily: mono, fontSize: 23 }, `// ${section.toUpperCase()}`),
        box({ fontSize, lineHeight: 1.08, marginTop: 18, overflow: "hidden", lineClamp: 3 }, headline),
        box({ fontFamily: mono, fontSize: 24, lineHeight: 1.35, marginTop: 22, color: muted, overflow: "hidden", lineClamp: 3 }, truncate(description, 144)),
      ),
      box({ width: 250, height: 250, alignItems: "center", justifyContent: "center", border: "1px solid #543459", backgroundColor: "#130a36", borderRadius: 12 },
        h("svg", { width: 194, height: 194, viewBox: "0 0 208 208" },
          h("path", { d: icon, fill: "none", stroke: pink, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" }),
        ),
      ),
    ),
    box({ flexDirection: "column", gap: 16 },
      box({ width: "100%", height: 4, backgroundImage: "linear-gradient(90deg, #ff0a8c, #8c2eff)" }),
      box({ fontFamily: mono, fontSize: 19, color: muted }, truncate(route, 84)),
    ),
  );
}

// Satori accepts WOFF, not WOFF2. Load the matching Fontsource files locally.
const [headingFont, monoFont, logo] = await Promise.all([
  readFile(new URL(import.meta.resolve("@fontsource/inter/files/inter-latin-400-normal.woff"))),
  readFile(new URL(import.meta.resolve("@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff"))),
  readFile("static/img/atomic-logo.png").then((png) => `data:image/png;base64,${png.toString("base64")}`),
]);
const fonts = [
  { name: sans, data: headingFont },
  { name: mono, data: monoFont },
];

function meta(head, attribute, value) {
  return head.childNodes.find((node) => node.tagName === "meta" && node.attrs.some(
    (attr) => attr.name === attribute && attr.value === value,
  ));
}

function content(head, attribute, value) {
  return meta(head, attribute, value)?.attrs.find((attr) => attr.name === "content")?.value;
}

function setMeta(head, attribute, value, text) {
  const node = meta(head, attribute, value);
  if (!node) {
    const [entry] = parseFragment("<meta>").childNodes;
    entry.attrs.push({ name: attribute, value }, { name: "content", value: text });
    head.childNodes.push(entry);
    return;
  }
  const attr = node.attrs.find((attr) => attr.name === "content");
  if (attr) attr.value = text;
  else node.attrs.push({ name: "content", value: text });
}

await mkdir(path.join(outDir, assetDir), { recursive: true });
const previewUrl = ["deploy-preview", "branch-deploy"].includes(process.env.CONTEXT)
  ? process.env.DEPLOY_URL
  : undefined;
let count = 0;

for (const file of (await readdir(outDir, { recursive: true })).sort()) {
  if (!file.endsWith(".html") || file === "404.html") continue;
  const filename = path.join(outDir, file);
  const html = await readFile(filename, "utf8");
  const opening = html.indexOf("<head>");
  const end = html.indexOf("</head>");
  if (opening < 0 || end < 0) continue;
  const start = opening + "<head>".length;
  const head = parseFragment(html.slice(start, end));
  const url = content(head, "property", "og:url");
  const ogTitle = content(head, "property", "og:title");
  if (!url || !ogTitle) continue;

  const canonical = new URL(url);
  const route = decodeURIComponent(canonical.pathname);
  const sectionKey = route.split("/")[1];
  const [section, icon] = Object.hasOwn(sections, sectionKey) ? sections[sectionKey] : defaultSection;
  const docTitle = compact(ogTitle.replace(/\s*\| Atomic$/, ""));
  // Bare CLI titles such as "add" need the executable name out of context.
  const title = route === `/commands/${docTitle}` && /^[a-z][a-z-]*$/.test(docTitle)
    ? `atomic ${docTitle}`
    : docTitle;
  const shareTitle = title === docTitle ? ogTitle : `${title} | Atomic`;
  const description = compact(content(head, "property", "og:description") ?? "") ||
    (sectionKey === "search" ? "Find guides, concepts, and command reference in the Atomic documentation." : `Read about ${title} in the Atomic documentation.`);
  const alt = `${title} — ${section} · Atomic Docs`;

  setMeta(head, "property", "og:title", shareTitle);
  setMeta(head, "property", "og:description", description);
  setMeta(head, "name", "twitter:title", shareTitle);
  setMeta(head, "name", "twitter:description", description);

  // Respect an explicitly authored document image instead of the site logo.
  const existingImage = content(head, "property", "og:image");
  if (!existingImage || existingImage === new URL("/img/atomic-logo.png", canonical).href ||
      new URL(existingImage).pathname.startsWith(`/${assetDir}/`)) {
    const svg = await satori(card({ title, description, route, section, icon, logo }), { width, height, fonts });
    const png = new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng();
    const slug = route.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "home";
    const hash = createHash("sha256").update(route).update(png).digest("hex").slice(0, 12);
    const imagePath = `${assetDir}/${slug.slice(0, 64)}-${hash}.png`;
    const imageUrl = new URL(`/${imagePath}`, previewUrl || canonical.origin).href;
    await writeFile(path.join(outDir, imagePath), png);
    setMeta(head, "property", "og:image", imageUrl);
    setMeta(head, "property", "og:image:width", String(width));
    setMeta(head, "property", "og:image:height", String(height));
    setMeta(head, "property", "og:image:alt", alt);
    setMeta(head, "name", "twitter:image", imageUrl);
    setMeta(head, "name", "twitter:image:alt", alt);
    count++;
  }
  await writeFile(filename, html.slice(0, start) + serialize(head) + html.slice(end));
}

if (!count) throw new Error("No social cards generated; expected built Docusaurus pages in build/");
console.log(`[social-cards] generated ${count} PNG cards in ${outDir}/${assetDir}`);
