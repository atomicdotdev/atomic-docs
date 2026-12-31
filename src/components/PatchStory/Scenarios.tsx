import React, {useState} from 'react';
import styles from './styles.module.css';

// Each example connects two pieces of evidence and links to the relevant section.
type Step = [label: string, from: string, relation: string, to: string, explanation: string, section: string];
const examples = {
  "version-control-for-ai-agents": {
    title: "What can you learn from one change?",
    steps: [
      ["Intent", "Change", "implements", "Task", "Follow the task back to the requirement and its acceptance criteria.", "how-do-intents-and-memories-participate-in-version-control"],
      ["Origin", "Agent turn", "recorded", "Change", "Find the session and turn associated with the edit. Check which evidence was captured.", "what-does-provenance-prove"],
      ["Review", "Draft", "proposes", "Changes", "Compare the draft with the shared view and preview the dependencies that would land.", "how-does-a-change-move-through-the-review-boundary"],
    ],
  },
  "installing-agent-integrations": {
    title: "Check each integration with the same edit",
    steps: [
      ["Choose", "Agent", "needs", "Integration", "Check the installation options for the editor or agent your team uses.", "integration-matrix"],
      ["Enable", "Integration", "installs", "Hooks", "Enable recording in the repository where the agent will work.", "quick-start"],
      ["Verify", "File edit", "produces", "Change", "Ask for one edit to a tracked file. Check the recorded change and its session before rolling out the setup.", "verify-the-integration"],
    ],
  },
  "capture-intent": {
    title: "Turn a shipping request into a test",
    steps: [
      ["Request", "Free shipping", "starts at", "$50.00", "An order of exactly $50 qualifies. An order of $49.99 does not.", "turn-a-request-into-a-check"],
      ["Bind", "Agent turn", "uses", "Intent", "Connect the plan to the active session before the agent edits the calculator.", "bind-the-work-to-the-turn"],
      ["Verify", "Two cases", "check", "Boundary", "Compare the actual results for both totals with the original criterion.", "check-the-recorded-result"],
    ],
  },
  "session-context": {
    title: "What should the next agent inherit?",
    steps: [
      ["Find", "README.md", "points to", "Decision", "Retrieve the shipping decision by file so the new session starts with a concrete rule.", "find-the-last-decision"],
      ["Check", "Decision", "came from", "Intent", "Check whether a later requirement changed the threshold.", "check-whether-the-decision-still-applies"],
      ["Hand off", "Next session", "checks", "Mobile cart", "Give the next agent the verified rule, the affected files, and the two boundary cases.", "hand-the-next-agent-a-bounded-request"],
    ],
  },
  "multiple-ai-agents-without-merge-conflicts": {
    title: "Coordinate two agents working on one feature",
    steps: [
      ["Divide", "Agent A", "owns", "Calculator", "Give one agent the calculator and another the checkout UI. Agree on the interface before editing.", "how-should-you-divide-work-before-starting-agents"],
      ["Isolate", "Each agent", "works in", "Own sandbox", "Separate working directories keep the two writers from overwriting each other’s files.", "how-do-you-create-isolated-agent-sandboxes"],
      ["Integrate", "Second draft", "compares to", "Updated dev", "After the first insert, preview the second draft against the new baseline and test both parts together.", "how-do-you-integrate-agent-views-safely"],
    ],
  },
  "agent-rpc-async-coordination": {
    title: "Coordinate agents with intents, RPC, and async validation",
    steps: [
      ["Select", "Server intents", "identify", "Open work", "Query /intents?all_views=true to see completed work, active peer drafts, and blockers before claiming an intent.", "1-decide-what-to-work-on-using-server-side-intents"],
      ["Verify", "Atomic RPC", "checks", "Conflicts locally", "Run insert preview, triage, review, and intent validation over RPC without pushing or pulling.", "2-verify-work-and-check-conflicts-over-atomic-rpc-no-push-or-pull"],
      ["Sync", "Async push", "publishes", "Draft graph", "Push your draft view asynchronously so peer agents see progress without blocking dev.", "3-sync-asynchronously-with-atomic-push-and-atomic-pull"],
      ["Validate", "views.landed", "pins", "Server build", "Atomic Storage mints a checkout pin and triggers CI to validate the exact landed state.", "4-validate-on-the-server-side"],
    ],
  },
  "overview": {
    title: "Who made this edit?",
    steps: [
      ["Change", "Change ID", "locates", "Ledger", "Open the recorded change and look for the session and turn linked to it.", "how-do-i-identify-the-session"],
      ["Session", "Session", "identifies", "Agent", "Check which agent and model the integration reported. Leave missing fields unknown.", "agent-identity"],
      ["Identity", "Signing key", "identifies", "Signer", "Distinguish the person who signed the record from the agent that edited the file.", "what-gets-recorded"],
    ],
  },
  "track-ai-agent-changes-and-reasoning": {
    title: "Trace a README edit back to the request",
    steps: [
      ["File", "README.md", "appears in", "Change", "Find the relevant edit in the draft’s path history and inspect the hunks.", "how-do-you-find-the-recorded-change-for-a-file"],
      ["Agent", "Change", "links to", "Session", "Check whether the recorded session identifies Claude Code, Cursor, or another integration.", "how-do-you-inspect-agent-model-and-session-attribution"],
      ["Reason", "Agent turn", "follows", "Plan", "Read the linked intent. If the goal is missing, ask for confirmation before assigning a motive.", "how-do-you-connect-the-change-to-the-requested-outcome"],
    ],
  },
  "provenance": {
    title: "What does the evidence establish?",
    steps: [
      ["Trace", "File edit", "precedes", "Test run", "Event order shows that a test ran later. Check the test result and the code it exercised.", "what-is-a-provenance-graph"],
      ["Link", "Edit", "verified_by", "Check", "Inspect the inferred relationship and confirm the check covered this edit.", "edge-types"],
      ["Change", "Change ID", "points to", "Provenance", "Trace the recorded change to inspect its goal, tools, and verification evidence.", "viewing-provenance-graphs"],
    ],
  },
  "hook-health": {
    title: "Where did recording stop?",
    steps: [
      ["Edit", "Read only", "leaves", "No patch", "Check whether the turn actually changed a tracked file before diagnosing a missing record.", "understand-the-report"],
      ["Dispatch", "Agent event", "triggers", "Hook", "Inspect the observed dispatch outcomes for the session. A configured hook can still fail to run.", "inspect-json-outcomes"],
      ["Record", "Failed hook", "reports", "Error", "Use the failure details to distinguish a parsing problem from a recording or transport failure.", "diagnose-a-failure"],
    ],
  },
  "review-large-ai-generated-pull-request": {
    title: "Break a large review into three checks",
    steps: [
      ["Scope", "Draft", "would add", "Changes", "Preview the insertion to see which changes and dependencies would reach the target.", "what-would-actually-land"],
      ["Risk", "Changed API", "affects", "Callers", "Inspect the hunks that change public behavior, then check callers and tests.", "how-should-you-inspect-each-ai-generated-change"],
      ["Evidence", "Criterion", "requires", "Result", "Match each acceptance criterion to an observed result before approving the proposed scope.", "how-do-you-check-intent-and-evidence"],
    ],
  },
  "review-the-shape-not-the-diff": {
    title: "Follow a change to the shipping calculator",
    steps: [
      ["Before", "checkout()", "calls", "Shipping", "The original checkout passes only the subtotal. Start with the working baseline.", "1-establish-a-small-shared-baseline"],
      ["Broken", "Old caller", "omits", "New flag", "The calculator now expects an expedited flag. The old checkout still supplies one argument.", "3-make-and-record-a-deliberately-incomplete-change"],
      ["Repaired", "Checkout", "supplies", "Both inputs", "Update the caller and exercise both regular and expedited shipping before reviewing the draft.", "4-repair-the-contract-and-verify-behavior"],
    ],
  },
  "publish-evaluated-review": {
    title: "Who decides what ships?",
    steps: [
      ["Scope", "Intent", "defines", "Criteria", "Preview the review subject and confirm the proposed work matches the intent.", "2-preview-the-review-subject"],
      ["Approval", "Reviewer", "signs", "Decision", "The authorized reviewer checks the evidence and explicitly addresses unresolved findings.", "4-approve-the-exact-review"],
      ["Delivery", "Draft", "would enter", "Shared view", "Preview the insertion separately. A signed review leaves the destination unchanged.", "6-check-what-would-ship"],
    ],
  },
  "audit-trail-for-ai-generated-code": {
    title: "Which record supports each claim?",
    steps: [
      ["Request", "Intent", "specifies", "Expected work", "Use the signed requirement to establish what the team requested.", "how-do-you-sign-the-requirement-and-acceptance-record"],
      ["Execution", "Session", "covers", "Changes", "Match the recorded changes to the session and inspect the evidence for each one.", "how-do-you-connect-the-code-to-the-ai-session"],
      ["Delivery", "Approval", "covers", "Reviewed work", "Compare the approved scope with the changes that actually shipped.", "how-do-you-document-approval-and-delivery"],
    ],
  },
  "root-cause-ai-agent-bug": {
    title: "Find the first change that broke the test",
    steps: [
      ["Reproduce", "Input", "triggers", "Failure", "Write a focused test with an expected result and confirm the failure on the affected version.", "what-evidence-should-you-collect-first"],
      ["Isolate", "Last pass", "precedes", "First failure", "Run the same test on candidate states until you isolate the introducing change.", "how-do-you-identify-the-introducing-change"],
      ["Explain", "Change", "links to", "Agent turn", "Inspect the responsible edit and its recorded checks. A nearby agent session alone cannot establish cause.", "when-should-you-trace-ai-provenance"],
    ],
  },
  "undo-agent-changes": {
    title: "Where is the edit now?",
    steps: [
      ["Unrecorded", "Working copy", "contains", "Local edit", "Preview restoration and inspect the whole file for other edits before discarding anything.", "the-agent-edited-a-tracked-file-but-never-recorded-it"],
      ["Draft", "Unrecord", "keeps", "File edits", "On a clean private draft, unrecording the latest change leaves its edits on disk for repair.", "the-change-is-still-on-a-private-draft"],
      ["Shared", "New draft", "contains", "Correction", "Reproduce the bug and review a corrective change so teammates keep their existing history.", "the-change-already-reached-a-shared-view"],
    ],
  },
  "reduce-ai-agent-rework": {
    title: "How much context does the agent need?",
    steps: [
      ["Start", "File path", "narrows", "Search", "Start with the affected path and retrieve the decision that governs it.", "what-context-should-the-agent-retrieve-first"],
      ["Expand", "Changed API", "leads to", "Callers", "Inspect related symbols when the local evidence cannot answer the question.", "how-can-drift-be-detected-early"],
      ["Remember", "Decision", "becomes", "Memory", "Save the verified constraint with its source so a later session can check it.", "how-should-reusable-learning-be-retained"],
    ],
  },
  "attestations": {
    title: "How much did one session cost?",
    steps: [
      ["Coverage", "One session", "covers", "3 changes", "Check the change IDs listed in the attestation before assigning spend to a task.", "what-is-an-attestation"],
      ["Cost", "3 turns", "total", "$0.15", "In this example the turns cost $0.04, $0.06, and $0.05. Count the session total once.", "what-is-an-attestation"],
      ["Outcome", "Changes", "support", "Task", "Check which changes contributed to accepted work. Flag shared sessions when costs cannot be separated.", "how-much-did-the-shipping-fix-cost"],
    ],
  },
  "measure-rework": {
    title: "Compare two groups of accepted tasks",
    steps: [
      ["Before", "5 corrections", "out of 20", "25%", "Five of the first 20 accepted tasks needed a correction within 14 days.", "compare-equivalent-work"],
      ["After", "3 corrections", "out of 20", "15%", "Three of the next 20 tasks needed a correction over the same follow-up period.", "compare-equivalent-work"],
      ["Compare", "25%", "fell to", "15%", "The example shows a drop of 10 percentage points. Check task mix and test coverage before attributing it to the agent.", "connect-cost-to-the-result"],
    ],
  },
  "train-tracks-demo": {
    title: "Trace the Train Tracks feature",
    steps: [
      ["Build", "Local project", "contains", "Solver", "Build the example in a fresh directory and check the initial repository state.", "1-build-the-demo-project"],
      ["Trace", "Change", "links to", "Session", "Inspect the session evidence behind the solver and follow the recorded work to its goal.", "7-the-session-what-the-agent-actually-did"],
      ["Share", "Draft", "enters", "dev", "Inspect the proposed changes before inserting the draft into the local shared view.", "10-the-view-lifecycle-review-insert-switch-delete"],
    ],
  },
} satisfies Record<string, {title: string; steps: Step[]}>;

export function Scenario({topic}: {topic: keyof typeof examples}) {
  const [selected, select] = useState(0);
  const {title, steps} = examples[topic];
  const [label, from, relation, to, explanation, section] = steps[selected];
  return (
    <div className={styles.lab}>
      <strong>{title}</strong>
      <div className={styles.controls}>
        {steps.map(([name], i) =>
          <button key={name} type="button" aria-pressed={selected === i}
            onClick={() => select(i)}>{name}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <svg className={styles.overlap} viewBox="0 0 390 90" role="img"
          aria-label={`${from} ${relation} ${to}`}>
          <g fontSize="12">
            <rect x="9" y="19" width="122" height="52" fill="#22222d" stroke="#666572"/>
            <rect x="259" y="19" width="122" height="52" fill="#342033" stroke="#ff80b9"/>
            <text x="70" y="49" fontWeight="bold">{from}</text>
            <text x="195" y="36" fill="#ff80b9">{relation}</text>
            <path d="M131 47 H258 M250 41 L258 47 L250 53" fill="none" stroke="#ff80b9" strokeWidth="1.5"/>
            <text x="320" y="49" fill="#ff9ac9" fontWeight="bold">{to}</text>
          </g>
        </svg>
        <div className={styles.result}>{explanation}</div>
        <a href={`#${section}`} aria-label={`Jump to the walkthrough for ${label}`}>Jump to this step ↓</a>
      </div>
    </div>
  );
}

const groups = [
  ['Plan', 'plan-and-coordinate', 'Capture intent, hand off context, or coordinate parallel agents.'],
  ['Trace', 'trace-agent-work', 'Follow an edit to the session, turn, and evidence that explain it.'],
  ['Review', 'review-and-approve', 'Check affected callers, inspect a draft, and decide what to approve.'],
  ['Improve', 'fix-mistakes-and-measure-outcomes', 'Diagnose a regression, undo an edit, or measure cost and rework.'],
  ['Demo', 'worked-example', 'Build the Train Tracks solver and follow one feature from intent to insertion.'],
];

export function ScenarioFinder() {
  const [selected, select] = useState(0);
  const [label, section, description] = groups[selected];
  return (
    <div className={styles.lab}>
      <strong>What are you working on?</strong>
      <div className={styles.controls}>
        {groups.map(([name], i) =>
          <button type="button" key={name} aria-pressed={selected === i}
            onClick={() => select(i)}>{name}</button>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.result}>{description}</div>
        <a href={`#${section}`} aria-label={`Jump to ${label}`}>See {label === 'Demo' ? 'the worked example' : 'questions'} ↓</a>
      </div>
    </div>
  );
}
