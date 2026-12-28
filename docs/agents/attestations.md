---
sidebar_position: 3
title: "How do I connect AI spend to the work an agent delivered?"
description: Inspect the model, token, cost, and change-coverage metadata reported for an AI coding session.
---

import {Scenario} from '@site/src/components/PatchStory/Scenarios';

# How do I connect AI spend to the work an agent delivered?

**Start with the session's covered changes.** Match them to accepted intents before assigning spend to an outcome. A session can produce several changes and one task can span sessions.

<Scenario topic="attestations" />

[All scenarios](/scenarios) · [AI attribution](/concepts/ai-attribution) · [`atomic agent attest` reference](/commands/agent)

## How much did the shipping fix cost?

```bash
atomic agent attest --verbose
atomic intent list
```

Find the shipping intent and inspect its implementing changes with [`atomic intent graph`](/commands/intent). Compare those IDs with the attestation. Use `atomic agent attest --hash ATTESTATION_ID --verbose` to inspect a specific attestation. Its ID differs from a change ID.

If one session cost $2 and produced three changes for the same accepted task, count $2 once. If it also worked on checkout styling, flag the session as shared unless you have itemized usage. Treat missing cost as unknown. For resumed sessions, check coverage for overlap before adding totals.

Pair spend with [accepted tasks and rework](/scenarios/measure-rework). Discuss outcomes by work type. Session cost alone cannot measure an individual developer's contribution.

## What Is an Attestation?

When a supported agent session ends, Atomic attempts to create an attestation covering the changes that session actually recorded. The attestation aggregates data from the **provenance entries** embedded in each covered change:

In this example, OpenCode used Claude Sonnet 4.5 for three turns. Attestation `XMJZ3IPF` covers all three changes from session `agent-ses_3781fc7a6ffet5c6r1ILy1BEbv`. The session took 3 minutes 42 seconds and added 116 lines while removing 8.

| Turn | Change | Tokens | Cost |
| --- | --- | --- | --- |
| 1 | `ABCD23EF` | 3,200 | $0.04 |
| 2 | `DEFG45HJ` | 5,100 | $0.06 |
| 3 | `JKLM67NP` | 4,100 | $0.05 |
| **Total** | **3 changes** | **12,400** | **$0.15** |

## Viewing Attestations

### Inspect One Change's Embedded Provenance

```bash
atomic change <change-hash>
```

The default change view renders the first embedded provenance entry as `=== Attestation ===`, with that change's provider, model, tool, suggestion type, available tokens and cost, session identifier, and turn metadata. It also includes `=== Change Ledger ===` with the observed goals, tools, edits, decisions, and verification associated with the change.

Despite its display heading, this inline block is embedded provenance attached to one change. `atomic agent attest` lists and inspects separate session-level attestation artifacts that can aggregate several covered changes.

### List All Session Attestations

```bash
$ atomic agent attest

  XMJZ3IPF OpenCode · claude-sonnet-4-5 · 12.4k tokens · 3m 42s · 3 changes
  R3KQP7YN Claude Code · claude-sonnet-4-5 · 8.1k tokens · 1m 15s · 1 change

──────────────────────────────────────────
Total: $0.27 · 4 changes covered · 20.5k tokens
```

### Inspect a Specific Session Attestation

```bash
$ atomic agent attest --hash XMJZ3IPF

Attestation XMJZ3IPF

Agent:     OpenCode
Session:   agent-ses_3781fc7a6ffet5c6r1ILy1BEbv
Changes:   3 changes
Wall time: 3m 42s
Cost:      $0.15
Tokens:    12.4k
Code:      +116 -8

Model Breakdown:
  claude-sonnet-4-5: 3.2k in / 9.2k out · $0.15

Changes Covered (3):
  ABCD23EF
  DEFG45HJ
  JKLM67NP

Coverage:
  dev                  ████████████░░░░░░░░ 3/5 (60%)
```

### Filter by View

```bash
$ atomic agent attest --view dev
```

### Verbose Output

```bash
$ atomic agent attest --verbose
```

Shows per-model token breakdown and per-change details for every attestation.

## How Attestations Are Created

### Automatic Creation at Session End

When the TurnOrchestrator receives a `session-end` event and the session recorded at least one change:

1. **Read the session's recorded changes** — use the change hashes recorded by this session, excluding inherited parent-view history
2. **Check for existing attestations** — find which changes are already covered by prior attestations from the same session (for resumed sessions)
3. **Determine new changes** — filter to changes not yet attested
4. **Load each change** — read provenance entries (model, tokens, cost) and file operations (lines added/removed)
5. **Aggregate data**:
   - Per-model token and cost totals
   - Total lines added and removed from the CRDT semantic layer
   - Wall duration from session timestamps
6. **Build and save** — create the attestation with all aggregated data

### Data Sources

The attestation pulls data from two places:

| Data | Source | How It Gets There |
|------|--------|-------------------|
| **Model name** | `change.provenance[].model` | Set by `build_turn_provenance()` at record time |
| **Token counts** | `change.provenance[].tokens` | Set by `build_turn_provenance()` at record time |
| **Cost** | `change.provenance[].cost` | Set by `build_turn_provenance()` at record time |
| **Lines added/removed** | `change.file_ops[].line_ops[]` | Generated by the CRDT semantic layer during recording |
| **Wall duration** | `session.started_at` / `session.ended_at` | Tracked by the TurnOrchestrator |
| **Agent attribution** | `session.agent_name` / `session.agent_vendor` | Captured from hook events (OpenCode sends provider/model) |

### Fallback Behavior

If no provenance usage data is found in the changes but the session payload includes a model name, the attestation creates a minimal model entry. Token and cost fields can remain unavailable when the integration does not report them.

## Resumed Sessions

When an agent session is resumed (e.g., `claude --resume` or continuing an OpenCode session), the attestation system handles it correctly:

1. **Finds existing attestations** for this session ID
2. **Determines which changes are new** (not yet covered)
3. **Creates a new attestation** covering only the new changes
4. **Chains to the previous attestation** via the `previous_attestation` field

```bash
$ atomic agent attest --hash R3KQP7YN

Attestation R3KQP7YN

Agent:     Claude Code
Previous:  XMJZ3IPF    # ← chains to the prior attestation
Notes:     Resumed session (1 new change, 4 total in session)
...
```

Automatic resumed-session generation avoids covering the same change twice within that session chain, while the `previous_attestation` link preserves the session's segmented history.

## On-Demand Generation

The server API also supports generating attestations on demand from the provenance data in changes:

```
POST /tenant/:id/portfolio/:id/project/:id/attestations/generate
```

This reads the provenance entries from every change on a view, aggregates them, and creates an attestation. This is useful when:

- Changes were pushed before the attestation was created locally
- You want to regenerate an attestation with updated data
- The local attestation was lost or corrupted

## Storage and Transport

### On Disk

Attestations are stored in the same two-level directory structure as changes:

```
.atomic/changes/{change-hash[0:2]}/{full-change-hash}.change
.atomic/changes/{attestation-hash[0:2]}/{full-attestation-hash}.attest
```

### Content Addressing

Attestations are content-addressed:

```
data = postcard::serialize(attestation)
hash = blake3(MAGIC_BYTES + data)
path = .atomic/changes/{hash[0:2]}/{hash}.attest
```

### Push

When you push changes, Atomic automatically uploads attestations that cover the pushed changes:

```bash
$ atomic push origin

  ✓ Pushed 3 changes
  ✓ XMJZ3IPF attestation ($0.15, 3 covered)
```

An attestation is only uploaded when **all** of its covered changes have been pushed. This ensures the server never has an attestation referencing changes it doesn't have.

## Data Model

### Attestation

| Field | Type | Description |
|-------|------|-------------|
| `version` | `u8` | Schema version for forward compatibility |
| `timestamp` | `i64` | Unix epoch seconds when created |
| `agent` | `AttestAgent` | Hook-reported agent attribution (name, display name, vendor) |
| `session_id` | `String` | Session this attestation covers |
| `cost_usd` | `f64` | Total cost across all models |
| `duration_api_ms` | `u64` | API processing time |
| `duration_wall_ms` | `u64` | Wall clock duration of the session |
| `code_changes` | `CodeChangeStats` | Lines added and removed |
| `models` | `Vec<ModelUsage>` | Per-model token and cost breakdown |
| `changes_covered` | `Vec<Hash>` | Hashes of changes this attestation covers |
| `previous_attestation` | `Option<Hash>` | For resumed sessions — chains to prior attestation |
| `notes` | `Option<String>` | Human-readable context |

### ModelUsage

| Field | Type | Description |
|-------|------|-------------|
| `model` | `String` | Model identifier (e.g., `claude-sonnet-4-5`) |
| `input_tokens` | `u64` | Prompt/input tokens |
| `output_tokens` | `u64` | Completion/output tokens |
| `cache_read_tokens` | `u64` | Tokens read from cache |
| `cache_write_tokens` | `u64` | Tokens written to cache |
| `cost_usd` | `f64` | Cost for this model's usage |

### CodeChangeStats

| Field | Type | Description |
|-------|------|-------------|
| `lines_added` | `u64` | Total lines added across all covered changes |
| `lines_removed` | `u64` | Total lines removed across all covered changes |

## Web UI

The Atomic web UI renders attestations on the **Attestations** tab of each project. The display includes:

- **Summary card** — Agent name, cost, tokens, duration, change count, lines changed
- **Models Used** — Per-model breakdown with token counts and cost
- **Provenance Graphs** — Interactive visualization of the session's decision DAG (from the [provenance graphs](provenance.md) associated with covered changes)
- **Timeline** — Temporal view of the session's activity

## See Also

- [How to See Why an AI Agent Changed Your Code](provenance.md) — How observed agent activity is captured as a causal DAG
- [How Atomic Records What Your AI Coding Agent Did](overview.md) — How the full agent lifecycle works
- [`atomic agent attest` command reference](/commands/agent#attest) — CLI documentation
