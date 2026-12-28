// Match atomic.dev's social cards. Render from the same metadata link crawlers
// read so edits to a doc also update its card without a second manifest.
import {mkdir, readdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {load} from 'cheerio';
import satori from 'satori';
import {Resvg} from '@resvg/resvg-js';

const out = 'build';
const prefix = '/assets/og/';
const width = 1200;
const height = 630;
const asset = file => readFile(new URL('./og-assets/' + file, import.meta.url));
const mark = 'data:image/png;base64,' + (await asset('atomic-mark.png')).toString('base64');
const fonts = [
  {name: 'GT Extended', weight: 300, data: await asset('fonts/GT-America-Extended-Light.ttf')},
  {name: 'GT Mono', weight: 400, data: await asset('fonts/GT-America-Mono-Regular.ttf')},
];

const sections = {
  concepts: 'Concepts', commands: 'Command reference', teams: 'Teams & Storage',
  agents: 'Scenarios', guides: 'Scenarios', scenarios: 'Scenarios',
  'getting-started': 'Getting Started',
};
function section(route) {
  if (route === '/') return 'Concepts';
  if (['/getting-started/comparison-with-git', '/getting-started/migrating-from-git',
    '/getting-started/using-git-shim'].includes(route)) return 'Coming from Git';
  return sections[route.split('/')[1]] ?? 'Documentation';
}

const box = (style, ...children) => ({
  type: 'div', props: {style: {display: 'flex', ...style}, children},
});
const row = {alignItems: 'center', justifyContent: 'space-between'};
const mono = {fontFamily: 'GT Mono', fontWeight: 400};
const pink = '#ff0a8c';
const dim = '#a8a2bd';

function card(label, title, description) {
  const size = title.length > 64 ? 42 : title.length > 44 ? 50 : title.length > 28 ? 58 : 68;
  const summary = description.length <= 176 ? description
    : description.slice(0, 176).replace(/\s+\S*$/, '') + '…';
  return box({
    width, height, flexDirection: 'column', justifyContent: 'space-between',
    padding: '68px 72px', backgroundColor: '#07041a', color: '#fff', ...mono,
  },
    box(row,
      box({alignItems: 'center', fontSize: 27, letterSpacing: 6},
        {type: 'img', props: {src: mark, width: 46, height: 46, style: {marginRight: 18}}},
        'ATOMIC'),
      box({fontSize: 18, letterSpacing: 3, color: dim}, 'DOCS.ATOMIC.DEV')),
    box({flexDirection: 'column'},
      box({fontSize: 22, letterSpacing: 2, color: pink, marginBottom: 22}, '// ' + label.toUpperCase()),
      box({fontFamily: 'GT Extended', fontWeight: 300, fontSize: size, lineHeight: 1.08, maxWidth: 1040}, title),
      box({fontSize: 22, lineHeight: 1.45, color: dim, marginTop: 26, maxWidth: 980}, summary)),
    box({flexDirection: 'column'},
      box({height: 4, width: '100%', backgroundImage: 'linear-gradient(90deg, #ff0a8c, #ff5e3a)', marginBottom: 22}),
      box(row,
        box({fontSize: 20, letterSpacing: 1, color: '#d8d4e4'}, 'docs.atomic.dev'),
        box({fontSize: 18, letterSpacing: 1, color: dim}, '// trust what you can prove'))));
}

async function render(file, label, title, description) {
  const svg = await satori(card(label, title, description), {width, height, fonts});
  const png = new Resvg(svg, {font: {loadSystemFonts: false}}).render().asPng();
  await mkdir(path.dirname(file), {recursive: true});
  await writeFile(file, png);
}

const pages = (await readdir(out, {recursive: true})).filter(file => file.endsWith('.html'));
const generated = new Set();
for (const file of pages) {
  const $ = load(await readFile(path.join(out, file), 'utf8'));
  if (!$('.theme-doc-markdown').length) continue;
  const meta = key => $('meta[property="' + key + '"]').attr('content');
  const image = new URL(meta('og:image'));
  const page = new URL(meta('og:url'));
  if (image.origin !== page.origin || !image.pathname.startsWith(prefix)) continue; // Custom image.
  if (generated.has(image.pathname) || $('meta[name="twitter:image"]').attr('content') !== image.href) {
    throw new Error('Inconsistent or duplicate social card for ' + file);
  }
  const title = $('meta[name="twitter:title"]').attr('content');
  const description = meta('og:description');
  if (!title || !description) throw new Error('Missing social card copy for ' + file);
  await render(path.join(out, image.pathname), section(page.pathname), title, description);
  generated.add(image.pathname);
}
if (!generated.size) throw new Error('No documentation cards generated');
await render(path.join(out, prefix, 'docs.png'), 'Documentation', 'Atomic Docs',
  'Get started with Atomic, follow an agent’s work from intent to review, and explore the command reference.');
console.log('[og-images] Generated ' + generated.size + ' documentation cards and a site fallback.');
