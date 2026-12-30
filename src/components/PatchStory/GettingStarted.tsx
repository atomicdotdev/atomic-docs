import React, {useState} from 'react';
import styles from './styles.module.css';

const addressParts = [
  ['Namespace', 'alice', 'Registration assigns your personal address. Use the slug returned by Atomic Storage.'],
  ['Workspace', 'playground', 'This private workspace groups your projects under your personal namespace.'],
  ['Project', 'shop', 'The project holds the hosted repository. Keep /code at the end of its VCS URL.'],
];

export function ProjectAddress() {
  const [selected, select] = useState(2);
  const segments = ['https://', '.atomic.storage/workspaces/', '/projects/'];
  return (
    <div className={styles.lab}>
      <strong>Example VCS URL</strong>
      <div className={styles.controls}>
        {addressParts.map(([label], i) =>
          <button key={label} type="button" aria-pressed={selected === i}
            onClick={() => select(i)}>{label}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <p className={styles.address}>
          {addressParts.map(([label, slug], i) =>
            <React.Fragment key={label}>{segments[i]}{selected === i ? <b>{slug}</b> : slug}</React.Fragment>
          )}/code
        </p>
        {addressParts[selected][2]}
      </div>
    </div>
  );
}

export function RepositoryMap() {
  return (
    <div className={styles.lab}>
      <svg className={styles.overlap} viewBox="0 0 350 116" role="img"
        aria-label="Push from the local shop folder through origin to the hosted playground/shop project. Both use the dev view.">
        <g fontSize="12">
          <text x="55" y="21">Your computer</text>
          <text x="270" y="21">Atomic Storage</text>
          <rect x="5" y="34" width="100" height="68" fill="#282733"/>
          <rect x="195" y="34" width="150" height="68" fill="#282733"/>
          <text x="55" y="62" fontWeight="bold">shop/</text>
          <text x="270" y="62" fontWeight="bold">playground/shop</text>
          <text x="55" y="85">dev</text>
          <text x="270" y="85">dev</text>
          <text x="150" y="56" fill="#ff80b9">origin</text>
          <path d="M105 68 H194 M186 62 L194 68 L186 74" fill="none" stroke="#ff80b9" strokeWidth="2"/>
          <text x="150" y="89">push</text>
        </g>
      </svg>
    </div>
  );
}

const agentSteps = [
  ['Record', 'The agent finishes the edit. Its hook records the change in the draft.'],
  ['Review', 'Compare the draft with dev. Opening the report leaves both views unchanged.'],
  ['Insert', 'The reviewed change is now in your local dev view. The hosted README still has just the heading.'],
  ['Push', 'The dev view on Atomic Storage now includes the same change you reviewed.'],
];

export function AgentWalkthrough() {
  const [step, select] = useState(0);
  return (
    <div className={styles.lab}>
      <strong>Where is the new sentence?</strong>
      <div className={styles.controls}>
        {agentSteps.map(([label], i) =>
          <button key={label} type="button" aria-pressed={step === i}
            onClick={() => select(i)}>{label}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.lines}>
          {['Agent draft', 'Local dev', 'Hosted dev'].map((label, i) =>
            <React.Fragment key={label}>
              <span>{label}</span>
              <code># Shop{step >= [0, 2, 3][i] && <b><br/>Shop is a checkout demo.</b>}</code>
            </React.Fragment>
          )}
        </div>
        <p className={styles.result}>{agentSteps[step][1]}</p>
      </div>
    </div>
  );
}

const criteria = [
  ['Grid', 'Render five rows of five empty tiles.', 'Build the board markup and styles.', 'index.html, styles.css', 'One memory cites AC-1.', 'Count the rows and columns before entering a letter.'],
  ['Click', 'Clicking a tile makes it visibly active.', 'Set the insertion point on click.', 'app.js, index.html', 'Neither memory cites AC-2.', 'Click a different row. Does exactly one tile show focus?'],
  ['Tab', 'Tab advances within the active row.', 'Move focus forward and stop at the row boundary.', 'app.js', 'One memory cites both AC-3 and AC-4.', 'Press Tab on the fifth tile. Does focus stay in this row?'],
  ['Typing', 'Typing fills the active tile and advances within the row.', 'Write the letter and advance the insertion point.', 'app.js', 'One memory cites both AC-3 and AC-4.', 'Type on the fifth tile. Is the letter saved without advancing to the next row?'],
];

export function CriterionTrace() {
  const [selected, select] = useState(2);
  const [, outcome, task, files, memory, check] = criteria[selected];
  return (
    <div className={styles.lab}>
      <strong>Follow one acceptance criterion</strong>
      <div className={styles.controls}>
        {criteria.map(([label], i) =>
          <button key={label} type="button" aria-pressed={selected === i}
            onClick={() => select(i)}>{label}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.lines}>
          <span>AC-{selected + 1} · met</span><strong>{outcome}</strong>
          <span>Task · done</span><div>{task}</div>
          <span>Touches</span><code>{files}</code>
          <span>Memory</span><div>{memory}</div>
        </div>
        <p className={styles.result}><strong>Try this check</strong> {check}</p>
      </div>
    </div>
  );
}

const relations = [
  ['Plan', 'The turn names the intent as its plan. The change points back to the same intent through implements.'],
  ['Execution', 'Turn 0 generated IPWAR2EYCKIO. Both reference the same provenance graph, HOX62CRC5VUF.'],
  ['Recording', 'The change modified the exact intent.md path stored for this intent. That file match establishes the recording role.'],
  ['Dependency', 'IPWAR2EYCKIO depends directly on UWIQCRRDHYG5, which initialized Vault. Only the first change implements the board.'],
];

export function ChangeKnowledge() {
  const [selected, select] = useState(0);
  const accent = '#ff80b9';
  function node(x: number, y: number, label: string, detail: string, groups: number[]) {
    const active = groups.includes(selected);
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x="-78" y="-23" width="156" height="46" fill={active ? '#372030' : '#1e1e27'}
          stroke={active ? accent : '#545361'}/>
        <text y="-3" fontWeight="bold" fill={active ? accent : '#f4f4f6'}>{label}</text>
        <text y="13" fontSize="11">{detail}</text>
      </g>
    );
  }
  function edge(path: string, x: number, y: number, label: string, group: number) {
    const color = group === selected ? accent : '#aaa8ba';
    return (
      <g>
        <path d={path} stroke={color} strokeWidth={group === selected ? 2 : 1} fill="none"/>
        <text x={x} y={y} fontSize="11" fill={color}>{label}</text>
      </g>
    );
  }
  return (
    <div className={styles.lab}>
      <strong>Explore the links around one change</strong>
      <div className={styles.controls}>
        {relations.map(([label], i) =>
          <button key={label} type="button" aria-pressed={selected === i}
            onClick={() => select(i)}>{label}</button>
        )}
      </div>
      <svg className={styles.overlap} style={{maxHeight: '22rem'}} viewBox="-12 0 424 284" role="img" fontSize="13"
        aria-label="Turn 0 planned the intent and generated the change. The change implements the intent, modifies its file and depends on Vault initialization. The turn and change share provenance.">
        {edge('M152 28H248m-6 -4 6 4-6 4',200,21,'has plan',0)}
        {edge('M74 51V119m-4 -6 4 6 4-6',39,89,'generated',1)}
        {edge('M152 142H248m-6 -4 6 4-6 4',200,135,'explained by',1)}
        {edge('M122 51V74H326V119m-4 -6 4 6 4-6',218,67,'explained by',1)}
        {edge('M125 119V98H278V80Q288 74 278 68V51m-4 6 4-6 4 6',200,112,'implements',0)}
        {edge('M74 165V233m-4 -6 4 6 4-6',36,205,'modifies',2)}
        {edge('M125 165V190H326V233m-4 -6 4 6 4-6',222,183,'depends on',3)}
        {node(74,28,'Turn 0','cursor+cfc8',[0,1])}
        {node(326,28,'Feature intent','WORD::continuouslee::1',[0])}
        {node(74,142,'Change','IPWAR2EYCKIO',[0,1,2,3])}
        {node(326,142,'Provenance','HOX62CRC5VUF',[1])}
        {node(74,256,'Intent file','intent.md',[2])}
        {node(326,256,'Initialize vault','UWIQCRRDHYG5',[3])}
      </svg>
      <p aria-live="polite" className={styles.result}>{relations[selected][1]}</p>
    </div>
  );
}

const querySteps = [
  ['File', 'Search returns the README file. Its ID anchors the next query, even if several results mention the filename.'],
  ['One hop', 'The task planned to touch the README. The change actually modified it. Both arrows point to the file.'],
  ['Two hops', 'Follow the task back to its intent and across to the criterion. The shipping rule includes an order of exactly $50.'],
];

export function QueryWalkthrough() {
  const [depth, select] = useState(1);
  const accent = '#ff80b9';
  function resource(x: number, y: number, level: number, name: string, detail: string) {
    return (
      <g transform={`translate(${x} ${y})`} opacity={level <= depth ? 1 : 0.36}>
        <rect x="-94" y="-25" width="188" height="50" stroke={level === depth ? accent : '#656471'}
          fill={level === depth ? '#372030' : '#1e1e27'}/>
        <text y="-3" fontWeight="bold" fill={level === depth ? accent : '#f4f4f6'}>{name}</text>
        <text y="15" fontSize="12">{detail}</text>
      </g>
    );
  }
  return (
    <div className={styles.lab}>
      <strong>Start at README.md</strong>
      <div className={styles.controls}>
        {querySteps.map(([label], i) =>
          <button key={label} type="button" aria-pressed={depth === i}
            onClick={() => select(i)}>{label}</button>
        )}
      </div>
      <svg className={styles.overlap} style={{maxHeight: '23rem'}} viewBox="0 0 432 290" role="img"
        aria-label="The task touches README.md and the change modifies it. The intent has the task, which satisfies the shipping criterion.">
        <g opacity={depth >= 1 ? 1 : 0.3} color={depth === 1 ? accent : '#c5c4ce'}>
          <path d="M104 120V88H160V55m-5 7 5-7 5 7 M328 120V88H272V55m-5 7 5-7 5 7"
            fill="none" stroke="currentColor" strokeWidth="1.6"/>
          <text x="104" y="78" fill="currentColor">touches</text>
          <text x="336" y="78" fill="currentColor">modifiesFile</text>
        </g>
        <g opacity={depth === 2 ? 1 : 0.3}>
          <path d="M104 235V170m-5 7 5-7 5 7 M160 170V214H328V235m-5-7 5 7 5-7"
            fill="none" stroke={accent} strokeWidth="1.6"/>
          <text x="62" y="207" fill={accent}>hasTask</text>
          <text x="244" y="204" fill={accent}>satisfies</text>
        </g>
        {resource(216,30,0,'File','README.md')}
        {resource(104,145,1,'Task','Document the threshold')}
        {resource(328,145,1,'Change','Edit the README')}
        {resource(104,260,2,'Intent','Explain free shipping')}
        {resource(328,260,2,'Criterion','$50 or more qualifies')}
      </svg>
      <div aria-live="polite" aria-atomic="true">
        <p className={styles.address}>{depth === 0 ? 'atomic query search README.md' : `atomic query neighbors "$FILE_ID" --depth ${depth}`}</p>
        {querySteps[depth][1]}
      </div>
    </div>
  );
}

const gitModes = [
  ['Atomic Storage', 'Atomic view', 'atomic push', 'Your team will share Atomic changes and their dependencies. Verify the import, then connect an empty Atomic project.'],
  ['Git Shim', 'Git review branch', 'atomic git shim enable', 'Start in a clean Git clone. The shim imports the branch if needed. You or your agent can work on a draft and publish a local review branch.'],
  ['Manual export', 'Git remote branch', 'atomic git push', 'You need an occasional Git export. Inspect the current branch and its outgoing commits before sending them.'],
];

export function GitPaths() {
  const [selected, select] = useState(1);
  const [, destination, command, explanation] = gitModes[selected];
  return (
    <div className={styles.lab}>
      <strong>Where will your team review the next change?</strong>
      <div className={styles.controls}>
        {gitModes.map(([label], i) =>
          <button key={label} type="button" aria-pressed={selected === i}
            onClick={() => select(i)}>{label}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <p>{explanation}</p>
        <div className={styles.lines}>
          <span>Start locally</span><code>atomic git import</code>
          <span>Destination</span><strong>{destination}</strong>
          <span>Publish with</span><code><b>{command}</b></code>
        </div>
      </div>
    </div>
  );
}

export function GitHistory() {
  const [all, select] = useState(false);
  const pink = '#ff80b9';
  const muted = '#aaa8ba';
  return (
    <div className={styles.lab}>
      <strong>One merge, two import choices</strong>
      <div className={styles.controls}>
        {[false, true].map(value =>
          <button key={String(value)} type="button" aria-pressed={all === value}
            onClick={() => select(value)}>{value ? 'All local branches' : 'First parent'}</button>
        )}
      </div>
      <svg className={styles.overlap} viewBox="0 0 420 174" role="img"
        aria-label={all ? 'Import both lines of history, with main and shipping as separate views.' :
          'Follow main through A, B and M. M includes the merged content of C.'}>
        <path d="M44 60H336" stroke={pink} strokeWidth="3"/>
        <path d="M44 60L180 134L336 60" stroke={all ? pink : muted} strokeWidth="2"
          strokeDasharray={all ? undefined : '5 5'} fill="none"/>
        {[[44,60,'A','Start'],[180,60,'B','README'],[336,60,'M','Merge'],[180,134,'C','Policy']].map(([x,y,id,label]) =>
          <g key={id} transform={`translate(${x} ${y})`}>
            <circle r="17" stroke={all || id !== 'C' ? pink : muted} strokeWidth="2" fill="#1e1e27"/>
            <text y="5" fontWeight="bold" fill={all || id !== 'C' ? pink : muted}>{id}</text>
            <text y={id === 'C' ? 36 : -29}>{label}</text>
          </g>
        )}
        <text x="388" y="65">main</text>
        <text x="252" y="143">shipping</text>
      </svg>
      <div aria-live="polite" aria-atomic="true">
        <p className={styles.address}>{all ? 'atomic git import --all' : 'atomic git import'}</p>
        {all ? 'Four distinct Git commits. The shipping view contains A and C. Both branch histories include A, so adding the preview counts would count shared work twice.' :
          'Three Git commits on main. The merge brings in the policy file. C has no separate entry on this first-parent path.'}
      </div>
    </div>
  );
}

const shippingChecks = [
  [4999, 'Both versions charge shipping. This case checks the lower side of the threshold.'],
  [5000, 'Only the new version gives this shopper free shipping. This is the case that distinguishes the two rules.'],
  [5001, 'Both versions give free shipping. A test above the threshold would pass even with the old comparison.'],
] as const;

export function ShippingComparison() {
  const [selected, select] = useState(1);
  const [cents, explanation] = shippingChecks[selected];
  const shipping = (free: boolean) => free ? 'Free shipping' : 'Shipping charged';
  return (
    <div className={styles.lab}>
      <strong>Which test would catch the bug?</strong>
      <div className={styles.diff} role="table" aria-label="Example change to shipping.js">
        <div role="row">
          <span role="columnheader">Old</span><span role="columnheader">New</span>
          <span role="columnheader">shipping.js</span>
        </div>
        <div role="row" data-op="remove">
          <span role="cell">2</span><span role="cell" />
          <span role="cell">{'- return totalCents > 5000;'}</span>
        </div>
        <div role="row" data-op="add">
          <span role="cell" /><span role="cell">2</span>
          <span role="cell">{'+ return totalCents >= 5000;'}</span>
        </div>
      </div>
      <div className={styles.controls} role="group" aria-label="Order total">
        {shippingChecks.map(([amount], i) =>
          <button key={amount} type="button" aria-pressed={selected === i}
            onClick={() => select(i)}>${(amount / 100).toFixed(2)}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.lines}>
          <span>Before</span><div>{shipping(cents > 5000)}</div>
          <span>After</span><strong>{shipping(cents >= 5000)}</strong>
        </div>
        <p className={styles.result}>{explanation}</p>
      </div>
    </div>
  );
}

const sherpaScreens = [
  {
    label: 'Intent', src: '/img/sherpa/intent.webp',
    title: 'What did the developer ask for?',
    detail: 'The first intent covers the board. All four tasks are done, but the ticket still needs review. Look for the rule that keeps Tab and typing on the same row.',
    alt: 'Wordle board intent with four met criteria, four completed tasks, and a Needs Review status.',
  },
  {
    label: 'Provenance', src: '/img/sherpa/provenance.webp',
    title: 'Which turn produced the board?',
    detail: 'The recorded request on change IPWAR2EYCKIO links back to WORD::continuouslee::1. Follow the timeline below it to see the tool activity captured during that turn.',
    alt: 'The first change in dark-thunder-fa18 shows the board request, Cursor session details, and a timeline of recorded events.',
  },
  {
    label: 'Graph', src: '/img/sherpa/graph.webp',
    title: 'How does the next change connect?',
    detail: 'The second intent adds scoring. This graph shows two changes on the same draft. Select a node in Sherpa to inspect its ID and recorded relationships in the details pane.',
    alt: 'Change graph for the last two changes on dark-thunder-fa18 with the scoring change selected and its details on the right.',
  },
  {
    label: 'Review', src: '/img/sherpa/review.webp',
    title: 'What still needs a decision?',
    detail: 'The scoring review has five pending criteria. Six of thirty audits ran. Zero findings tells you what those checks found, while the coverage count tells you what remains unchecked.',
    alt: 'Review preview for Score Wordle guesses on Enter showing five pending criteria, six completed audits, and zero findings.',
  },
  {
    label: 'Callers', src: '/img/sherpa/calls.webp',
    title: 'What else could this edit affect?',
    detail: 'Under Blast radius, follow submitGuess to scoreGuess and the other new calls. The coverage warning flags unresolved references. Use that gap to decide what to inspect next.',
    alt: 'Recorded call graph for submitGuess in app.js showing five new calls and an incomplete caller coverage warning.',
  },
  {
    label: 'Diff', src: '/img/sherpa/editor.webp',
    title: 'Does the code meet the requirement?',
    detail: 'Read the scoring review alongside the changed code. Check how Enter handles an incomplete row before deciding whether the implementation meets the criterion.',
    alt: 'Side-by-side editor with the scoring review on the left and the implementation diff on the right.',
  },
];

export function SherpaTour() {
  const [index, select] = useState(0);
  const dialog = React.useRef<HTMLDialogElement>(null);
  const screen = sherpaScreens[index];
  return (
    <div className={styles.lab}>
      <strong>From the first prompt to the scoring review</strong>
      <div className={styles.controls} role="group" aria-label="Sherpa screenshots">
        {sherpaScreens.map(({label}, i) =>
          <button key={label} type="button" aria-pressed={index === i}
            onClick={() => select(i)}>{label}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <strong>{screen.title}</strong>
        <p className={styles.result}>{screen.detail}</p>
      </div>
      <button type="button" className={styles.capture} onClick={() => dialog.current?.showModal()}>
        <img src={screen.src} loading="lazy" alt={screen.alt}/>
        <span>View full size ↗</span>
      </button>
      <dialog ref={dialog} className={styles.enlarged} aria-label={screen.label + ' screenshot'}>
        <form method="dialog"><button type="submit">Close ×</button></form>
        <div key={index} tabIndex={0} aria-label="Full-size screenshot" role="region">
          <img src={screen.src} loading="lazy" alt={screen.alt}/>
        </div>
      </dialog>
    </div>
  );
}

export function GitShimWorkflow() {
  const [agent, setAgent] = useState(false);
  const [step, setStep] = useState(0);
  const shimSteps = [
    ['Record', agent ? 'Session draft created by the agent' : 'shipping-trial created from main',
      'HEAD may be detached', 'No review branch yet',
      agent ? 'The turn hook records the edit. Inspect the change before asking for another turn.' : 'Inspect atomic diff, then run atomic record. The shim uses your message for the Git commit.'],
    ['Publish', 'The current view stays a draft', 'review/free-shipping exists locally', 'No review branch yet',
      'Run atomic git shim publish --branch review/free-shipping once. Further records advance this local branch.'],
    ['Review', agent ? 'End the session to sign the attestation' : 'Review the recorded change',
      'Compare the branch with main', 'No review branch yet',
      agent ? 'A turn can be complete while the session is still open. Check atomic agent attest --verbose before pushing.' : 'Review the diff and run tests. Record any corrections on the same draft.'],
    ['Push', 'The draft stays separate', 'The branch points to the reviewed commits', 'Open a pull request into main',
      'Use git push -u origin review/free-shipping. Your Git host runs checks and collects approvals.'],
    ['Sync', agent ? 'The next session reconciles clean main' : 'Sync the main view', 'Fast-forward main after the merge', 'main contains the reviewed edit',
      agent ? 'Check out main and pull with --ff-only before starting a fresh OpenCode session.' : 'Run atomic git shim switch main, pull with --ff-only, then run atomic git shim sync and verify.'],
  ];
  const [, view, branch, remote, action] = shimSteps[step];
  return (
    <div className={styles.lab}>
      <strong>Where is the shipping change?</strong>
      <div className={styles.controls} role="group" aria-label="Who makes the change">
        <button type="button" aria-pressed={!agent} onClick={() => setAgent(false)}>Human</button>
        <button type="button" aria-pressed={agent} onClick={() => setAgent(true)}>Agent</button>
      </div>
      <div className={styles.controls} role="group" aria-label="Workflow step">
        {shimSteps.map(([label], i) => (
          <button key={label} type="button" aria-pressed={step === i}
            onClick={() => setStep(i)}>{label}</button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.lines}>
          <span>Atomic view</span><strong>{view}</strong>
          <span>Local Git</span><strong>{branch}</strong>
          <span>Git host</span><strong>{remote}</strong>
        </div>
        <p>{action}</p>
      </div>
    </div>
  );
}

const customKindParts = [
  [
    'Definition',
    '.vault/kinds/adr/_kind.md',
    'YAML frontmatter + guidance Markdown',
    'Declares the kind name, schema version, fields, defaults, and optional guidance body.',
    'Record this file as its own change first so every instance change depends on its schema.',
  ],
  [
    'Schema',
    'fields · body · embed · context',
    'Closed-world field & SHACL rules',
    'Supports string, integer, boolean, enum, ref, and [] list variants. Rejects unknown keys and fails closed on errors.',
    'Setting embed: true opts instances into Vault semantic embeddings; context: true marks them for agent context.',
  ],
  [
    'Instance',
    '.vault/kinds/adr/<ULID>.md',
    'Validated frontmatter + body',
    'Created with atomic vault new so Atomic mints the ULID, applies defaults, and checks every field before writing.',
    'On any violation, nothing is written to disk and the command exits with code 2.',
  ],
  [
    'Graph',
    'urn:atomic:project:<pid>:concept:adr.<ULID>',
    'Kind hub + labeled references',
    'Projects each instance under a project-scoped class linked to its kind hub (@kind) and every resolved ref target.',
    'Query neighbors from the hub to list every ADR, or from an instance to follow supersedes and implements links.',
  ],
] as const;

export function CustomKindAnatomy() {
  const [selected, select] = useState(0);
  const [, location, contains, summary, detail] = customKindParts[selected];
  return (
    <div className={styles.lab}>
      <strong>Inside a custom kind</strong>
      <div className={styles.controls}>
        {customKindParts.map(([label], i) => (
          <button key={label} type="button" aria-pressed={selected === i}
            onClick={() => select(i)}>{label}</button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.lines}>
          <span>Location</span><code><b>{location}</b></code>
          <span>Contains</span><strong>{contains}</strong>
          <span>Role</span><div>{summary}</div>
        </div>
        <p className={styles.result}>{detail}</p>
      </div>
    </div>
  );
}

const customKindRelations = [
  ['Kind hub', 'Every registered kind projects a hub node (concept:kind.adr). Each instance connects to it via references @kind, giving you one entry point for every ADR in the project.'],
  ['Custom links', 'A ref field projects a labeled references edge. Here ADR 2 supersedes ADR 1 and implements intent SHOP::alice::1.'],
  ['SHACL gate', 'atomic vault kind validate generates a SHACL NodeShape from _kind.md and checks every instance against it, catching invalid enums, unknown fields, and unresolved refs.'],
] as const;

export function CustomKindGraph() {
  const [selected, select] = useState(0);
  const accent = '#ff80b9';
  function node(x: number, y: number, label: string, detail: string, groups: number[]) {
    const active = groups.includes(selected);
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x="-76" y="-23" width="152" height="46" fill={active ? '#372030' : '#1e1e27'}
          stroke={active ? accent : '#545361'}/>
        <text y="-3" fontWeight="bold" fill={active ? accent : '#f4f4f6'}>{label}</text>
        <text y="13" fontSize="11">{detail}</text>
      </g>
    );
  }
  function edge(path: string, x: number, y: number, label: string, groups: number[]) {
    const active = groups.includes(selected);
    const color = active ? accent : '#aaa8ba';
    return (
      <g>
        <path d={path} stroke={color} strokeWidth={active ? 2 : 1} fill="none"/>
        <text x={x} y={y} fontSize="11" fill={color}>{label}</text>
      </g>
    );
  }
  return (
    <div className={styles.lab}>
      <strong>How a custom kind projects into the graph</strong>
      <div className={styles.controls}>
        {customKindRelations.map(([label], i) => (
          <button key={label} type="button" aria-pressed={selected === i}
            onClick={() => select(i)}>{label}</button>
        ))}
      </div>
      <svg className={styles.overlap} style={{maxHeight: '22rem'}} viewBox="-12 0 456 284" role="img" fontSize="13"
        aria-label="ADR 1 and ADR 2 both link to the kind hub via @kind. ADR 2 links to ADR 1 via supersedes and to intent SHOP::alice::1 via implements.">
        {edge('M86 119V84H190V51m-4 6 4-6 4 6', 100, 76, 'references @kind', [0, 2])}
        {edge('M334 119V84H230V51m-4 6 4-6 4 6', 322, 76, 'references @kind', [0, 2])}
        {edge('M258 142H162m6 -4 -6 4 6 4', 210, 134, 'supersedes', [1, 2])}
        {edge('M334 165V233m-4 -6 4 6 4-6', 384, 203, 'implements', [1, 2])}
        {node(210, 28, 'Kind hub', 'concept:kind.adr', [0, 2])}
        {node(86, 142, 'ADR 1', 'adr.01JD8Z...C3TR', [0, 1, 2])}
        {node(334, 142, 'ADR 2', 'adr.01JD8Z...C3TS', [0, 1, 2])}
        {node(334, 256, 'Feature intent', 'SHOP::alice::1', [1])}
      </svg>
      <p aria-live="polite" className={styles.result}>{customKindRelations[selected][1]}</p>
    </div>
  );
}
