import React, {useState} from 'react';
import styles from './styles.module.css';

const edits = [
  {label: '1 · Delete', type: 'Edit', note: 'Retire the connection to legacy = true. The currency heading moves up one line without being edited.'},
  {label: '2 · Insert', type: 'Edit', note: 'Connect the comment after [currency] and before the currency code. Both surrounding lines already exist.'},
  {label: '3 · Replace', type: 'Replacement', note: 'Retire the old timeout and connect the new value in its place. These two colored lines describe one replacement.'},
];

const lines: [number | null, number | null, string, number?][] = [
  [1, 1, 'title = "Cart"'],
  [2, null, 'legacy = true', 0],
  [3, 2, ''],
  [4, 3, '[currency]'],
  [null, 4, '# Store currency', 1],
  [5, 5, 'code = "USD"'],
  [6, 6, ''],
  [7, 7, '[checkout]'],
  [8, null, 'timeout = 30', 2],
  [null, 8, 'timeout = 60', 2],
];

export function HunkInspector() {
  const [index, select] = useState(0);
  return (
    <div className={styles.lab}>
      <strong>One change · shop.toml · Three hunks</strong>
      <div className={styles.controls}>
        {edits.map(({label}, i) =>
          <button key={label} type="button" aria-pressed={index === i} onClick={() => select(i)}>{label}</button>
        )}
      </div>
      <div className={styles.diff} role="table" aria-label="Line numbers before and after this change">
        <div role="row"><span role="columnheader">Old</span><span role="columnheader">New</span><span role="columnheader">Diff</span></div>
        {lines.map(([oldLine, newLine, code, edit], i) =>
          <div role="row" key={i} data-active={edit === index} data-op={!oldLine ? 'add' : !newLine ? 'remove' : 'keep'}>
            <span role="cell">{oldLine}</span><span role="cell">{newLine}</span>
            <span role="cell">{!oldLine ? '+ ' : !newLine ? '− ' : '  '}{code}</span>
          </div>
        )}
      </div>
      <div className={styles.result} aria-live="polite">
        <strong>{edits[index].type}</strong> · {edits[index].note}
      </div>
    </div>
  );
}

const alternatives = ['Show conflict', 'Keep 60', 'Keep 90'];
export function ResolveTimeout() {
  const [choice, select] = useState(0);
  const line = (seconds: number) => `checkout = { timeout = ${seconds}, retries = 2 }`;
  return (
    <div className={styles.lab}>
      <strong>Resolve shop.toml</strong>
      <div className={styles.controls}>
        {alternatives.map((label, i) =>
          <button key={label} type="button" aria-pressed={choice === i} onClick={() => select(i)}>{label}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <pre>{choice ? line(choice === 1 ? 60 : 90) :
          ['>>>>>>> 1', line(60), '======= 1 [HV36GL4Z]', line(90), '<<<<<<< 1'].join('\n')}</pre>
        {choice ? 'The markers are gone. Check the chosen timeout against the requirement, test it, then record the resolution.' :
          'The two sides disagree about the timeout. Both keep two retries.'}
      </div>
    </div>
  );
}
