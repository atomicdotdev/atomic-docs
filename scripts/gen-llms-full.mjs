/**
 * Generate build/llms-full.txt — an expanded, single-fetch corpus for agents.
 *
 * Prepends the structured /llms.txt overview, then inlines the full Markdown
 * of every doc page. Runs as a `postbuild` step (after `docusaurus build`),
 * writing into the already-generated build/ output.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DOCS = "docs";
const SITE = "https://docs.atomic.dev";
const OUT = "build/llms-full.txt";

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (/\.mdx?$/.test(entry.name)) out.push(full);
  }
  return out;
}

const stripFrontMatter = (md) => md.replace(/^---\n[\s\S]*?\n---\n/, "");

function titleOf(md, fallback) {
  const m = md.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : fallback;
}

function urlOf(file, source) {
  const frontMatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  const slug = frontMatter?.[1].match(/^slug:\s*(\/\S*)$/m)?.[1];
  if (slug) return SITE + slug;
  const rel = path
    .relative(DOCS, file)
    .split(path.sep)
    .join("/")
    .replace(/\.mdx?$/, "");
  return `${SITE}/${rel}`;
}

const intro = (await readFile("static/llms.txt", "utf8")).trimEnd();
const files = (await walk(DOCS)).sort();
const cli = JSON.parse(await readFile("src/data/cli.json", "utf8"));

// Give text-only clients the same command paths as the interactive reference.
function commandHelp(_, name) {
  if (name === "overview") return "Atomic CLI " + cli.version + " (" + cli.channel + ")" + "\n\n" + cli.commands[""].help;
  if (!cli.commands[name]) return ""; // Category pages link to their commands.
  return Object.entries(cli.commands)
    .filter(([path]) => path === name || path.startsWith(name + " "))
    .filter(([path]) => !["agent lifecycle", "git shim"].some(
      group => name !== group && (path === group || path.startsWith(group + " "))))
    .map(([path, entry]) => "### atomic " + path + " — CLI help\n\n```text\n" + entry.help + "\n```")
    .join("\n\n");
}

let out = `${intro}\n\n---\n\n# Full documentation content\n`;
for (const file of files) {
  const source = await readFile(file, "utf8");
  const body = stripFrontMatter(source)
    .replace(/^import \{CommandReference\} .*$/gm, "")
    .replace(/<CommandReference name="([^"]+)" \/>/g, commandHelp)
    .trim();
  out += `\n\n## ${titleOf(body, path.basename(file))}\nSource: ${urlOf(file, source)}\n\n${body}\n`;
}

await writeFile(OUT, out, "utf8");
console.log(`[llms-full] wrote ${OUT} from ${files.length} docs`);
