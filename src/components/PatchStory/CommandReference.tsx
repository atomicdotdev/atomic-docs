import React, {useState} from 'react';
import snapshot from '../../data/cli.json';
import styles from './styles.module.css';
import css from './command.module.css';
import {copyCode} from '../../theme/CodeBlock/Buttons/CopyButton/copy';

const commands: Record<string, typeof snapshot.commands['']> = snapshot.commands;
const names = Object.keys(commands).filter(Boolean);
function docFor(command: string) {
  return ['git shim', 'agent lifecycle'].find(root =>
    command === root || command.startsWith(root + ' '))?.replace(' ', '-') ?? command.split(' ')[0];
}

const categories: Record<string, string[]> = {
  'repository-management': ['init', 'repo', 'clone', 'restore', 'split', 'git', 'update'],
  'working-with-changes': ['status', 'add', 'stage', 'unstage', 'remove', 'move', 'conflicts', 'diff',
    'blame', 'compact', 'record', 'revise', 'unrecord', 'log', 'change', 'insert'],
  'remote-operations': ['remote', 'server', 'clone', 'push', 'pull', 'org', 'workspace', 'project', 'hook', 'team'],
};

function helpSection(help: string, heading: string) {
  return help.split('\n' + heading + ':\n')[1]?.split(/\n\n(?=\S)/)[0].trimEnd() ?? '';
}

function Options({help}: {help: string}) {
  // Clap wraps a description onto the next line when the flag is long.
  const entries = helpSection(help, 'Options').split(/\n(?= {2,6}-\w, | {6}--)/);
  return (
    <dl className={css.options}>
      {entries.map(entry => {
        const [flag, ...lines] = entry.trim().split(/\s{2,}/);
        return (
          <div key={flag}>
            <dt>{flag}</dt>
            <dd>{lines.join(' ') || 'See command usage.'}</dd>
          </div>
        );
      })}
    </dl>
  );
}

export function CommandReference({name}: {name: string}) {
  const index = name === 'overview' || name in categories;
  const choices = names.filter(k => index
    ? name === 'overview' || categories[name].includes(k.split(' ')[0])
    : k === name || k.startsWith(name + ' '));
  const [query, search] = useState('');
  const [current, select] = useState(index ? (categories[name]?.[0] ?? 'status') : name);
  const [options, showOptions] = useState(false);
  const [copied, setCopied] = useState('');
  const term = query.trim().toLowerCase().replace(/^atomic /, '');
  const matches = choices.filter(k => term.startsWith('-')
    ? helpSection(commands[k].help, 'Options').includes(term)
    : k.includes(term) || commands[k].summary.toLowerCase().includes(term));
  const selected = matches.includes(current) ? current : matches[0];
  const command = commands[selected];
  const args = command && helpSection(command.help, 'Arguments');
  const help = 'atomic ' + selected + ' --help';
  return (
    <div className={styles.lab}>
      <div className={css.heading}>
        <strong>{index ? 'Find a command' : 'Explore atomic ' + name}</strong>
        <span>{docFor(selected ?? name) === 'git-shim'
          ? 'Requires CLI 0.25.0+'
          : `CLI ${snapshot.version} · ${snapshot.channel}`}</span>
      </div>
      {choices.length > 1 && <div className={css.picker}>
        {choices.length > 8 && <input type="search" aria-label="Filter commands by name, purpose, or flag"
          placeholder="Filter by command or flag" value={query} onChange={event => {
            const value = event.target.value;
            search(value);
            select(value.trim().replace(/^atomic /, ''));
            showOptions(value.trim().startsWith('-'));
          }}/>}
        <select aria-label="Command" value={selected ?? ''} disabled={!command}
          onChange={event => select(event.target.value)}>
          {!command && <option value="">No results</option>}
          {matches.map(k => <option value={k} key={k}>atomic {k}</option>)}
        </select>
      </div>}
      {!command ? <p role="status">No matching command. Try a shorter name or clear the filter.</p> :
        <>
          <div className={styles.controls}>
            <button type="button" aria-pressed={!options} onClick={() => showOptions(false)}>Usage</button>
            <button type="button" aria-pressed={options} onClick={() => showOptions(true)}>Options</button>
          </div>
          <div aria-live="polite" className={css.content}>
            {options ? <Options help={command.help} /> :
              <>
                <pre>{command.usage}{args && '\n\n' + args}</pre>
                {selected !== name && <p>{command.summary || 'Inspect the local project identity.'}</p>}
                {command.children.length > 0 &&
                  <div className={css.verbs}>{command.children.map(verb =>
                    <button type="button" key={verb} onClick={() => {
                      search('');
                      select(selected + ' ' + verb);
                    }}>{verb}</button>
                  )}</div>}
              </>}
          </div>
          {selected === 'insert' && <p>For a single hash, treat insertion as a write even with <code>--dry-run</code>. Use <code>atomic insert preview</code> for a view.</p>}
          {selected === 'team member add' && <p>Check the server’s accepted roles. The CLI default <code>contributor</code> can be rejected by Storage.</p>}
          <div className={css.footer}>
            <code>{help}</code>
            <button type="button" onClick={async event => {
              if (await copyCode(help, event.currentTarget)) {
                setCopied(help);
                setTimeout(() => setCopied(''), 1800);
              }
            }}>{copied === help ? 'Copied' : 'Copy help command'}</button>
          </div>
          {(index || docFor(selected) !== name.replace(' ', '-')) &&
            <a href={'/commands/' + docFor(selected)}>Open the {docFor(selected).replace('-', ' ')} walkthrough →</a>}
        </>}
    </div>
  );
}
