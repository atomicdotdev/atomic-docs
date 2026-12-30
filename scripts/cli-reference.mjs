// Refresh with "npm run cli:sync" after installing the CLI you want to document.
// CI and the static site use the checked-in snapshot, without invoking Atomic.
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync, existsSync} from 'node:fs';

const target = 'src/data/cli.json';
const run = args => execFileSync('atomic', args, {
  encoding: 'utf8', stdio: 'pipe', env: {...process.env, NO_COLOR: '1', RUST_LOG: 'off'},
}).trimEnd().replace(/[ \t]+$/gm, '');
const build = run(['--version']);
const version = build.split(' ')[1];
const channel = build.includes('(dev ') ? 'dev' : 'release';
const commands = {};
function visit(path) {
  const name = path.join(' ');
  const help = run([...path, '--help']);
  const usage = help.match(/^usage: (.+(?:\n +atomic .+)*)/im)?.[1];
  if (!usage) throw Error('Missing usage for atomic ' + name);
  const children = [];
  if (usage.includes('<COMMAND>') || usage.includes('[COMMAND]')) {
    // Clap allows custom headings such as "Agent identity".
    const list = help.split('\n\n').find(block => /^[^\n]+:\n  [a-z]/.test(block) && !block.startsWith('Examples:'));
    for (const [, verb, description] of (list || '').matchAll(/^  ([a-z][\w-]*)(?: +(.*))?$/gm)) {
      if (verb !== 'help' && !description?.includes('[REMOVED')) children.push(verb);
    }
    if (!children.length) throw Error('Missing subcommands for atomic ' + name);
  }
  const summary = help.split(/^(?:usage:)/im)[0].trim().split('\n\n')[0].replace(/\s+/g, ' ');
  commands[name] = {summary, usage, children, help};
  for (const child of children) visit([...path, child]);
}
visit([]);
const snapshot = JSON.stringify({version, channel, commands}, null, 2) + '\n';
if (process.argv.includes('--check')) {
  const previous = readFileSync(target, 'utf8');
  if (snapshot !== previous) {
    const old = JSON.parse(previous).commands;
    for (const key of new Set([...Object.keys(old), ...Object.keys(commands)])) {
      if (JSON.stringify(old[key]) !== JSON.stringify(commands[key])) console.error('Changed: atomic ' + key);
    }
    throw Error('CLI help changed. Review the differences and run npm run cli:sync.');
  }
} else {
  writeFileSync(target, snapshot);
}
const sidebar = readFileSync('sidebars.ts', 'utf8');
for (const name of commands[''].children) {
  const page = 'commands/' + name;
  if (!existsSync('docs/' + page + '.md') || !sidebar.includes('"' + page + '"')) {
    console.error('Missing page or sidebar entry: ' + name);
    process.exitCode = 1;
  }
}
console.log(`Atomic ${version}: ${commands[''].children.length} top-level, ${Object.keys(commands).length - 1} total command paths`);
