---
sidebar_position: 4
title: Atomic Vault
description: Author, validate, sign, query, and independently review intents and durable memories with Atomic Vault.
keywords:
  - Atomic Vault
  - intent-driven development
  - AI agent memory
  - AI code review
  - software provenance
  - SHACL validation
  - signed attestations
---

# Atomic Vault

Atomic Vault is the repository-native system for recording **why work exists**, **what must be true before it is done**, **what the project learned**, and **who independently reviewed the resulting change**.

Vault entries are more than Markdown notes: they are authored in readable Markdown, lifted into typed canonical JSON-LD, checked by a closed-world gate, signed with Atomic identities, projected into the knowledge graph, and recorded with the code they explain.

```mermaid
flowchart TD
    P[Prompt] --> I[Work intent]
    M[Relevant memories] --> I
    I --> AC[Acceptance criteria]
    I --> T[Tasks]
    T -->|SATISFIES| AC
    T -->|TOUCHES| F[Repository file]
    C[Recorded change] -->|MODIFIES| F
    C --> PV[Execution provenance]
    AC --> NM[New memory]
    I --> R[Independent review intent]
    R --> V[Verification records]
    V --> VM[Reviewed view Merkle]
    R --> TR[Triage decision]
```

The result is a chain you can traverse in either direction:

```text
prompt → intent → criterion → task → file ← change → review → promotion
                         └──────────────→ memory → future intent
```

## What the Vault is for

Vault gives different project facts different durable types:

| Vault object | Purpose | Command |
|---|---|---|
| **Goal** | A focused work session that can group one or more intents. | `atomic vault goal start` |
| **Intent** | A unit of work: why it matters, the acceptance bar, tasks, scope, and constraints. | `atomic intent` |
| **Acceptance criterion** | A checkable outcome that defines what `done` means. | `atomic intent` |
| **Task** | An ordered work item that satisfies criteria and names the files it expects to touch. | `atomic intent` |
| **Memory** | Durable knowledge learned from work: a decision, lesson, constraint, preference, or context. | `atomic memory` |
| **Attestation** | A signed canonical snapshot proving which identity asserted an intent or memory and whether it has changed. | `atomic intent attest` / `atomic memory attest` |
| **Review intent** | An independent, signed judgment about whether another intent's changes genuinely satisfy their criteria. | `atomic intent new --review` |
| **Review report / decision** | Recorded-source findings and criteria; an optional signed evaluation retains explicitly accepted degradation for an exact source-to-target insertion. | `atomic review`, `atomic review publish` |

The Vault complements the change graph rather than replacing it. Source changes still live in Atomic's content-addressed graph. Vault gives those changes typed reasons, proof obligations, durable learning, and review authority.

## The three layers

Atomic keeps authoring, canonical data, and presentation separate:

```mermaid
flowchart LR
    subgraph L1["Layer 1 · Authoring surface"]
        MD[Directive Markdown in .vault/]
    end
    subgraph L2["Layer 2 · Canonical form"]
        J[Canonical JSON-LD]
    end
    subgraph L3["Layer 3 · Read-time projections"]
        KG[Knowledge graph]
        OUT[CLI, HTML, JSON, and agent context]
    end
    MD -->|lift| J
    J -->|gate| G[Conformance report]
    J -->|project| KG
    J -->|attest| S[Signed tracked attestation]
    KG --> OUT
```

### 1. Authoring surface

People and agents edit directive-based Markdown under `.vault/`:

```text
.vault/
├── intents/<uid>/intent.md
├── memory/<uid>.md
├── attestations/<intent-or-memory>/attested.md
└── goals/...
```

The prose remains readable, but directive names and attributes carry the typed structure.

### 2. Canonical form

Atomic lifts the Markdown into canonical JSON-LD. Stable `@id` values identify intents, criteria, tasks, memories, and references. The canonical form is what Atomic hashes, signs, validates, and projects into the knowledge graph.

### 3. Read-time projections

`atomic intent show`, `atomic memory show`, graph queries, review JSON, and the review HTML report are projections of canonical facts. A projection can be regenerated; signed facts, attested review decisions, and content-addressed changes are the durable record.

## The Vault workflow

A complete unit of work follows this lifecycle:

```mermaid
flowchart TD
    A[Research existing context] --> B[Create one work intent]
    B --> C[Fill why, criteria, tasks, scope, constraints]
    C --> D[Sync Vault]
    D --> E[Implement while provenance is recorded]
    E --> F[Run checks and add evidence]
    F --> G[Mark criteria met and tasks done]
    G --> H[Grant done, validate, and attest]
    H --> I[Record durable memories]
    I --> J[Review and evaluate]
    J --> K[Independent review intent]
    K --> L[Promote or remediate]
```

Before the first workflow, initialize Vault. `atomic init` initializes Vault for new repositories. To add Vault to an existing Atomic repository, run:

```bash
atomic vault init
```

Vault commands operate on the repository's indexed Vault state. The `.vault/` tree is the editable, materialized authoring surface, and the synchronization direction is explicit:

```text
.vault Markdown -- atomic vault sync --> repository Vault state
repository Vault state -- atomic vault materialize --> .vault Markdown
```

After editing anything under `.vault/`, synchronize before running commands that read the stored canonical entry:

```bash
atomic vault sync
```

To restore materialized files from the stored Vault state:

```bash
atomic vault materialize

# Or materialize one Vault path
atomic vault materialize --path intents/<uid>/intent.md
```

### Step 1: Research before authoring

Check for existing work and retrieve relevant project knowledge before creating a duplicate intent:

```bash
atomic intent list
atomic vault context "token rotation"
atomic vault context --files src/auth/login.rs
```

You can seed context retrieval from an existing intent:

```bash
atomic vault context --intent AUTH::alice::12
```

`atomic vault context` ranks relevant memories and returns a bounded, prompt-ready block. Use `--format json` for tools or `--candidates-only` to inspect ranking without loading memory bodies.

### Step 2: Create one intent for the unit of work

```bash
atomic intent new "Reject expired refresh tokens" --kind bug
```

Kinds come from a closed vocabulary:

| Kind | Use for |
|---|---|
| `feature` | New product or platform capability. |
| `bug` | A correction to behavior that should already work. |
| `chore` | Maintenance without a product behavior change. |
| `review` | Independent judgment of another intent. |
| `remediation` | Follow-up work that corrects already-promoted behavior. |

The command prints a human key, UID, and path under `.vault/intents/`. Replace every scaffold stub in that file before coding:

```text
:::why
Expired refresh tokens currently reach the session-creation path, allowing a
credential beyond its declared lifetime to create a new session.
:::

:::acceptance-criterion{#<UID>-ac-1 status=unmet requiredKinds=unit,integration}
An expired refresh token is rejected before session creation, while a valid
refresh token still creates a session.
:::

:::task{#<UID>-1 status=open criteria=<UID>-ac-1}
Reject expired tokens in the refresh-token validation path and cover both the
expired and valid cases.
::file-ref{path=src/auth/refresh.rs}
::file-ref{path=tests/refresh_tokens.rs}
:::

:::scope-in
Refresh-token lifetime validation and its tests.
:::

:::scope-out
Access-token validation, token storage, and user-session expiration policy.
:::

:::constraint
Preserve the existing error type returned for invalid refresh credentials.
:::
```

The directives become graph nodes and edges:

```text
intent ──HAS_ACCEPTANCE_CRITERION──→ criterion
intent ──HAS_TASK──────────────────→ task
task   ──SATISFIES─────────────────→ criterion
task   ──TOUCHES───────────────────→ file:src/auth/refresh.rs
intent ──HAS_SCOPE_IN / OUT────────→ scope items
intent ──HAS_CONSTRAINT────────────→ constraint
```

The `::file-ref` path must be the exact repository-relative path. Triage joins a task's `TOUCHES` edge with a change's `MODIFIES` edge through that shared file node.

:::warning Use exact repository-relative paths
**Symptom:** `ORPHAN_CHANGE` says no intent covers a modified file.

**Fix:** make `::file-ref{path=...}` exactly match the repository-relative path reported by review, including case.
:::

Then synchronize and move the intent into progress:

```bash
atomic vault sync
atomic intent update <INTENT> --status in_progress
atomic vault sync
```

:::warning Sync after every `.vault/` edit
**Symptom:** `show`, `validate`, or `attest` displays an earlier version of your entry.

**Fix:** run `atomic vault sync` after editing anything under `.vault/` and before any command that reads the repository's Vault state; otherwise those commands see the previous version rather than your current file.
:::

### Step 3: Synchronize and start work

With the intent synchronized and `in_progress`, open a goal: a focused work session that can group one or more intents:

```bash
atomic vault goal start --name refresh-token-hardening --intent <INTENT>

# Group additional intents into the same session
atomic intent link <INTENT> --goal refresh-token-hardening
```

Useful goal commands throughout the session:

```bash
atomic vault goal list
atomic vault goal show <NAME>
atomic vault goal stop --promote   # or --discard
atomic vault goal resume refresh-token-hardening
```

Intent statuses are closed values: `backlog`, `todo`, `in_progress`, `done`, and `icebox`.

When an Atomic agent integration is active, the session view and turn recording are automatic. The prompt becomes a goal in the provenance graph; reads, edits, commands, checks, decisions, and the final patch proposal become typed activity nodes. Do not manually record over an integration-managed turn.

With an installed [agent integration](./ai-agent-workflows.md), Atomic also manages session views and records turns automatically:

- Session start creates an isolated draft view.
- The user prompt becomes a goal node.
- Tool activity becomes typed provenance.
- Turn end records source and Vault changes together.
- Session end returns to the original view.

The integration's workflow instructions can require one conforming, attested intent per unit of work and durable memories at turn end. Humans can use the same commands manually.

### Step 4: Verify each criterion

A criterion may declare the checks required before `status=met`:

```text
requiredKinds=unit,integration
```

Allowed verification kinds are:

- `unit`
- `integration`
- `e2e`
- `runtime`
- `manual`

After running a check, add a verification record to the matching criterion:

```text
::verification{kind=unit outcome=pass scope=ac
  observation="cargo test refresh_token_rejects_expired passed"}
```

Verification outcomes are closed to `pass` or `fail`. Scope is either `ac` for one acceptance criterion or `view` for a whole-view baseline.

For review evidence, also pin the observation to the exact view state:

```text
::verification{kind=e2e outcome=pass scope=ac
  observedAtMerkle=<TRIAGE_VIEW_MERKLE>
  observation="The expired-token request returned 401 and created no session"}
```

The gate does not decide whether prose is persuasive. It checks the structural claim: when a criterion requires `unit` and `integration`, the latest record of each required kind must pass before a stored `met` status conforms.

### Step 5: Complete, validate, and attest

After the implementation and checks hold:

1. Change task statuses from `open` to `done`.
2. Change satisfied criteria from `unmet` to `met`.
3. Add verifier, evidence, or the required verification records.
4. Synchronize.
5. Request `done`, validate, and attest.

```bash
atomic vault sync
atomic intent update <INTENT> --status done
atomic vault sync
atomic intent validate <INTENT>
atomic intent attest <INTENT>
atomic intent verify <INTENT>
```

Before attestation, `validate` can report the fillable `attributedTo` and `proof` violations. `atomic intent attest` refuses every non-fillable violation, fills authorship from the signing identity, signs the canonical node, re-runs the gate, self-verifies the proof, and writes a tracked attestation entry.

:::warning Attest only after the final definition edit
**Symptom:** `atomic intent verify` reports a stale attestation.

**Fix:** finish edits, synchronize, grant the final status, and attest again.
:::

After attestation:

```bash
atomic intent list
```

A completed intent should show `done`, a fresh attestation, and a valid signature for the resolving identity.

:::info Attestations and freshness
An attestation contains canonical JSON-LD with:

- The node's stable `@id` and `@type`.
- `attributedTo`, a `did:atomic:` identity.
- A BLAKE3 `contentHash`.
- An `eddsa-jcs-2022` Data Integrity proof.
- The verification method used to check the Ed25519 signature.

```bash
atomic intent attest <INTENT> --identity alice-work
atomic intent verify <INTENT> --identity alice-work
```

Attestation is additive: the authored intent remains its own entry, while the signed canonical node is stored as a tracked attestation entry and recorded with normal repository changes.

If the source intent changes after signing, the attestation becomes **stale**:

```text
the attestation for <INTENT> is stale
(the intent changed since it was signed)
```

A stale signature is not approval of the current bytes. Re-grant the completed state when needed, then attest the current intent again.
:::

#### The conformance gate

Atomic currently implements the documented SHACL-style, closed-world shape semantics directly in Rust. A general Turtle-backed SHACL evaluator is a later implementation milestone; the gate behavior is already enforced by the CLI.

The gate checks structure and referential integrity, not whether the prose is wise:

| Shape | Enforces |
|---|---|
| Intent | Known status and kind, a non-empty `why`, author DID and proof, and scope-out when scope-in is declared. |
| Review | A `kind=review` intent must declare at least one `reviews` edge; non-review intents cannot carry one. |
| Acceptance criterion | Known status; a met criterion must have evidence or all required verification kinds passing. |
| Task | Known task status and every `SATISFIES` target must be a criterion declared by the same intent. |
| Memory | Known memory kind and status, non-empty text, author DID, and proof. |

A malformed graph receives a `ValidationReport` with the focus node, shape, property path, and message. The gate never silently fixes a load-bearing fact.

:::note Presence is enforced; content is judged in review
The gate can require a reason, evidence record, or review edge. It does not claim the reason is good or that an observation proves the criterion. That content judgment belongs to the independent reviewer.
:::

:::warning Gate conformance is not code approval
**Symptom:** every field is present, but nobody has judged whether the evidence proves the criterion.

**Fix:** use an independent review intent. The gate checks structure; reviewers judge meaning.
:::

### Step 6: Review before promoting

In Atomic, code already exists in the canonical graph while it is being reviewed. Review decides which change references may be inserted from a draft view into a target view and whether the intents behind those changes are genuinely satisfied.

Review does not apply a diff. It inspects existing recorded state; publication
attests the responsible user's evaluation without executing an agent or LLM.

**1. Compute the candidate set:**

```bash
atomic insert preview feature-auth --to dev
```

This reports changes present in the feature view but absent from the target, plus any dependency-closure additions that would travel with them.

**2. Inspect the native review report:**

```bash
atomic review --from feature-auth --to dev
```

Useful renderings include:

```bash
# Complete machine-readable report
atomic review --from feature-auth --to dev --json

# Self-contained interactive report
atomic review --from feature-auth --to dev --html

# Write HTML without opening a browser
atomic review --from feature-auth --to dev \
  --html --output /path/outside/repository/review.html --no-open
```

From is the draft/source, To is the shared/destination, like a pull request.
Measurements compare target-before with source-after. The report pins both
effective recorded states and memberships, inspects complete endpoint corpora,
and exposes anti-slop, conformance, and blast-radius/risk evidence. Conformance
groups the source view's explicitly assigned intents and criteria, including
unlinked intents and intents without criteria. Assignment is not proof of
change governance or independent acceptance. Unknowns and coverage gaps are not
passing checks. Review does not execute your tests or a model.

**3. Investigate the actual changes:**

A conforming intent is not proof that the code is good. Inspect each candidate and run the checks required by its criteria:

```bash
atomic change <HASH>
atomic diff -c <HASH> --word-diff
atomic vault query search <HASH>
```

Review correctness, security, error handling, concurrency, tests, performance, scope, and the intent's constraints. The report checks linkage and evidence structure; the reviewer judges content.

**4. Retain an explicit evaluation and accepted risks:**

```bash
REPORT_DIR=$(mktemp -d "${TMPDIR:-/tmp}/atomic-review.XXXXXX")
atomic review publish --from feature-auth --to dev \
  --dry-run --json > "$REPORT_DIR/review-plan.json"
```

Inspect its full `report` and `issues`. Fill `evaluation_template`: evaluate all
three passes with rationales; use `ready` only without outstanding evidence,
`accepted_degradation` with every exact issue ID and its rationale, or `not_ready`
to record refusal. Do not change digests, hide findings, or accept risk merely to
satisfy a command. `--yes` alone cannot supply an evaluation.

```bash
# Only after a responsible user has filled the evaluation:
atomic review publish --from feature-auth --to dev \
  --evaluation "$REPORT_DIR/review-plan.json" --identity reviewer --yes --json \
  > "$REPORT_DIR/attested-review.json"
atomic review publish inspect
```

Use an existing local signing identity trusted by repository policy. No new key,
agent, runner, delegation, or provider configuration is required. The decision is
retained immutably in the vault database without dirtying the working copy.
Evidence readiness remains `not_ready` if shortcomings exist, even when the user
accepts insertion risk. Integrity/provenance failures are not waivable code debt.
See [publication](/commands/review#publication) for evaluation fields, attested
HTML exports, and explicit supersession.

**5. Preserve independent review separately when required:**

The reviewer does not edit the work author's intent. The reviewer creates and signs a new review intent under a different identity:

```bash
atomic intent new "Review expired refresh-token rejection" \
  --review urn:atomic:intent:<WORK_UID>
```

:::warning Use the canonical URN in `reviews`
**Symptom:** a review intent exists, but its `reviews` link does not reach the work intent.

**Fix:** target the canonical URN `urn:atomic:intent:<UID>`; a bare UID is not the same graph identity. Then synchronize, re-grant `done` if reviewable substance changed, and re-attest.
:::

A review intent has `kind: review` and a canonical `reviews` edge:

```text
:::ref{to=urn:atomic:intent:<WORK_UID> edge=reviews}
:::
```

Its acceptance criteria form the review checklist. Record passing or failing
verification against the actual source Merkle in `view_comparison.after.state`:

```text
:::acceptance-criterion{#<REVIEW_UID>-ac-1 status=met requiredKinds=integration}
Expired refresh tokens produce no session side effect.
::verification{kind=integration outcome=pass scope=ac
  observedAtMerkle=<REVIEWED_SOURCE_MERKLE>
  observation="The integration test returned 401 and the session count was unchanged"}
:::
```

Complete and sign the review with the reviewer's identity:

```bash
atomic vault sync
atomic intent update <REVIEW_INTENT> --status done
atomic vault sync
atomic intent validate <REVIEW_INTENT>
atomic intent attest <REVIEW_INTENT> --identity reviewer
atomic intent verify <REVIEW_INTENT> --identity reviewer
```

Independent review intents and native accepted-risk decisions are different
claims. Native publication never fabricates reviewer independence or original
session capture. Advanced retrospective `review publish prepare/sign/record`
retains its separate review-intent and authority requirements. If you update
intent context after publication, regenerate and evaluate the native review again.

**6. Recheck the exact pair and insert separately:**

```bash
atomic review --from feature-auth --to dev --json
atomic insert preview feature-auth --to dev
atomic view switch dev
atomic insert view feature-auth --to dev
```

Matching insertion revalidates the retained decision's scope, full evaluation,
signer trust, and current intent context under the evidence boundary.
Stale/tampered/untrusted or explicitly not-ready decisions refuse insertion;
valid accepted degradation is surfaced and linked in insertion operation evidence.
Original provenance, dependency, conflict, and working-copy rules still apply.

#### Pre-promotion flaws and post-promotion remediation

Where a flaw is found determines how it should be represented:

**Before insertion:** leave the relevant review criterion unmet, fix the draft,
rerun the checks, and regenerate review. If a user knowingly accepts a remaining
shortcoming, retain its exact issue and rationale as accepted degradation instead
of marking the criterion met. No separate remediation intent is required merely
because the work has not yet been promoted.

**After insertion:** the change is already part of shared history. Create a new remediation intent that points to the original:

```text
:::ref{to=urn:atomic:intent:<ORIGINAL_UID> edge=remediates}
:::
```

Give the remediation a new acceptance criterion containing the check that would
have caught the flaw, and link it from the relevant review follow-up evidence.

### Step 7: Capture durable memory

Intents describe a unit of work. Memories preserve what should influence future work after that intent is finished.

Memory kinds are closed and intentionally specific:

| Kind | Record |
|---|---|
| `decision` | A chosen approach, its outcome, and why it was selected. |
| `lesson` | A corrective insight learned from failure or surprise. |
| `constraint` | A rule or limitation future work must respect. |
| `preference` | A durable tooling, style, or workflow preference. |
| `context` | Background that remains useful but is not one of the above. |

Create one memory per durable insight and link it to the most specific source:

```bash
atomic memory new --kind lesson \
  --text "Refresh expiry must be checked before session allocation; checking later leaves an orphaned session on rejection" \
  --derived-from urn:atomic:ac:<UID>-ac-1,urn:atomic:task:<UID>-1
```

Then synchronize, gate, sign, and verify it:

```bash
atomic vault sync
atomic memory validate <MEMORY_ID>
atomic memory attest <MEMORY_ID>
atomic memory verify <MEMORY_ID>
```

:::warning Do not record vague memories
**Symptom:** future context retrieval returns a restatement of the task rather than reusable knowledge.

**Fix:** record the decision, corrective lesson, constraint, preference, or context as a self-contained statement and link it to the most specific criterion or task that produced it.
:::

`derivedFrom` becomes a `prov:wasDerivedFrom` edge. Prefer the narrowest source available:

| Source | Canonical form |
|---|---|
| Acceptance criterion | `urn:atomic:ac:<UID>-ac-N` |
| Task | `urn:atomic:task:<UID>-N` |
| Todo | `urn:atomic:todo:<id>` |
| Intent fallback | `urn:atomic:intent:<UID>` |

The next unit of work can retrieve those memories directly:

```bash
atomic vault context --intent <NEW_INTENT>
atomic vault context --files src/auth/refresh.rs
```

This creates a feedback loop:

```text
memory → informs intent → motivates change → produces provenance
   ↑                                             │
   └──────────── review and learning ────────────┘
```

## Intent identity: four forms

An intent has several identifiers for different interfaces:

| Form | Example | Used for |
|---|---|---|
| Human key | `TRAI::lee::4` | CLI lookup and human conversation. |
| UID | `01KZE9KMFE9TGASXJRJTYYJ6X8` | Stable entry identity and directory name. |
| Canonical RDF identity | `urn:atomic:intent:01KZE9KMFE9TGASXJRJTYYJ6X8` | Typed references such as `reviews`, `remediates`, and `derivedFrom`. |
| Knowledge-graph node ID | `intent:01KZE9KMFE9TGASXJRJTYYJ6X8` | `atomic vault query neighbors` and graph traversal. |

Use the form expected by the interface. In particular, use a **canonical intent URN** when creating a review:

```bash
atomic intent new "Review route-derived clues" \
  --review urn:atomic:intent:01KZE9KMFE9TGASXJRJTYYJ6X8
```

A bare UID is not the same graph identity as `urn:atomic:intent:<UID>`.

## Query the Vault graph

Vault entries are projected alongside code entities, files, changes, views, and sessions. Query the graph instead of reconstructing relationships from filenames (`atomic vault query …` is a documented alias of the canonical `atomic query …` form used below):

```bash
# Discover an intent's exact graph node ID
atomic query search "expired refresh token"

# Traverse intent → criteria/tasks → files
atomic query neighbors intent:<UID> --depth 2

# See tasks and changes joined at one file node
atomic query neighbors file:src/auth/refresh.rs --depth 1

# Find memories and changes related to a concept
atomic query search "refresh expiry"
```

The critical code-to-intent join is:

```text
task ──TOUCHES──→ file:src/auth/refresh.rs ←──MODIFIES── change
```

This is how recorded task/file relationships establish intent coverage. A view
assignment alone is separate context. No issue number in a message is required.

See [Querying the Knowledge Graph](./querying-the-graph.md) for code search, entity extraction, callers, graph visualization, and structured query plans.

## Provenance

Vault records never stand alone: every intent, memory, attestation, and review is linked into the provenance graph that records how the work happened: prompts, goals, tool activity, decisions, and changes. Trace the causal history behind any recorded object:

```bash
atomic provenance trace <HASH>
```

Projections follow the W3C PROV model, and you can export a portable, signed provenance document:

```bash
atomic provenance show <HASH> --sign > provenance.signed.json
```

See [Provenance Graphs](/agents/provenance) for the model and the [`atomic provenance` command reference](/commands/provenance) for every option.

## Common mistakes at a glance

- **Editing `.vault/` without synchronizing**: `show`, `validate`, or `attest` shows an earlier version. Fix: run `atomic vault sync` (Step 2).
- **Attesting before the final definition edit**: `atomic intent verify` reports a stale attestation. Fix: finish edits, synchronize, grant the final status, and attest again (Step 5).
- **Using the wrong intent identity in `reviews`**: the link does not reach the work intent. Target `urn:atomic:intent:<UID>`, then synchronize and re-attest; regenerate any affected native publication evaluation (Step 6).
- **Using a partial file path**: `ORPHAN_CHANGE` says no intent covers a modified file. Fix: make `::file-ref{path=...}` exactly match the repository-relative path, including case (Step 2).
- **Treating gate conformance as code approval**: every field is present, but nobody has judged the evidence. Fix: use an independent review intent; the gate checks structure, reviewers judge meaning (Step 5).
- **Recording a vague memory**: context retrieval returns a restatement of the task. Fix: record a self-contained decision, lesson, constraint, preference, or context linked to the most specific criterion or task (Step 7).

## Next steps

- [`atomic intent` command reference](/commands/intent): complete intent syntax and options.
- [`atomic memory` command reference](/commands/memory): memory kinds, creation, signing, and retrieval.
- [`atomic provenance` command reference](/commands/provenance): trace, inspect, and export the provenance graph.
- [Querying the Knowledge Graph](./querying-the-graph.md): inspect Vault and code relationships.
- [AI Agent Workflows](./ai-agent-workflows.md): automatic session views, provenance, and recording.
- [Train Tracks Demo](./train-tracks-demo.md): explore intents, memories, changes, and review evidence in a live project.
- [Attestations](/agents/attestations): cryptographic identity, signatures, freshness, and verification.
- [Provenance Graphs](/agents/provenance): how prompts, tools, decisions, and changes form a causal ledger.
