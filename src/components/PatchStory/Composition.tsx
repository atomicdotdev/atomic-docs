import React, {useState} from 'react';
import styles from './styles.module.css';

export function ContentAnchors() {
  const [shifted, setShifted] = useState(false);
  const rows = [
    ['S', '[currency]'],
    ...(shifted ? [['D', '# Store currency']] : []),
    ['S', 'code = "USD"'],
    ['', ''],
    ['S', '[checkout]'],
    ['B', 'timeout = 60'],
  ];
  return (
    <div className={styles.lab}>
      <strong>Follow the timeout through a line shift</strong>
      <div className={styles.controls}>
        {['Before D', 'After D'].map((label, i) =>
          <button key={label} type="button" aria-pressed={shifted === Boolean(i)}
            onClick={() => setShifted(Boolean(i))}>{label}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.file}>shop.toml <span>Lines 3–{rows.length + 2}</span></div>
        <div className={styles.ranges}>
          {rows.map(([origin, code], index) =>
            <div key={code} className={styles.range}>
              <span>{index + 3}</span>
              {origin && <b className={origin === 'S' ? undefined : styles.changed}>{origin}</b>}
              <span className={origin === 'D' ? styles.changed : undefined}>{code}</span>
            </div>
          )}
        </div>
        <div className={styles.result}>
          {shifted ? 'Line 8' : 'Line 7'} · B still supplies the timeout. {shifted &&
            'D added one line between two pieces of S.'}
        </div>
      </div>
    </div>
  );
}

const sources = {hotfix: ['B', 'D'], checkout: ['B', 'A', 'C']};
type Source = keyof typeof sources;

export function Overlap() {
  const [first, setFirst] = useState<Source>('hotfix');
  const second = first === 'hotfix' ? 'checkout' : 'hotfix';
  const added = sources[second].filter(id => !sources[first].includes(id));
  const sequence = [...sources[first], ...added];
  return (
    <div className={styles.lab}>
      <strong>Which draft arrives first?</strong>
      <div className={styles.controls}>
        {(['hotfix', 'checkout'] as const).map(name =>
          <button key={name} type="button" aria-pressed={first === name}
            onClick={() => setFirst(name)}>{name} first</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <svg className={styles.overlap} viewBox="0 0 360 201" role="img"
          aria-label={`Both drafts supply B. The combined order after S is ${sequence.join(', ')}.`}>
          {[first, second].map((name, i) => {
            const x = i === 0 ? 86 : 274;
            return <g key={name}>
              <text x={x} y="23">{i + 1} · {name}</text>
              {sources[name].map((id, j) => {
                const start = x + (j - (sources[name].length - 1) / 2) * 48;
                const end = 60 + sequence.indexOf(id) * 80;
                return <path key={id} d={`M${start} 70 C${start} 107 ${end} 94 ${end} 132`}
                  fill="none" stroke={id === 'B' ? '#ff80b9' : '#777482'} strokeWidth="2"/>;
              })}
            </g>;
          })}
          {[sources[first], sources[second], sequence].map((ids, row) =>
            ids.map((id, j) => {
              const x = row === 2 ? 60 + j * 80 :
                (row === 0 ? 86 : 274) + (j - (ids.length - 1) / 2) * 48;
              return <g key={row + id} transform={`translate(${x} ${row === 2 ? 148 : 54})`}>
                <circle r="16" fill={id === 'B' ? '#ff80b9' : '#d6d5dd'}/>
                <text y="5" fill="#111117" fontWeight="bold">{id}</text>
              </g>;
            })
          )}
          <text x="180" y="189">Recorded order after S</text>
        </svg>
        <div className={styles.result}>
          <strong>{first}</strong> adds {sources[first].join(', ')}.
          {' '}<strong>{second}</strong> adds {added.join(' and ')}. B is already present.
        </div>
        <div className={styles.file}>shop.toml <span>Combined</span></div>
        <pre>{'title = "Cart"\n\n[currency]\n# Store currency\ncode = "USD"\n\n[checkout]\ntimeout = 90'}</pre>
      </div>
    </div>
  );
}
