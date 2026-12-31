---
title: "How do agents coordinate work with RPC, async sync, and server intents?"
description: "Walk through how AI agents inspect server-side intents to claim unblocked work, verify changes and check conflicts over Atomic RPC without pushing or pulling, sync asynchronously, and validate on Atomic Storage."
keywords:
  - Atomic RPC
  - async push pull
  - agent conflict checking
  - server-side intents
  - views.landed validation
  - multi-agent orchestration
sidebar_position: 11
---

import {Scenario} from '@site/src/components/PatchStory/Scenarios';

# How do agents coordinate work with RPC, async sync, and server intents?

Agents working against a shared Atomic Storage project do not need to lock a repository or pull the latest branch before every decision. They can query **server-side intents** to decide what work is still open, verify changes and **check conflicts locally over Atomic's RPC layer without pushing or pulling**, synchronize drafts **asynchronously** with `atomic push` and `atomic pull`, and let **Atomic Storage validate the exact landed state** through immutable checkout pins and `views.landed` webhooks.

<Scenario topic="agent-rpc-async-coordination" />

[All scenarios](/scenarios) · [Webhooks & CI](/teams/webhooks) · [Parallel agents without conflicts](/guides/multiple-ai-agents-without-merge-conflicts) · [`atomic sandbox` reference](/commands/sandbox)

## End-to-end coordination loop

<SequenceDiagram
  title="Agent coordination loop: intents → local RPC → async sync → server validation"
  subtitle="Click any step or step through with Prev / Next."
  actors={[
    { id: "agent", label: "Agent / Orchestrator", role: "Worker" },
    { id: "rpc", label: "Atomic RPC", role: "Local / Sandbox" },
    { id: "storage", label: "Atomic Storage", role: "Server" },
    { id: "ci", label: "Server Validator", role: "CI Runner" },
  ]}
  steps={[
    {
      phase: "1 · Discover work",
      from: "agent",
      to: "storage",
      label: "GET /intents?all_views=true",
      detail: "Inspect open, done, blocked, and peer-claimed intents across all views",
      badge: "REST",
    },
    {
      from: "storage",
      to: "agent",
      label: "IntentSummary list",
      detail: "status, blocked_by, state_from_view, concurrent_states, conflicted",
      kind: "response",
    },
    {
      phase: "2 · Verify locally without push or pull",
      from: "agent",
      to: "rpc",
      label: "Claim intent & edit in sandbox",
      detail: "Isolate work in a draft view; SubmitChange fences expected_snapshot",
      badge: "RPC",
    },
    {
      from: "agent",
      to: "rpc",
      label: "PreviewMutation · Triage · Review · Validate",
      detail: "Check dependency closure, conflicts, blast radius, and intent criteria",
      kind: "verify",
      badge: "READ-ONLY",
    },
    {
      from: "rpc",
      to: "agent",
      label: "Conflicts & closure report",
      detail: "No network transfer required; neither draft nor dev is mutated",
      kind: "response",
    },
    {
      phase: "3 · Async sync",
      from: "agent",
      to: "storage",
      label: "atomic push --from-view <DRAFT>",
      detail: "Upload effective draft graph & intent updates asynchronously (or --dry-run)",
      kind: "async",
      badge: "ASYNC",
    },
    {
      from: "storage",
      to: "agent",
      label: "Objects stored & view ref updated",
      detail: "Peer agents immediately see updated intent state via /intents?all_views=true",
      kind: "response",
    },
    {
      phase: "4 · Server-side validation",
      from: "storage",
      to: "ci",
      label: "POST views.landed (checkout.pin)",
      detail: "Signed webhook carrying the immutable pin for the landed view",
      kind: "async",
      badge: "WEBHOOK",
    },
    {
      from: "ci",
      to: "storage",
      label: "GET /checkouts/{pin}/archive",
      detail: "Fetch exact pinned tree with a read-only EdDSA runner JWT",
      badge: "READ",
    },
    {
      from: "ci",
      to: "ci",
      label: "Validate exact pinned worktree",
      detail: "Run builds, tests, and policy checks isolated from later pushes",
      kind: "verify",
    },
  ]}
/>

## 1. Decide what to work on using server-side intents

Before creating a draft or pulling changes, an agent inspects the hosted project's intents through Atomic Storage's read-only Insights API (authenticated with a registered identity's self-signed EdDSA JWT bearer token; see [Webhooks & CI](/teams/webhooks#authenticating-ci-runners-on-private-projects) for the token format):

```bash
curl -sS -H "Authorization: Bearer $ATOMIC_TOKEN" \
  "https://acme.atomic.storage/workspaces/platform/projects/engine/intents?all_views=true"
```

Passing `all_views=true` shows each intent at its most advanced state across every pushed view — including unmerged draft views pushed by peer agents — instead of only the project's default view. You can also filter by `status` (`backlog`, `todo`, `in_progress`, `needs-review`, `done`, `icebox`), `outcome`, or a specific `view`.

Each `IntentSummary` gives the agent everything it needs to decide responsibility:

| Field | What it tells the agent | Coordination rule |
| --- | --- | --- |
| `status` | `backlog`, `todo`, `in_progress`, `needs-review`, `done`, or `icebox` | Skip `done` and `needs-review`; pick `todo` (or resume your own `in_progress` intent). |
| `assignee` / `owner` | Assigned identity or creator | Honor explicit ownership before claiming an intent. |
| `blocked_by` / `blocked` | Prerequisite intent keys and whether any remain unfinished | Do not start an intent while `blocked` is `true`. |
| `state_from_view` | The view holding the newest state when `all_views=true` | Reveals work already underway on a peer agent's unmerged draft view. |
| `concurrent_states` | Rival views that also modified this intent (`ahead: true` or diverged) | Avoid duplicating or colliding with an active rival continuation. |
| `conflicted` | Whether changes in the view disagree on the intent file itself | Escalate or resolve before automating further edits on that intent. |
| `criteria` / `tasks` | `{ total, done }` completion counts | Measure remaining acceptance criteria and tasks. |
| `review` | `reviewed`, `in_review`, or `none` | Distinguish finished implementation from human-approved work. |

To inspect one candidate intent in full — including its Markdown body, acceptance criteria, tasks, linked changes, and prior agent sessions — query the detail endpoint:

```bash
curl -sS -H "Authorization: Bearer $ATOMIC_TOKEN" \
  "https://acme.atomic.storage/workspaces/platform/projects/engine/intents/ENG-42?all_views=true"
```

Agents can also inspect hosted views, changelogs, and individual files directly over REST without cloning or pulling:

| Read-only server endpoint | Purpose |
| --- | --- |
| `GET /workspaces/{ws}/projects/{p}/views` | List hosted views with `scope`, `parent`, `change_count`, and Merkle `state` |
| `GET /workspaces/{ws}/projects/{p}/views/{view}/changes` | Paginated changelog (newest first) with change hashes and headers |
| `GET /workspaces/{ws}/projects/{p}/views/{view}/files` | Sorted file inventory for any hosted view |
| `GET /workspaces/{ws}/projects/{p}/views/{view}/file?path=...` | Read a single file from a hosted view without pulling |

Once the agent selects an unblocked `todo` intent, it works in its own isolated draft view or [sandbox](/commands/sandbox), updates the intent to `in_progress`, and binds its session turn:

```bash
atomic sandbox create agent-eng-42 --from dev
cd ../engine-sandboxes/agent-eng-42
atomic intent update ENG-42 --status in_progress
```

## 2. Verify work and check conflicts over Atomic RPC (no push or pull)

Atomic executes local CLI commands, daemon sessions (`ATOMIC_SERVICE=reactor` / `atomicd`), and remote sandboxes (`.atomic-sandbox` pointers granted by `atomic sandbox open`) through the same typed **RPC service contract**. Because read-only verification RPCs operate directly on the repository's change graph and views, an agent can verify its changes, check dependency closures, and detect conflicts **without pushing to or pulling from Atomic Storage**.

### Fenced submission for isolated sandboxes

When an agent runs inside a remote sandbox (`atomic sandbox open <VIEW>`), `SandboxService.SubmitChange` accepts an `expected_snapshot` precondition fencing the view's effective perspective. If the view moved while the agent was editing, the serving daemon rejects the write with `VIEW_STALE` and returns a live `SandboxSkeleton` in the same round trip so the agent refreshes immediately without extra network chatter.

### Read-only verification and conflict checks

Run these checks locally against your draft view (`agent-eng-42`) and target view (`dev`) before touching the network:

| Goal | CLI command | Underlying Atomic RPC | Mutates state? |
| --- | --- | --- | --- |
| Check conflicts & dependency closure before insertion | `atomic insert preview agent-eng-42 --to dev` | `RepositoryQueryService.PreviewMutation` (`InsertPreview`) | No — read-only |
| List candidate changes & linked intents | `atomic triage candidates agent-eng-42 --into dev --json` | `TriageService.ListTriageCandidates` | No — read-only |
| Run structural review & blast-radius analysis | `atomic review --from agent-eng-42 --to dev --json` | `ReviewService.GenerateReview` | No — read-only |
| Inspect active working-copy conflict markers | `atomic conflicts` | `RepositoryQueryService.ListConflicts` | No — read-only |
| Check callers affected by a modified symbol | `atomic query callers 'src/auth.rs#verify'` | `KnowledgeService.QueryGraph` | No — read-only |
| Validate intent schema, criteria & attestations | `atomic intent validate ENG-42` | `VaultService.ValidateVaultEntity` | No — read-only |

```bash
# 1. Preview exactly which changes, paths, and conflicts would land in dev
atomic insert preview agent-eng-42 --to dev

# 2. Project candidate changes and check for unintended dependency baggage
atomic triage candidates agent-eng-42 --into dev --json

# 3. Generate the structured review report (blast radius + view comparison)
atomic review --from agent-eng-42 --to dev --json

# 4. Validate the governing intent and its acceptance criteria
atomic intent validate ENG-42
```

:::tip Preview conflicts without mutating either view
`RepositoryQueryService.PreviewMutation` (exposed via `atomic insert preview <SOURCE> --to <TARGET>`) computes `affected_paths`, the full dependency-closed `changes` list, and any `conflicts` (`ConflictInfo`) against the target view in a read-only transaction. Neither your draft view nor `dev` is modified, and no network transfer is required.
:::

### Checking remote state without altering your working copy

When an agent wants to check whether `dev` or a peer's view moved on Atomic Storage — **still without altering its active draft or working tree** — it can combine read-only remote inspection with dry-run sync:

```bash
# Inspect remote view names, scopes, and parents without pulling
atomic view list --remote origin

# Preview what would be pulled from remote dev without changing local views
atomic pull origin --from-view dev --dry-run

# Preview what would be pushed and detect plan-phase divergence (PushConflict)
atomic push origin --from-view agent-eng-42 --dry-run
```

If `dev` has new remote changes and the agent wants to run a local conflict check against the latest remote baseline **before** touching its own draft, it can pull into a separate local view (or download objects only):

```bash
# Option A: download remote objects into the local store without applying to any view
atomic pull origin --from-view dev --download-only

# Option B: update a non-active tracking view without touching your working copy
atomic pull origin --from-view dev --to-view remote-dev

# Now run the exact same read-only conflict preview against the fresh baseline
atomic insert preview agent-eng-42 --to remote-dev
```

Because pulling into a view other than the current view updates only that view's change log (never the checked-out working tree), the agent keeps working uninterrupted while checking for conflicts against the newest server state.

## 3. Sync asynchronously with `atomic push` and `atomic pull`

Atomic's `SyncService` (`PushChanges` and `PullChanges`) uses a single content-addressed object+ref protocol (`POST`/`GET …/code`) designed for asynchronous multi-agent workflows:

- **Drafts push asynchronously without blocking `dev`:** An agent can push its own draft view (`atomic push --from-view agent-eng-42`) at any checkpoint. Atomic uploads the draft's complete effective change closure (skipping objects the server already stores by hash) along with its scope, parent, provenance envelopes, and attestations.
- **Commutative patch-set union:** Independent patches added concurrently commute on the server via patch-set union rather than failing like a Git non-fast-forward push. Only a structural identity mismatch (scope/parent) or true non-fast-forward divergence returns `409 ViewConflict` (`PushConflict`), leaving local changes intact so the agent can pull and reconcile.
- **Immediate cross-agent visibility:** As soon as the draft push completes, Atomic Storage's Insights API (`GET /intents?all_views=true`) reflects the draft's updated intent status (`in_progress` or `needs-review`) in `state_from_view`, signaling peer agents that the work is claimed or ready for review.

```bash
# Publish the draft view and its provenance/intent updates asynchronously
atomic push origin --from-view agent-eng-42
```

When the work has been reviewed and [approved](/guides/publish-evaluated-review), insert the verified draft into the shared view and push:

```bash
atomic insert preview agent-eng-42 --to dev
atomic insert view agent-eng-42 --to dev
atomic push origin --from-view dev
```

## 4. Validate on the server side

Local RPC checks prove that an agent's changes compose cleanly and satisfy its local checks. **Server-side validation** proves that the exact landed state builds and passes policy in a clean, server-controlled environment:

1. **Subscribe a CI or validation receiver to `views.landed`:** Register a project webhook with [`atomic hook add`](/commands/hook) — use `--scopes shared` to validate landings on `dev`/`main`, or `--scopes draft,shared` to validate every agent draft push automatically before human review:

   ```bash
   atomic hook add ci-validator \
     --url https://ci.example.com/hooks/atomic \
     --events views.landed \
     --scopes draft,shared
   ```

2. **Verify the webhook and resolve the immutable checkout pin:** When the agent's push lands, Atomic Storage mints a content-addressed **checkout manifest** (`checkout.pin`) that freezes the landed view snapshot, its full ancestor chain, its effective change closure, and its order-invariant `set_id`, then POSTs a signed `views.landed` event (`X-Atomic-Signature: sha256=<hex>`).
3. **Run validation on the pinned archive:** The server-side validator verifies the HMAC, deduplicates on `X-Atomic-Event-Id`, replies `200 OK` immediately (accept-then-dispatch), and fetches the exact pinned state via `GET {checkout.remote_url}/checkouts/{pin}` and `GET {checkout.remote_url}/checkouts/{pin}/archive` (using a dedicated read-only runner identity's EdDSA JWT for private projects). Even if another agent pushes seconds later, the validator still builds the exact tree that triggered the event.
4. **Close the loop for the next agent:** Once the intent reaches `done` (after review approval and insertion into `dev`), the next agent polling `GET /intents?all_views=true` sees `status: "done"` and `blocked: false` on downstream intents — automatically unblocking the next unit of work without manual coordination.

See [Webhooks & CI](/teams/webhooks) for the full `views.landed` payload contract, HMAC verification, EdDSA JWT format, and CI runner patterns (Dagger, Bazel, Jenkins, GitHub Actions).

## Quick reference: which layer to use when

| Task | Layer | Command or endpoint |
| --- | --- | --- |
| Discover open, completed, or blocked intents across views | Atomic Storage REST | `GET /workspaces/{ws}/projects/{p}/intents?all_views=true` |
| Inspect one intent's criteria, tasks, and sessions | Atomic Storage REST | `GET /workspaces/{ws}/projects/{p}/intents/{key}?all_views=true` |
| Check conflicts & dependency closure without push/pull | Atomic RPC (`RepositoryQueryService.PreviewMutation`) | `atomic insert preview <DRAFT> --to <TARGET>` |
| Inspect candidate changes & intent provenance | Atomic RPC (`TriageService.ListTriageCandidates`) | `atomic triage candidates <DRAFT> --into <TARGET> --json` |
| Compute blast radius & review report locally | Atomic RPC (`ReviewService.GenerateReview`) | `atomic review --from <DRAFT> --to <TARGET> --json` |
| Preview remote changes without touching working copy | Atomic RPC (`SyncService.PullChanges`) | `atomic pull --dry-run` / `atomic pull --download-only` |
| Publish draft progress asynchronously | Atomic RPC (`SyncService.PushChanges`) | `atomic push --from-view <DRAFT>` |
| Trigger server-side validation on exact landed state | Atomic Storage Webhooks + Checkouts API | `atomic hook add ...` + `GET /checkouts/{pin}/archive` |
