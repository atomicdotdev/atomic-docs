import React, {useState} from 'react';
import styles from './styles.module.css';

const access = [
  ['Member only', 'Bob belongs to Acme. Without a grant, he cannot open the private platform workspace.'],
  ['Direct grant', 'Alice grants Bob write access to platform using his identity UUID. He can now contribute to the API project.'],
  ['Team grant', 'Bob belongs to engineering. A write grant for that team covers Bob and the other members of the team.'],
];

const storage = [
  ['Record', 'Bob records a README edit on his local dev view. The new change is on his machine.'],
  ['Connect', 'Bob adds the project URL as origin. The address is saved locally. The hosted repository still has the earlier README.'],
  ['Push', 'After a successful push, the shared dev view on Atomic Storage includes the same README change. Alice can pull it.'],
];

export function AccessWalkthrough() {
  const [step, select] = useState(0);
  const granted = step !== 0;
  const accent = granted ? '#ff80b9' : '#aaa8b5';
  return (
    <div className={styles.lab}>
      <strong>Can Bob contribute to the private API project?</strong>
      <div className={styles.controls}>
        {access.map(([label], i) =>
          <button type="button" key={label} aria-pressed={step === i} onClick={() => select(i)}>{label}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <svg className={styles.overlap} viewBox="0 0 370 144" role="img"
          aria-label={`Acme organization. ${granted ? 'Workspace write access for ' + (step === 1 ? 'Bob' : 'the engineering team') : 'Bob has no workspace grant'}.`}>
          <g fontSize="12">
            <text x="65" y="23">Organization</text>
            <text x="297" y="23">Workspace</text>
            <rect x="7" y="34" width="116" height="98" fill="#21212c" stroke="#585765"/>
            <rect x="231" y="34" width="132" height="98" fill={granted ? '#302132' : '#21212c'} stroke={accent}/>
            <text x="65" y="55" fontWeight="bold">acme</text>
            <text x="297" y="55" fontWeight="bold">platform</text>
            <rect x="16" y="67" width="98" height="55" fill="#100f18" stroke="#ff80b9"/>
            <text x="65" y="89" fill="#ff80b9" fontWeight="bold">Bob</text>
            <text x="65" y="109" fontSize="11">{step === 2 ? 'engineering' : 'member'}</text>
            <rect x="241" y="67" width="112" height="55" fill="#100f18" stroke="#585765"/>
            <text x="297" y="89" fontWeight="bold">api</text>
            <text x="297" y="109" fontSize="11">private</text>
            <text x="177" y="73" fill={accent}>{granted ? 'write' : 'no grant'}</text>
            <path d={granted ? 'M123 88 H230 M222 82 L230 88 L222 94' : 'M123 88 H170 M184 88 H231'}
              fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray={granted ? undefined : '4 4'}/>
            {!granted && <path d="M172 83 l10 10 M172 93 l10 -10" stroke={accent} strokeWidth="2"/>}
            {granted && <text x="177" y="109" fontSize="11">{step === 1 ? 'via UUID' : 'via team'}</text>}
          </g>
        </svg>
        <div className={styles.result}>{access[step][1]}</div>
      </div>
    </div>
  );
}

export function StorageWalkthrough() {
  const [step, select] = useState(0);
  return (
    <div className={styles.lab}>
      <strong>Where is Bob’s README change?</strong>
      <div className={styles.controls}>
        {storage.map(([label], i) =>
          <button type="button" key={label} aria-pressed={step === i} onClick={() => select(i)}>{label}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <svg className={styles.overlap} viewBox="0 0 370 132" role="img"
          aria-label={step === 2 ? 'The change is on both dev views.' : 'Only the local dev view contains the change.'}>
          <g fontSize="12">
            {['Local repository', 'Atomic Storage'].map((title, i) => {
              const updated = i === 0 || step === 2;
              return (
                <g key={title} transform={`translate(${i === 0 ? 72 : 298} 0)`}>
                  <text y="23">{title}</text>
                  <rect x="-65" y="34" width="130" height="86" fill="#21212c" stroke={updated ? '#ff80b9' : '#585765'}/>
                  <text y="57" fontWeight="bold">dev</text>
                  <path d="M-39 80 H39" stroke="#858391"/>
                  {[-39, 0, 39].map(x =>
                    <circle key={x} cx={x} cy="80" r="6" stroke={x === 39 && updated ? '#ff80b9' : '#858391'}
                      fill={x !== 39 ? '#858391' : updated ? '#ff80b9' : '#21212c'}/>
                  )}
                  <text y="107" fill={updated ? '#ff80b9' : '#c5c4ce'}>{updated ? 'New edit' : 'Prior version'}</text>
                </g>
              );
            })}
            <text x="185" y="65" fill={step ? '#ff80b9' : '#c5c4ce'}>{['Offline', 'origin', 'push'][step]}</text>
            {step > 0 && <path d={step === 2 ? 'M137 80 H232 M224 74 L232 80 L224 86' : 'M137 80 H233'}
              stroke="#ff80b9" strokeWidth="1.5" strokeDasharray={step === 1 ? '4 4' : undefined} fill="none"/>}
          </g>
        </svg>
        <div className={styles.result}>{storage[step][1]}</div>
      </div>
    </div>
  );
}
