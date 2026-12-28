---
sidebar_position: 4
title: Atomic Vault
description: Follow a prompt through an intent, acceptance criteria, tasks, agent execution, a recorded change, and the knowledge a future agent can reuse.
---

import {CriterionTrace, ChangeKnowledge} from '@site/src/components/PatchStory/GettingStarted';

# Atomic Vault

<a className="cheatsheet-download" href="/workflows/atomic-change-workflow-letter.pdf" download="atomic-change-workflow-letter.pdf">
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
  </svg>
  <span>Download the Atomic workflow cheat sheet <small>PDF · 1 page</small></span>
</a>

Why does pressing Tab on the last tile of a game board leave you on the same row? An agent working on keyboard navigation might see that behavior as a bug. The person who asked for the board considers it a requirement.

**Atomic Vault builds a knowledge graph around each change.** A future agent can follow the change back to the intent, find the rule that explains the behavior, and see which other tasks share that rule.

In [AI Agent Workflows](/getting-started/ai-agent-workflows), you followed an edit from a draft to a shared view. Here we'll open one real change, then [try the workflow in shop](#try-it-in-shop).

## From a prompt to an intent

A developer asked an agent to start small on a Wordle project. The first increment was a five-by-five board. Here's a condensed version of the request and the behavior captured in the plan.

> Start with an empty board. Let me click a tile, move with Tab, and type a letter. Keep each guess on one row.

The prompt starts the conversation. The **intent** gives the work a stable identity and defines what a reviewer can check. In this session the agent created `WORD::continuouslee::1`, a feature intent titled **Create Wordle 5x5 game board**.

| Part of the intent | What it means for this change |
| --- | --- |
| Scope in | Build the board in HTML, CSS, and JavaScript. Support clicks, Tab, and typing. |
| Scope out | Leave submission, scoring, dictionary checks, and win or loss handling for later. |
| Constraint | Each guess occupies one row. Neither Tab nor typing can move into the next guess. |
| Acceptance criterion | Describe an outcome someone can observe, such as where focus lands after pressing Tab. |
| Task | Name the work, the criteria it satisfies, and the files it expects to touch. |

A reviewer who sees no scoring logic can now tell that the agent stayed in scope. A reviewer who sees Tab jump to the next row has found a defect.

## Follow one rule through the code

The intent has four acceptance criteria and four tasks. Select a behavior to see the links stored in the graph. The checks are suggestions for a reviewer.

<CriterionTrace />

Three tasks touch `app.js`. File history alone leaves you guessing which behavior an edit was meant to deliver. The task's `satisfies` link identifies the criterion. Its `touches` links identify the planned files. The recorded change independently lists the files it actually modified through `modifiesFile`.

**Try Tab, then Typing.** Both tasks depend on the same row boundary. One memory cites both criteria. That connection matters when a later agent adds an on-screen keyboard.

## How the intent reaches the change

An agent following the Atomic workflow checks existing intents and relevant memories, inspects the repository, and drafts the plan **before editing code**. The CLI creates the scaffold. The agent or developer supplies the reasoning, scope, tasks, and checks.

The agent then starts work on that intent in its active session. Atomic binds the intent to the turn. When the turn ends, the integration records the edits with the plan identifier and execution evidence. That gives you two ways into the same work.

<ChangeKnowledge />

Start at the **intent** to ask which change implemented it. Start at **change** `IPWAR2EYCKIO` to ask why it exists. Both paths lead to turn 0 of the Cursor session. The turn and change reference the same [provenance graph](/concepts/provenance-and-evidence).

### Why three counts describe two changes

The detailed graph for this intent opens with the following summary.

```text
Intent WORD::continuouslee::1 — Create Wordle 5x5 game board [needs-review]
38 nodes · 1 implementing · 1 recording · 1 dependency-only
```

| Role | Change | How Atomic knows |
| --- | --- | --- |
| Implementing | `IPWAR2EYCKIO` | The change explicitly identifies the intent it implements. |
| Recording | `IPWAR2EYCKIO` | The same change recorded the intent file at its stored Vault path. |
| Dependency-only | `UWIQCRRDHYG5` | The board change depends on this earlier change, which initialized Vault. |

The first two rows name the same change. The third explains why **Initialize vault** appears in the [dependency closure](/concepts/graph-model-explained). It contributed no board implementation.

<details>
<summary>What are the 38 nodes?</summary>

| Group | Count | Contents |
| --- | ---: | --- |
| Plan | 12 | One intent, four tasks, four criteria, two scope entries, one constraint |
| Recorded work | 15 | Two changes, the intent artifact, twelve other files |
| Execution | 6 | Three identities, one session, one managed turn, one provenance graph |
| Context | 5 | Two views, two memories, one finding |

The board change modified nine files. Three hold the implementation, one holds the intent, two hold memories, and three hold attestations. Vault initialization supplied another four files. The graph displays the selected intent artifact separately, leaving twelve entries under **Files**.

The snapshot identifies the graph result. Its relationships come from stored facts and the dependency closure. Atomic does not infer implementation from similar code or a shared filename.

</details>

### Why all four criteria can be met and still need review

The tasks say `done`. The criteria say `met`. The intent says `needs-review`. The graph also reports `MissingAttestation` against `IPWAR2EYCKIO`.

These facts answer different questions.

| Question | What the snapshot tells you |
| --- | --- |
| Did the author report the outcomes as met? | Yes. A reviewer can inspect the evidence and repeat the boundary checks. |
| Was an intent attestation recorded? | Yes. The change includes the signed intent artifact. Verify it against the current definition. |
| Is there an attestation covering the change? | At this snapshot, Atomic found none registered locally. The session was still active. |
| Has someone approved the work? | The intent is awaiting review. A signature on the plan alone cannot establish approval. |

For a finding like this, inspect the [session attestations](/agents/attestations) again after the session ends. Check coverage for the specific change before drawing a conclusion. The snapshot alone cannot tell you what happened later.

## Try it in shop

Return to the `shop` repository from [Your First Repository](/getting-started/first-repository). Start on a clean `dev` view. A new `atomic init` already initializes Vault. For an older repository without Vault, run `atomic vault init` once.

### 1. Give your agent a bounded request

Open a fresh session with your [Atomic integration](/getting-started/ai-agent-workflows). Send this prompt.

> Use the Atomic workflow. Check existing intents and memories first. Document our demo shipping policy in README.md so shoppers know when shipping is free. Orders of $50 or more ship free. Keep the Shop heading and description. Leave checkout code alone. Bind the intent before editing, check the result, and leave it ready for review.

The following steps explain what to look for in the agent's work. **Let the agent run the authoring commands once.** Running them again yourself can create a second intent.

### 2. Find existing knowledge

```bash
atomic intent list
atomic vault context "free shipping"
atomic vault context --files README.md
```

The first command checks for work already in progress. The next two look for reusable memories by topic and by file. A new project may have no matches. If an existing intent covers the request, reuse it.

### 3. Inspect the plan

When the work is new, the agent creates a feature intent.

```bash
atomic intent new "Show the free shipping threshold" --kind feature
```

In a fresh example repository this returned `SHOP::alice::1` and a file under `.vault/intents/<UID>/intent.md`. Use the key from your own `atomic intent list` throughout. The UID keeps the entry identifiable even if the title changes.

Before editing, the agent turns the request into a plan that includes **how it will check its work**.

| Part of the plan | What the agent writes |
| --- | --- |
| Why | Shoppers need to know whether their order qualifies for free shipping. |
| Acceptance criterion | The README makes clear that an order of exactly $50 qualifies for free shipping and a $49.99 order does not. |
| Task | Add the shipping rule below the shop description in `README.md`. |
| Review method | Read the edited sentence as a shopper with each order total. Compare both answers with the requested policy. Check the diff for changes to the heading, description, or checkout code. |

The task starts as `open` and the criterion as `unmet`. The agent needs to inspect the edit before it can report a result.

<details>
<summary>How Markdown becomes queryable knowledge</summary>

1. **Author.** A person or agent edits the directives in `intent.md`. A file reference uses the exact repository-relative path.
2. **Synchronize.** `atomic vault sync` imports the edits. Atomic represents the intent, tasks, and criteria as typed JSON-LD with stable identifiers. A task's `satisfies` field links it to the criterion. The generated scaffold calls this field `criteria`. Both names create the same link.
3. **Inspect.** `atomic intent show` renders the plan. `atomic intent graph` follows the relationships into recorded work, dependencies, and evidence as they become available.

Sync after each batch of direct Markdown edits. If a fresh edit seems to be missing from the graph, check that the sync succeeded and that you are on the right draft.

</details>

### 4. Bind the plan before editing

The agent runs these commands in the active turn. The examples use `SHOP::alice::1`.

```bash
atomic vault sync
atomic intent update SHOP::alice::1 --status in_progress
```

The integration supplies `ATOMIC_SESSION_ID` or the agent passes the active ID with `--session-id`. Atomic uses that session to bind the plan to the turn. A separate terminal without the session ID can update the status without making that link.

This distinction is visible in the graph. In a local test, recording the signed intent and README together outside an agent session yielded **0 implementing, 1 recording**. The board example above has **1 implementing, 1 recording** because the change also identifies its plan.

### 5. Complete, validate, and attest {#step-5-complete-validate-and-attest}

Suppose the agent writes “Orders over $50 ship free.” The sentence contains the right number, but a shopper with exactly $50 in their cart would conclude they have to pay for shipping. The agent keeps the criterion `unmet`, changes the wording to “Orders of $50 or more ship free,” and repeats the check.

| What the agent reviewed | What it found after the correction |
| --- | --- |
| Would a $49.99 order qualify? | No. The order is below the stated minimum. |
| Would a $50 order qualify? | Yes. “$50 or more” includes exactly $50. |
| Did the edit stay in scope? | The diff adds one sentence below the description. The heading, description, and checkout code are unchanged. |

This check verifies the wording in the README. Testing the checkout calculation would require a separate check against running code.

<details>
<summary>See how the agent records the review in intent.md</summary>

The agent marks the task `done` and the criterion `met`. The `evidence` field records the check and its result. This excerpt uses the generated IDs from the example repository.

```text
:::why
Shoppers need to know whether their order qualifies for free shipping.
:::

:::acceptance-criterion{#01MAY33KACHEKBZBT7PXWC1SR1-ac-1 status=met verifiedBy="README review" evidence="Read the revised rule against two totals. $49.99 falls below the minimum and exactly $50 qualifies. The diff only adds the shipping sentence below the description."}
README.md says that orders of $50 or more ship free.
:::

:::task{#01MAY33KACHEKBZBT7PXWC1SR1-1 status=done satisfies=01MAY33KACHEKBZBT7PXWC1SR1-ac-1}
Document the shipping rule below the shop description.
::file-ref{path=README.md}
:::
```

</details>

Once the checks pass, the agent syncs the final edits, requests review, and signs the intent with the configured identity.

```bash
atomic vault sync
atomic intent update SHOP::alice::1 --status needs-review
atomic intent attest SHOP::alice::1
atomic intent validate SHOP::alice::1
atomic intent verify SHOP::alice::1
```

**Validate** checks structure, references, and required evidence. **Verify** checks the signed definition against its identity and content. If the definition changes, sync, inspect, and attest it again. A reviewer still needs to read the words and check the result.

### 6. Open your change graph

After the turn finishes, stay on the agent's draft. Run these read-only commands yourself, substituting the key from your project.

```bash
atomic intent list
atomic intent show SHOP::alice::1
atomic intent graph SHOP::alice::1 --details
```

For an interactive graph in your browser, run the following command.

```bash
atomic intent graph SHOP::alice::1 --html
```

Find the implementing change. Follow the task to `README.md` and compare the planned files with the actual edits. Check the managed turn for the same intent and change. If you only see a recording change, check the session binding before crediting the implementation.

Use the [draft review walkthrough](/getting-started/ai-agent-workflows#4-review-the-draft) to inspect the diff and [publish an evaluation](/guides/publish-evaluated-review) when required. Review, insertion, and push are separate decisions.

## What the next agent can learn

Imagine the next prompt is “Add a shipping calculator.” The original README task is finished. The fact that **exactly $50 qualifies** still matters.

A **memory** preserves a decision, lesson, constraint, preference, or piece of context that future work can use. Link it to its source with `--derived-from` so another agent can inspect the original criterion. In the board example, the shared memory leads back to both keyboard behaviors. In Shop, link the memory to **both the intent and the criterion**. The intent brings the memory into the intent graph. The criterion identifies the exact rule that led to it.

<details>
<summary>How the agent saves the shipping rule</summary>

If the rule is worth retaining and no existing memory covers it, the agent can save it during the turn. Use the UID from the intent file and the criterion ID shown under `Satisfies` in `atomic intent show`. This example uses the first generated criterion.

```bash
INTENT_UID=01MAY33KACHEKBZBT7PXWC1SR1
atomic memory new --kind constraint \
  --text 'Orders of exactly $50 qualify for free shipping.' \
  --derived-from "urn:atomic:intent:${INTENT_UID},urn:atomic:ac:${INTENT_UID}-ac-1"
```

Replace the sample memory ID with the ID returned by that command.

```bash
MEMORY_ID=01may392ays2f60kkch3pz53m7
atomic memory attest "$MEMORY_ID"
atomic memory validate "$MEMORY_ID"
atomic memory verify "$MEMORY_ID"
```

Reopen the detailed intent graph. Under **Memory**, look for two `prov:wasDerivedFrom` links. One points to the intent and the other to AC-1.

</details>

A future session can look for that knowledge by topic or seed the search with the original intent.

```bash
atomic vault context "shipping calculator"
atomic vault context --intent SHOP::alice::1
```

If the agent saved a relevant memory, inspect its origin before relying on it. The next intent can cite the memory with `--informed-by`. That gives a reviewer a path from a new implementation back to the earlier decision that shaped it.

See the [intent](/commands/intent), [memory](/commands/memory), and [Vault](/commands/vault) references for authoring options.

**Next:** [Querying the Graph](/getting-started/querying-the-graph)
