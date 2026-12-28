import React, {useState} from 'react';
import styles from './styles.module.css';

const versions = [
  {id: 'S', seconds: 30, hash: 'FSV77NUE665U', note: 'S introduces the original timeout.'},
  {id: 'B', seconds: 60, hash: 'QPMH4IBBZ4L4', note: 'B replaces the 30-second line. S still supplies the checkout heading.'},
  {id: 'C', seconds: 90, hash: 'XYNSZK5XN4XI', note: 'C replaces the 60-second line. B remains in the history of this setting.'},
];

export function ReplacementGraph() {
  const [step, setStep] = useState(2);
  const current = versions[step];
  return (
    <div className={styles.lab}>
      <strong>Which timeout does the file show?</strong>
      <div className={styles.controls}>
        {versions.map(({id}, i) =>
          <button type="button" key={id} aria-pressed={i === step} onClick={() => setStep(i)}>
            {id} · {versions[i].seconds}s
          </button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <svg className={styles.overlap} viewBox="0 0 360 202" role="img"
          aria-label={`The visible path leads from the checkout heading to ${current.id}, timeout ${current.seconds} seconds. ${current.note}`}>
          <rect x="98" y="12" width="164" height="34" fill="#282733"/>
          <text x="180" y="34">S · [checkout]</text>
          {versions.map(({id, seconds}, i) => {
            const x = 62 + 118 * i;
            const live = i === step;
            const color = live ? '#ff80b9' : i < step ? '#b6b4c2' : '#777482';
            return <g key={id}>
              {i <= step && <path d={`M180 46 C180 78 ${x} 62 ${x} 99`}
                fill="none" stroke={color} strokeWidth={live ? 2.5 : 1.5}
                strokeDasharray={live ? undefined : '4 4'}/>}
              <rect x={x - 51} y="99" width="102" height="58" fill={live ? '#302132' : '#111117'} stroke={color}/>
              <text x={x} y="120" fontWeight="bold" fill={color}>{id}</text>
              <text x={x} y="144" fill={color}>{seconds} sec</text>
              <text x={x} y="180" fontSize="12" fill={color}>{live ? 'Visible' : i < step ? 'Replaced' : 'Pending'}</text>
            </g>;
          })}
        </svg>
        <div className={styles.file}>shop.toml <span>{current.hash}</span></div>
        <pre>{'[checkout]\n'}<span className={styles.changed}>timeout = {current.seconds}</span></pre>
        {current.note}
      </div>
    </div>
  );
}

const branches = [
  {
    label: 'Attestation',
    summary: 'Cursor · Turn 2',
    rows: [
      ['Reported model', 'XAI · grok-4.7-high-fast'],
      ['Tokens', '4,256,970 input + 9,959 output = 4,266,929 total'],
      ['Session', 'The attestation and ledger carry the same session ID.'],
    ],
  },
  {
    label: 'Changed paths',
    summary: '13 entries',
    rows: [
      ['Application', 'app.js, index.html, styles.css'],
      ['Vault', 'One intent, two memories and three attestation files'],
      ['Count', 'The tree lists nine files and four added directories. The patch proposal counts nine files.'],
    ],
  },
  {
    label: 'Change Ledger',
    summary: '86 nodes · 119 edges',
    rows: [
      ['Goal', '“let\u2019s add a hint button you can use that will add one green letter to the row.”'],
      ['Exploration', 'Cursor read the three application files and queried callers of writeLetter, setActive and submitGuess.'],
      ['Decision', 'Reveal the leftmost hidden letter, lock it in green and carry the column forward. The recorded memory also mentions random selection and a one-hint limit as alternatives.'],
      ['Execution', 'The browser log includes Hint clicks, typing, Backspace, Enter and inspections of two rows.'],
      ['Verification', 'A recorded command describes saving the hint policy as a decision memory. The browser checks appear under execution.'],
      ['Patch proposal', 'UL4BRU2Y · 9 files'],
    ],
  },
  {
    label: 'Browser checks',
    summary: '3 screenshots recorded',
    rows: [
      ['First click', 'wordle-hint-one.png'],
      ['After a guess', 'wordle-hint-next-row.png'],
      ['Completed row', 'wordle-hint-complete.png'],
      ['Review limit', 'The log identifies these captures. It does not include the images or the complete browser responses.'],
    ],
  },
];

export function TurnEvidence() {
  return (
    <div className={styles.lab}>
      <div className={styles.file}>Change <strong>UL4BRU2YUOSZ</strong></div>
      <div className={styles.tree}>
        {branches.map(branch =>
          <details key={branch.label} open={branch.label === 'Change Ledger'}>
            <summary>{branch.label}<span>{branch.summary}</span></summary>
            <dl>
              {branch.rows.map(([name, value]) =>
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              )}
            </dl>
          </details>
        )}
      </div>
    </div>
  );
}

export function AttributionInspector() {
  const [hint, setHint] = useState(false);
  const rows = hint ? [
    ['Recorded author', 'Cursor identity · account suffix omitted'],
    ['Agent and model', 'Cursor · XAI · grok-4.7-high-fast'],
    ['Session', 'Matching ID in the attestation and ledger'],
    ['Turn', '2'],
  ] : [
    ['Recorded author', 'Local author · name omitted'],
    ['Agent and model', 'No embedded provenance'],
    ['Session', 'No provenance graph found'],
    ['Turn', 'Unknown'],
  ];
  return (
    <div className={styles.lab}>
      <strong>What can you attribute?</strong>
      <div className={styles.controls}>
        <button type="button" aria-pressed={!hint} onClick={() => setHint(false)}>Timeout</button>
        <button type="button" aria-pressed={hint} onClick={() => setHint(true)}>Hint button</button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.file}>Change <strong>{hint ? 'UL4BRU2YUOSZ' : versions[1].hash}</strong></div>
        <div className={styles.lines}>
          {rows.map(([name, value]) =>
            <React.Fragment key={name}><span>{name}</span><strong>{value}</strong></React.Fragment>
          )}
        </div>
      </div>
    </div>
  );
}

export function IdentityComparison() {
  const [separate, setSeparate] = useState(false);
  const drafts = separate
    ? [['first', '6L4572FPN5NZ'], ['second', 'ETUHQCRH2ISC']]
    : [['hotfix', versions[1].hash], ['checkout', versions[1].hash]];
  return (
    <div className={styles.lab}>
      <strong>One recording or two?</strong>
      <div className={styles.controls}>
        <button type="button" aria-pressed={!separate} onClick={() => setSeparate(false)}>Insert the same change</button>
        <button type="button" aria-pressed={separate} onClick={() => setSeparate(true)}>Record independently</button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.file}>shop.toml <span>timeout = 60</span></div>
        <div className={styles.lines}>
          {drafts.map(([name, hash]) =>
            <React.Fragment key={name}><span>{name}</span><code><b>{hash}</b></code></React.Fragment>
          )}
        </div>
        <div className={styles.result}>{separate
          ? 'Two records produced the same line. Each has its own identifier.'
          : 'Both drafts reference B. The identifier stays with the change.'}</div>
      </div>
    </div>
  );
}
