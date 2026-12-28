import React, {useState} from 'react';
import styles from './styles.module.css';

const indexedFiles = [
  {name: 'shop.toml', entries: 5},
  {name: 'checkout.ts', entries: 25},
  {name: 'catalog.json', entries: 70},
];
const entryCount = indexedFiles.reduce((sum, file) => sum + file.entries, 0);

export function FileIndex() {
  const [selected, select] = useState(0);
  const file = indexedFiles[selected];
  return (
    <div className={styles.lab}>
      <strong>Which file is the agent reading?</strong>
      <div className={styles.controls}>
        {indexedFiles.map(({name}, i) =>
          <button key={name} type="button" aria-pressed={selected === i}
            onClick={() => select(i)}>{name}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.file}>File index <span>{entryCount} entries</span></div>
        <svg viewBox="0 0 350 104" className={styles.overlap} role="img"
          aria-label={`${file.name} occupies ${file.entries} of ${entryCount} entries, grouped by file.`}>
          {indexedFiles.map(({name, entries}, i) => {
            const start = indexedFiles.slice(0, i).reduce((sum, item) => sum + item.entries, 0);
            const color = i === selected ? '#ff80b9' : '#575462';
            return <g key={name} transform={`translate(${15 + start * 3.2} 0)`}>
              <text x={entries * 1.6} y="24" fill={i === selected ? '#ff80b9' : '#c5c4ce'}>{entries}</text>
              {Array.from({length: entries}, (_, j) =>
                <rect key={j} x={j * 3.2} y="34" width="2.4" height="36" fill={color}/>
              )}
              {i === selected && <path d={`M0 76 v6 h${entries * 3.2 - 0.8} v-6`}
                stroke={color} strokeWidth="2" fill="none"/>}
            </g>;
          })}
        </svg>
        <div className={styles.result}>
          After locating <strong>{file.name}</strong>, Atomic can read its <strong>{file.entries} entries</strong> and skip the other {entryCount - file.entries}.
        </div>
      </div>
    </div>
  );
}
