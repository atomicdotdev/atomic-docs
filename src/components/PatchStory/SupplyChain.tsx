import React, {useState} from 'react';
import styles from './styles.module.css';

const checks = [
  {
    label: '1 · Authority',
    question: 'Could the agent act on this project?',
    inspect: 'The grant, its issuer, the agent key, and the permitted actions.',
    check: 'Compare the action and its time with the grant’s scope and validity. Check revocation separately if you verified offline.',
    limit: 'A valid grant alone cannot show what the agent actually did.',
  },
  {
    label: '2 · Change',
    question: 'Which version did the reviewer approve?',
    inspect: 'The recorded change hash and the signed review decision.',
    check: 'Match the reviewed identifiers and scope to the exact change or candidate you plan to release. Read the outcome and any accepted risks.',
    limit: 'A signature on the change identifies a signing key. Approval requires a review decision.',
  },
  {
    label: '3 · Build',
    question: 'Did the build include the reviewed change?',
    inspect: 'The builder’s record of its source inputs and output digest.',
    check: 'Match the build input to the reviewed source state. If the build uses a Git mirror, retain the mapping to the Git revision it consumed.',
    limit: 'Without this link, the source review cannot establish which code went into the package.',
  },
  {
    label: '4 · Download',
    question: 'Did I receive the package the builder produced?',
    inspect: 'The downloaded file and the expected digest from a trusted build record.',
    check: 'Calculate the file’s digest using the stated algorithm and compare the full value with the expected digest.',
    limit: 'A matching checksum alone cannot identify the builder or the source revision.',
  },
];

export function SupplyChainChecks() {
  const [index, select] = useState(2);
  const current = checks[index];
  return (
    <div className={styles.lab}>
      <strong>Follow the Hint button into a release</strong>
      <div className={styles.controls}>
        {checks.map(({label}, i) =>
          <button key={label} type="button" aria-pressed={index === i}
            onClick={() => select(i)}>{label}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.file}>{current.question}</div>
        <div className={styles.lines}>
          <span>Inspect</span><span>{current.inspect}</span>
          <span>Check</span><span>{current.check}</span>
        </div>
        <div className={styles.result}>{current.limit}</div>
      </div>
    </div>
  );
}
