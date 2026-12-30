---
sidebar_position: 1
title: "How do I know which AI agent made a change?"
description: See how Atomic turns file-changing AI agent activity into isolated, reviewable changes with provenance and session audit data.
---

import {Scenario} from '@site/src/components/PatchStory/Scenarios';

# How do I know which AI agent made a change?

**Start with the change ID and match it to the recorded session.** An author label can help you locate the work. The change ledger and session coverage tell you which events the integration reported.

<Scenario topic="overview" />

[All scenarios](/scenarios) · [AI attribution](/concepts/ai-attribution) · [`atomic session show` reference](/commands/session)

## How do I identify the session?

Suppose a teammate asks who changed the shipping policy. Find the README edit on the relevant view and compare the recent sessions.

```bash
atomic view list
atomic log --path README.md --short
atomic session show
```

Run [`atomic change`](/commands/change) with the change ID. Compare the reported agent and session ID with the ledger. Then check the [session attestation](/agents/attestations) for coverage of this exact change. If attribution is absent, report it as unknown. A filename or a familiar coding style cannot identify an agent.

| When | What to inspect |
| --- | --- |
| The session starts | The draft view and the parent it inherited |
| The agent works | The observed request, tools, and checks available through the integration |
| A file-changing turn ends | The recorded change and its provenance, if captured |
| The session ends | The changes covered by any attestation and the usage data the agent supplied |

To investigate a missing edit, [check hook health](/agents/hook-health). To reconstruct the sequence, [trace the change](/guides/track-ai-agent-changes-and-reasoning).

## Setup

### 1. Install an Integration

Install the adapter for your agent with one command. `enable` fetches the integration package from Atomic storage and installs its hooks, plugins, skills, and instruction files for you — no clone, no `npm`/`npx`, no shell script:

```bash
atomic agent enable --agent opencode

# Or let Atomic detect the agent from directories like .claude/ or .cursor/
atomic agent enable
```

Supported agents:

| Integration | Agent |
|-------------|-------|
| `atomic-agy` | Antigravity CLI |
| `atomic-claude` | Claude Code |
| `atomic-cline` | Cline |
| `atomic-codex` | Codex |
| `atomic-copilot` | GitHub Copilot |
| `atomic-cursor` | Cursor |
| `atomic-devin` | Devin |
| `atomic-grok` | Grok Build |
| `atomic-kilo` | Kilo Code |
| `atomic-kiro` | Kiro |
| `atomic-opencode` | OpenCode |
| `atomic-pi` | Pi |

A few agents need one manual step afterward (for example, enabling hooks in an IDE panel). Removal is symmetric: `atomic agent disable --agent <name>` removes exactly what was installed and keeps files you edited.

→ [Installing Agent Integrations](installing-agent-integrations.md)

### 2. Work Normally

Use your agent as you always do. Atomic hooks fire automatically on each lifecycle event.

### 3. Review What Happened

```bash
# See the recorded changes
atomic log

# Check session status
atomic agent status --verbose

# Inspect one change: files, AI metadata, cost, and Change Ledger
atomic change <change-hash>

# List separate session-level attestations
atomic agent attest

# Project the change ledger as standards-oriented provenance
atomic provenance trace <change-hash>

# Generate and save a session reasoning summary
atomic agent explain <session-id> --all --save
```

### 4. Check That Hooks Are Working

`atomic agent status` reports the most recent successful hook dispatch and
outstanding failures. `--json` includes per-session outcomes and parent-session
IDs, so concurrent agents can be diagnosed independently. A child's successful
hook cannot hide its parent's failure.

```bash
atomic agent status
atomic agent status --json
```

→ [Hook Health and Troubleshooting](hook-health.md)

## What Gets Recorded

Each supported turn that modifies files produces an Atomic change containing:

| Data | Where | Description |
|------|-------|-------------|
| **Change header** | `hashed.header` | Message, author, timestamp |
| **Provenance** | `hashed.provenance` | Model, provider, session ID, turn number, token usage, cost |
| **Session envelope** | `hashed.metadata` | Turn timing, files touched, agent identity |
| **Graph operations** | `hashed.hunks` | The actual content changes (vertices + edges) |
| **Semantic operations** | `hashed.file_ops` | Line and token-level operations for human-readable diffs |
| **Transcript** | `unhashed` | Condensed conversation (redactable, doesn't affect hash) |

Because provenance and the session envelope are in the **hashed** section, they are part of the change's cryptographic identity. Tampering with attribution changes the hash — it's tamper-evident by construction.

## Agent Identity

Agent changes carry structured author attribution using a `+tag` email format that links the change to an agent session and the configured human identity:

```
User identity:    Lee Faus <lee@atomic.dev>
Agent author:     claude+60f5 <lee@atomic.dev>
```

The `+tag` is a short hash of the session ID used for display attribution. It is not itself a signature or proof that a specific human delegated the session.

| Agent | Example Author |
|-------|---------------|
| Claude Code | `claude+60f5 <lee@atomic.dev>` |
| Gemini CLI | `gemini+abcd <lee@atomic.dev>` |
| Grok Build | `grok+019f <lee@atomic.dev>` |
| OpenCode | `opencode+9876 <lee@atomic.dev>` |

## Agent isolation with views

A typical new session creates a draft with a generated name like `bold-creek-4821`. The `*` in `atomic view list` marks the current view. After the session, review the work on that draft. Substitute your own draft name and parent.

```bash
atomic log --view bold-creek-4821 --short
atomic diff --from dev --to bold-creek-4821
atomic insert preview bold-creek-4821 --to dev
```

A view isolates recorded work. Use [separate sandboxes](/guides/multiple-ai-agents-without-merge-conflicts) when several agents write files concurrently. After checking the evidence, [review the proposed changes](/guides/review-large-ai-generated-pull-request) before insertion.

## Supported Agent Integrations

| Integration | Agent | Hook or Extension Model | Recording Boundary |
|-------------|-------|-------------------------|--------------------|
| **atomic-agy** | Antigravity CLI | Plugin (hooks + skills) | Turn end (on idle) |
| **atomic-claude** | Claude Code | Native Claude Code hooks | Turn end |
| **atomic-cline** | Cline | Executable hook scripts | Task completion |
| **atomic-codex** | Codex | Codex hooks | Turn end, with current hook limitations |
| **atomic-copilot** | GitHub Copilot | Repository hook manifest | Session end |
| **atomic-cursor** | Cursor | Cursor hooks | Turn end |
| **atomic-devin** | Devin | Hook wiring | Session |
| **atomic-grok** | Grok Build | Native Grok hooks (`~/.grok/hooks/`) | Turn end |
| **atomic-kilo** | Kilo Code | Rules + agent config | Turn end |
| **atomic-kiro** | Kiro | IDE steering + hook scripts | Turn end |
| **atomic-opencode** | OpenCode | OpenCode plugin | Session idle / turn end |
| **atomic-pi** | Pi | Pi extension | Turn end |

All integrations share the same Rust-side orchestrator. The only difference is how hooks are installed and how events are parsed — the adapter normalizes agent-specific events into common `TurnEvent` values before the orchestrator processes them.

## Key Concepts

### Provenance Graphs

Each recorded agent session builds a **causal decision DAG** of observed goals, tool activity, edits, and verification. Tool calls are classified into node types (Exploration, Commitment, Verification), and causal edges are inferred automatically; the graph does not expose private chain-of-thought.

→ [Learn more about Provenance Graphs](provenance.md)

### Attestations

When a session with recorded changes ends, Atomic attempts to create an **attestation** — a graph-level audit node summarizing model attribution, available cost and token usage, and which changes are covered.

→ [Learn more about Attestations](attestations.md)

## Next Steps

- [How to See Why an AI Agent Changed Your Code](provenance.md) — Trace observed activity and inferred causal links
- [AI Agent Session Audit Trails](attestations.md) — Session-level audit and cost tracking
- [`atomic agent` command reference](/commands/agent) — Full CLI documentation
- [Comparison with Git](/getting-started/comparison-with-git) — Why patch theory matters for agents
