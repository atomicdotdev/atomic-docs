import React, {useState} from 'react';
import styles from './styles.module.css';

function Graph({atomic}: {atomic: boolean}) {
  const nodes: [string, number, number, string][] = atomic
    ? [['S', 58, 92, 'Base'], ['A', 240, 40, 'Title'], ['B', 240, 133, 'Timeout']]
    : [['S', 58, 92, 'Base'], ['A', 160, 92, 'Title'], ['B', 262, 92, 'Timeout']];
  const marker = atomic ? 'dependency' : 'parent';
  return (
    <div>
      <strong>{atomic ? 'Atomic · Dependencies' : 'Git · Ancestry'}</strong>
      <svg viewBox="0 0 320 196" role="img" aria-label={atomic
        ? 'A and B each require S. B does not require A.'
        : 'Commit B has parent A, which has parent S.'}>
        <defs>
          <marker id={marker} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
            <path d="M0 0L6 3L0 6Z" fill="currentColor"/>
          </marker>
        </defs>
        {(atomic ? ['M218 40H161L81 84','M218 133H161L81 100'] : ['M240 92H184','M138 92H82']).map(d =>
          <path key={d} d={d} stroke="currentColor" strokeWidth="2" fill="none" markerEnd={`url(#${marker})`}/>
        )}
        {nodes.map(([key,x,y,label]) =>
          <g key={key} transform={`translate(${x} ${y})`} textAnchor="middle">
            <circle r="21" fill={key==='B' ? '#ff559f' : key==='A' ? '#f4f4f6' : '#393846'}/>
            <text y="6" fontWeight="bold" fontSize="18" fill={key==='S'?'white':'#100916'}>{key}</text>
            <text y="42" fontSize="15" fill="currentColor">{label}</text>
          </g>
        )}
      </svg>
      <span>{atomic ? 'B needs the base alone.' : 'B was committed on top of A.'}</span>
    </div>
  );
}

export function Comparison() {
  return <div className={styles.graphs}><Graph atomic={false}/><Graph atomic/></div>;
}

const steps = [
  ['S', 'Basket', 30],
  ['S + A', 'Cart', 30],
  ['S + B', 'Basket', 60],
  ['S + A + B', 'Cart', 60],
  ['S + B + A', 'Cart', 60],
] as const;

export function Commute() {
  const [index, select] = useState(2);
  const [path, title, timeout] = steps[index];
  return (
    <div className={styles.lab}>
      <strong>Choose a patch sequence</strong>
      <div className={styles.controls}>
        {steps.map(([name], i) =>
          <button key={name} type="button" aria-pressed={i===index} onClick={()=>select(i)}>{name}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.file}>shop.toml <span>{path}</span></div>
        <pre><span className={title==='Cart'?styles.changed:undefined}>title = "{title}"</span>{'\n\n[currency]\ncode = "USD"\n\n[checkout]\n'}<span className={timeout===60?styles.changed:undefined}>timeout = {timeout}</span></pre>
        {['The base contains the original title and timeout.', 'Only the title changed.',
          'The timeout changed. Customers still see Basket.',
          'Title first, then timeout. Both edits are visible.',
          'Timeout first, then title. The file is identical to S + A + B.'][index]}
      </div>
    </div>
  );
}

const selections = [
  {label: 'A · Title', required: ['S', 'A']},
  {label: 'B · 60 seconds', required: ['S', 'B']},
  {label: 'C · 90 seconds', required: ['S', 'B', 'C']},
  {label: 'Entire view', required: ['S', 'A', 'B', 'C']},
];
const changes = ['S', 'A', 'B', 'C'];

function Visibility({name, visible}: {name: string; visible: string[]}) {
  return <div className={styles.lane}>
    <strong>{name}</strong>
    {changes.map(id => <span key={id} className={visible.includes(id) ? styles.visible : undefined}
      aria-label={visible.includes(id) ? id : 'absent'}>{visible.includes(id) ? id : '–'}</span>)}
  </div>;
}

export function InsertDemo() {
  const [choice, choose] = useState(2);
  const [release, setRelease] = useState(['S']);
  const {required} = selections[choice];
  const selected = choice === 3 ? 'checkout' : changes[choice + 1];
  const missing = required.filter(id => !release.includes(id));
  const timeout = release.includes('C') ? 90 : release.includes('B') ? 60 : 30;
  return <div className={styles.lab}>
    <strong>Insert one change or the entire checkout view</strong>
    <div className={styles.controls}>
      {selections.map(({label}, i) => <button type="button" key={label} aria-pressed={choice===i}
        onClick={()=>choose(i)}>{label}</button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <Visibility name="Draft · checkout" visible={changes}/>
      <Visibility name={`Closure of ${selected}`} visible={required}/>
      <Visibility name="Shared · release" visible={release}/>
      <div className={styles.result}>
        {missing.length ? `Ready to add ${missing.join(' + ')}. Already present: ${required.filter(id => release.includes(id)).join(', ')}.` :
          'Release contains this entire closure. Nothing left to insert.'}
      </div>
      <div className={styles.file}>release / shop.toml</div>
      <pre>{`title = "${release.includes('A')?'Cart':'Basket'}"\ntimeout = ${timeout}`}</pre>
    </div>
    <div className={styles.controls}>
      <button type="button" disabled={!missing.length} onClick={()=>setRelease([...release, ...missing])}>
        Simulate insert
      </button>
      <button type="button" onClick={()=>{choose(2); setRelease(['S']);}}>Reset example</button>
    </div>
    Selections build on the last insert. Only the two edited settings are shown.
  </div>;
}

export function SameLine() {
  const [competing, setCompeting] = useState(false);
  return <div className={styles.lab}>
    <strong>Two agents edit one line in shop.toml</strong>
    <div className={styles.controls}>
      <button type="button" aria-pressed={!competing} onClick={()=>setCompeting(false)}>Different settings</button>
      <button type="button" aria-pressed={competing} onClick={()=>setCompeting(true)}>Same setting</button>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <div className={styles.lines}>
        <span>Base</span><code>checkout = {'{ timeout = 30, retries = 2 }'}</code>
        <span>Agent 1</span><code>checkout = {'{ timeout = '}<b>60</b>{', retries = 2 }'}</code>
        <span>Agent 2</span><code>checkout = {'{ timeout = '}{competing ? <b>90</b> : '30'}{', retries = '}{competing ? '2' : <b>5</b>}{' }'}</code>
        <span>Result</span>{competing ? <strong>Conflict · Choose 60 or 90 seconds.</strong> :
          <code>checkout = {'{ timeout = '}<b>60</b>{', retries = '}<b>5</b>{' }'}</code>}
      </div>
    </div>
  </div>;
}
