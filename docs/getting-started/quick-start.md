---
sidebar_position: 0
title: Quick Start
---

# Quick Start

This guide covers the core Atomic workflow: install, create a project, work with an AI agent, and land a reviewed, provenance-backed change.

**What you'll do:**

- Install Atomic and set up your identity with Atomic Storage  
- Initialize a repository and record your first change  
- Install an agent integration (OpenCode, Claude Code, Codex, or Copilot) and direct the agent's work with intents  
- Verify the work and sign it  
- Branch with views, review, and promote changes  
- Push everything to a remote

**Prerequisites:** a bash environment (Linux, macOS, or WSL2). For source installs, see [Installation](./installation).

## 1\. Install Atomic

The recommended path is the hosted installer script from Atomic Storage:

```sh
curl -sSf https://atomic.storage/install.sh | sh
```

For other installation methods (including building from source), see [Installing Atomic](./installation).

> **Tip:** An AI agent can run this setup for you. Download the [Atomic Setup skill for agents](pathname:///atomic-setup-skill.md) and give it to your coding agent. The skill covers installation, identity setup, registration, and agent integration, and asks for confirmation before each step that changes your system. Works with OpenCode, Claude Code, Codex, and Copilot.

## 2\. Set Up Your Identity

Identities sign your changes and authenticate you to Atomic Storage:

```sh
atomic identity new alice-acme --email alice@acme.com --set-default
atomic identity register https://atomic.storage
atomic org show
atomic identity whoami
```

- `--set-default` makes `alice-acme` the identity used for signing  
- `identity register` connects your identity to Atomic Storage  
- `identity whoami` confirms who you are signed in as

## 3\. Initialize a Project
A project groups files and agent intent across changes, similar to a repository.

```sh
mkdir myproject
cd myproject
atomic init
```

This creates an `.atomic` directory, or repository, containing:

| Entry | What it is |
| :---- | :---- |
| `pristine` | The database storing your recorded changes |
| `tree` | Information about tracked files |
| `config.toml` | Repository configuration |
| `changes/` | Storage for change patches |

## 4\. Record Your First Change
Changes are recorded as patches. A patch is a semantic change to the repository database rather than a linear snapshot.

```sh
atomic add *                          # track files ("add to tree")
atomic status                         # see what changed
atomic diff                           # review the diff
atomic record -m "Initial commit"     # record a change
atomic log                            # view history
```

You can also record a specific file directly:

```sh
atomic record file.txt
```

For a deeper walkthrough of the local workflow, see [Your First Repository](./first-repository).

## 5\. Install an Agent Integration

Atomic records every agent turn automatically, with full provenance (model, tokens, cost, and a causal decision graph). Pick your agent — each command installs hooks, the Atomic prompt, and the skills:

```sh
atomic agent enable --agent opencode      # plugin + skills; switch to the Atomic agent
atomic agent enable --agent claude-code   # repo hooks in .claude/settings.json
atomic agent enable --agent codex         # hooks in ~/.codex/hooks.json
atomic agent enable --agent copilot       # hooks in ~/.copilot/ (cloud agent: .github/ manifest)
```

Each `--agent` value maps to an integration package (`opencode` → `atomic-opencode`, `claude-code` → `atomic-claude`, `codex` → `atomic-codex`, `copilot` → `atomic-copilot`). You rarely need the package name itself — it matters only for `--hooks <manifest>` or `--from <checkout>` installs.

Per-harness notes:

- **OpenCode:** after enabling, start `opencode` and switch to the Atomic agent. Recording happens when a session goes idle or a turn ends.
- **Claude Code:** no agent switching — hooks record automatically on every session. Repo hooks live in the repo where you enabled (`.claude/settings.json`); run `atomic agent enable` again inside any other repository that needs recording.
- **Codex:** hooks are global (`~/.codex/hooks.json`). Add `--agents-md` to install an always-on `AGENTS.md` at the repository root.
- **Copilot:** no TurnEnd hooks — recording happens only when the session ends, in one batch.

### Confirm the install

```sh
atomic agent status --verbose
```

Each agent's line should read `✓ <Agent> — hooks installed` (before enabling it reads `○ <Agent> — detected but hooks not installed`).

### Prove a turn records

A session row alone doesn't prove recording works — a stale session or an
earlier run's change can satisfy it. Run this once per integration, in a
fresh throwaway repo each time:

```sh
TEST_DIR=$(mktemp -d /tmp/test-atomic.XXXXXX) && cd "$TEST_DIR" && atomic init
```

A fresh repo starts with only the two init changes (`Initialize repository`,
`Initialize vault`), so any change beyond them came from this run. **Lead** the
test prompt with a marker no earlier run has used, e.g.
`hello-$(date +%s): Create a file called …` — the marker lands in the recorded
change's message, and because `atomic log` truncates messages, the marker must
be at the front to stay visible in the log output.

Trigger one real turn, per harness:

- **OpenCode:** `cd "$TEST_DIR" && opencode run --auto "hello-$(date +%s): Create a file called HELLO.md in the current directory containing exactly the text: hello"` (OpenCode v2: add `--standalone`), or start `opencode` in the test repo and switch to the Atomic agent.
- **Claude Code:** start `claude` in the test repo with the marker prompt, then end the session. Repo-local hooks do not carry into the test repo — run `atomic agent enable --agent claude-code` once inside it first.
- **Codex:** start `codex` in the test repo with the marker prompt, then end the session — the session row appears only after close.
- **Copilot:** run a Copilot session in the test repo and **end it completely** — recording arrives only at session end, in one batch (the most common "it's not working" false alarm).

Then assert a new change (from inside `$TEST_DIR`):

```sh
atomic log -n 3                 # newest change's message contains hello-
atomic change                   # shows the Attestation block (model, tokens)
atomic agent status --verbose   # a session row for this run appears
```

**If nothing recorded:** repair with `atomic agent enable --agent <name> -f` (force reinstall), or remove hooks first with `atomic agent disable --agent <name>` and re-enable. The full per-agent procedure with troubleshooting tables is in the [Atomic Setup skill](pathname:///atomic-setup-skill.md) (Phase 7).

You can activate other agents the same way; auto-detection works from directories like `.claude/`, `.opencode/`, `.codex/`, or `.github/`. Supported agents include Claude Code, Gemini CLI, Codex, Cursor, Copilot, Cline, and more; see the [Integration Matrix](https://docs.atomic.dev/agents/installing-agent-integrations#integration-matrix). Any other integration verifies the same way: one marker-prompt session in a fresh test repo, then the same three-command assertion.

## 6\. Turn a Prompt into an Intent

An **intent** records the *why* behind a unit of work. Each intent is structured to include a `:::why`, checkable acceptance criteria, and ordered tasks that name the files they touch. An intent is complete once it validates and is signed.

```sh
# 1. Scaffold a directive-based intent
atomic intent new "Add the login flow"

# 2. Fill the directive stubs in the printed file, then sync
atomic vault sync

# 3. Gate it, then sign it
atomic intent validate <ID>
atomic intent attest <ID>

# 4. Review your intents
atomic intent list
atomic intent show <ID>
```

`validate`, `attest`, and `show` read from the vault **database**, so always run `atomic vault sync` after editing an intent file and before validating or attesting.

To track the work itself, start a goal linked to the intent:

```sh
atomic vault goal start --intent <ID>
# ... work happens (with your agent) ...
atomic vault goal stop --promote
```

See [Atomic Vault](./atomic-vault) for the full intent lifecycle. The vault can also be queried and mapped as a knowledge graph; see [Querying the Graph](./querying-the-graph).

## 7\. Review What Happened
Work with your agent, then review what was recorded:

```sh
# See the recorded changes with AI provenance (includes change hashes)
atomic log

# Check session and hook status
atomic agent status --verbose

# Inspect attestations (cost, tokens, model breakdown)
atomic agent attest

# View details for a specific attestation with change hash
atomic agent attest --hash XMJZ3IPF

# Generate AI reasoning summaries
atomic agent explain <session-id> --all --save
```

## 8\. Branch with Views

Views are Atomic's equivalent of branches, but they are **filtered perspectives on the same graph**, not forks. All changes are stored in one canonical graph, and a view decides which are visible.

```sh
# Create a draft feature view and switch to it
atomic view create feature-login --draft --switch

# List views, switch back
atomic view list
atomic view switch dev
```

Agent sessions already work this way: each session starts on an isolated draft view forked from your current view, and returns you to your original view when it ends. See [AI Agent Workflows](./ai-agent-workflows#agent-isolation-with-views).

## 9\. Review and Land Your Changes

Review recorded work before inserting it. A local review is an inspection, not
an independent approval or a command that changes views:

```sh
# Inspect one recorded change
atomic review --change <HASH> --html

# Compare the shared baseline (before) with the draft candidate (after)
atomic review --from feature-login --to dev --html

# The same complete finding set for tools
atomic review --from feature-login --to dev --json
```

The HTML opens on **Summary**. Anti-slop, Conformance, and Blast radius then
focus on selected findings and source. Conformance lists intents scoped to the
**From/source** view, with criteria grouped under their titles; a view assignment or an
author's `met` claim is not independent acceptance proof. Local review uses the
semantic/audit engines without a model, provider credentials, or test execution.

```sh
# Preview the actual insertion set and dependency closure separately
atomic insert preview feature-login --to dev

# After review and your team's required checks, land draft -> shared
atomic view switch dev
atomic insert view feature-login --to dev
atomic conflicts --short
atomic status --short
```

Both review and insertion use **draft/source → shared/destination**. Measurements
remain **target before / source after**. A comparison is not a simulated merge; inspect the
preview and any dependency additions. For a complete worked example, follow
[Review the shape, not the diff](/guides/review-the-shape-not-the-diff). See the
[`review` reference](/commands/review) for every selector, format, and input option.

**Provenance** is the recorded chain of AI work: session, turns, changes, and views. Each change carries its provenance, which you can inspect directly:

```sh
# Inspect a specific change (hash from atomic log)
atomic change <HASH>
atomic diff -c <HASH> --word-diff

# Trace the change's provenance chain
atomic provenance trace <HASH>
```

To attest an explicit evaluation of this review, including any accepted
degradation, use native publication rather than adding `--attest` to local review:

```sh
atomic review publish --from feature-login --to dev --dry-run --json
```

Evaluate all three passes and every outstanding issue in the emitted template,
then supply it with `--evaluation FILE` and an existing trusted `--identity`.
`--yes` only confirms an explicit evaluation. Unready evidence stays unready even
when the signer accepts risk; original integrity checks are not waived. No agent,
LLM, provider, or new credentials are involved, and publication does not insert or
push or claim independent approval. Applicable decisions are checked at insertion.
See [publication options](/commands/review#publication) and
[Atomic Vault](./atomic-vault#step-6-review-before-promoting).
For a complete evaluation file walkthrough, retained artifact structure, and
stale-decision recovery, see [Evaluate and publish a review](/guides/publish-evaluated-review).

## 10\. Push Everything

Changes, provenance, and session data travel together:

```sh
atomic push
```

Collaborators within your organization receive your changes **and** the context behind them: intents, attestations, and provenance. `atomic pull` brings remote changes in the same way.

## 11\. Coming from Git?

| Git | Atomic | Key Difference |
| :---- | :---- | :---- |
| `git commit` | `atomic record` | Submits a change as a semantic patch, not a snapshot |
| `git commit` | `atomic change` | The recorded change itself (inspect with `atomic change <HASH>`) |
| `git branch` | `atomic view` | A filtered perspective on the shared change graph, not a linear branch |
| git repo | `atomic project` | Manage related/associated files |
| Commit hash | Change hash | Cryptographic identifier for the change |
| Staging area | Add to tree | Files marked for tracking |
| Working tree | Working copy | Your editable files |

Existing Git repositories can be imported into Atomic, and Atomic can continue to publish to Git for teammates who stay on Git tooling:

```sh
atomic git import
```

Full Git interoperability is coming soon. See [Migrating from Git](./migrating-from-git) for the current workflow.

### Git interop commands

Atomic and Git can run side by side. The rule to remember: **Git shadows Atomic, not the other way around.** Atomic is the source of truth; the Git repository is a downstream mirror that Atomic generates. Record work in Atomic first (`atomic record`), then publish it to Git. Avoid committing hand edits directly in Git.

```sh
# Bring Git history into Atomic (first-time migration)
atomic git import
atomic git import --incremental     # only commits not yet in Atomic
atomic git import --all             # include inner-PR commits, not just first-parent
atomic git import --no-stream       # ordinary importer: semantic lifecycle support
atomic git import --dry-run         # preview without creating anything

# Keep the two synchronized automatically (verified, opt-in per repository)
atomic git shim enable
atomic git shim reconcile         # align Git and Atomic, record a checkpoint
atomic git shim verify            # check both sides agree

# Publish Atomic state as a Git commit, with provenance trailers
atomic git push
```

If the Git side drifts (for example, from a raw `git commit`), reconcile with `atomic git shim reconcile` before pushing. The full setup paths, reconcile/verify guidance, and the development workflow are covered in [Git Shim](./git-shim).

## Cheat Sheet

The full workflow in order. Copy and paste each block:

```sh
# Install & identity
curl -sSf https://atomic.storage/install.sh | sh
atomic identity new alice-acme --email alice@acme.com --set-default
atomic identity register https://atomic.storage
atomic identity whoami

# Repository & first change
mkdir myproject && cd myproject
atomic init
atomic add *
atomic status && atomic diff
atomic record -m "Initial commit"
atomic log

# Install an agent integration
atomic agent enable --agent <opencode|claude-code|codex|copilot>
atomic agent status --verbose   # expect: ✓ <Agent> — hooks installed

# Draft first, so the intent is assigned to the work's view
atomic view create feature-login --draft --parent dev --switch

# Intent: prompt -> criterion -> task -> file
atomic intent list
atomic vault context --files src/
atomic intent new "Add the login flow"
# fill :::why, criteria, tasks (::file-ref), scope, constraints
atomic vault sync
atomic intent update <ID> --status in_progress
# ... agent session records turns automatically ...

# Verify & sign
# run checks, add ::verification records, mark tasks done, criteria met
atomic vault sync
atomic intent update <ID> --status done
atomic vault sync
atomic intent attest <ID>
atomic intent validate <ID>
atomic intent verify <ID>

# Review & land
atomic review --from feature-login --to dev --html
atomic change <HASH> && atomic diff -c <HASH> --word-diff
atomic provenance trace <HASH>
# Complete the team's independent review/publication policy when required
atomic insert preview feature-login --to dev
atomic view switch dev
atomic insert view feature-login --to dev
atomic conflicts --short
atomic status --short

# Git shim (optional)
atomic git import
atomic git shim enable && atomic git shim reconcile
atomic git push

# Share
atomic push
```

## What's Next

- [Your First Repository](./first-repository): a deeper dive into the local workflow  
- [Atomic Vault](./atomic-vault): the full intent lifecycle, review intents, and signed attestations  
- [Querying the Graph](./querying-the-graph): build the knowledge graph with `atomic query reindex --full`, then explore it with `atomic query search "login"` and `atomic query graph "login"`. (`atomic vault query` is an alias for `atomic query`.)  
- [Comparison with Git](./comparison-with-git): how Atomic differs from Git  
- [AI Agent Workflows](./ai-agent-workflows): provenance, session isolation, attestation details, and `atomic agent explain`  
- [Migrating from Git](./migrating-from-git) and [Git Shim](./git-shim): the two-way Git workflow  
- [Command Reference](/commands/overview): full documentation for every command
