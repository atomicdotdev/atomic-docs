---
sidebar_position: 30
title: git shim
description: Keep a Git branch and an Atomic view in sync, verify their contents, and create a local branch for review.
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# atomic git shim

Run `atomic git shim enable` in a clean Git clone to connect the checked-out branch to an Atomic view. Follow the [human workflow](/getting-started/using-git-shim#record) or the [agent workflow](/getting-started/using-git-shim#agent) to open a Git pull request.

**The human and agent workflows require Atomic CLI 0.25.0 or later.** Check with `atomic --version`.

:::note Platform support

Linux and macOS. Windows shim support has not been validated.

:::

<CommandReference name="git shim" />

## Synopsis

```bash
# Setup
atomic git shim enable [OPTIONS]
atomic git shim mirror-ignores

# Day-to-day workflow
atomic git shim sync          # alias for reconcile
atomic git shim verify
atomic git shim status
atomic git shim switch <VIEW>
atomic git shim branch [NAME] [--view <VIEW>]

# Bindings
atomic git shim binding <SUBCOMMAND>

# Enforcement
atomic git shim verify-receive [--unprotected <REF>...]

# Watcher
atomic git shim watch [--once] [--poll-ms <MS>]

# Migration & recovery
atomic git shim cutover [--rollback]
atomic git shim review [--view <VIEW>]
atomic git shim disable
```

## Description

An Atomic record creates a Git commit in the same checkout. After Git advances, run `atomic git shim sync` to bring those commits into the mapped view. A new agent session can also reconcile a clean checkout.

## Setting up

### 1. Check the checkout

Start with a clean Git checkout with at least one commit. Enablement imports the current branch if needed. For a custom import, follow [Git Fundamentals and Import](/getting-started/migrating-from-git#git-import) first. For agent sessions, check `atomic identity list` and [configure a default identity](/getting-started/quick-start) before enabling.

### 2. Enable the shim

Atomic uses or creates a local signing key at `<config-dir>/shim-binding.key`. To use a key your team provisioned, pass `--binding-key-file <FILE>` when enabling the shim.

```bash
atomic git shim enable
```

After confirming the Anchor and checkpoint, check the mapping and the working copy.

```bash
atomic status
atomic git shim status
atomic git shim verify
```

`enable`:

- Installs Atomic's advisory Git hook dispatchers (see [Hooks are advisory](#hooks-are-advisory) below)
- Sets `[git.shim] enabled = true` in `.atomic/config.toml`
- Proves Git and Atomic agree (repository, index, and working copy), then creates a **signed Anchor binding** and a verified working-copy checkpoint
- Configures fetch refspecs for `refs/atomic/bindings/*` and `refs/atomic/views/*` on the selected remote (default `origin`), so bindings transfer with every `git fetch`

| Option | Description |
|--------|-------------|
| `--binding-key-file <FILE>` | File holding the hex-encoded 32-byte Ed25519 secret key that signs the Anchor binding. Defaults to the managed local key |
| `--no-anchor` | Install hooks and opt in without creating a signed Anchor binding |
| `--mirror-ignores` | Consent to mirroring `.atomicignore` into a managed `.git/info/exclude` block. Without it, ignore-policy differences are reported as a divergence instead |
| `--adopt-atomic` | Explicit remediation: project the current Atomic state onto Git HEAD through the safe Atomic-origin path before anchoring. Refuses dirty worktrees; never silently merges |
| `--adopt-git` | Explicitly unavailable until Phase 9 foreign synthesis (CB-9B/9C) |
| `--with-changes-pack` | Attach the bounded `changes.pack` fallback to the Anchor binding's tree (RFC §8.6, CB-10B): the hash-verified V3 change files of the effective closure, for receivers that cannot reach an Atomic remote. Private sidecars and unhashed bodies never enter the pack; assembly refuses them closed |
| `--remote <REMOTE>` | Remote to configure the RFC §8.6 fetch refspecs on (default: `origin`) |
| `--no-refspecs` | Skip the RFC §8.6 fetch-refspec configuration (local-only repos) |

Atomic leaves custom hook paths, foreign scripts, and symlinks untouched. Follow any integration instructions printed by the CLI.

### 3. Verify

```bash
atomic git shim verify
```

Read-only comparison of Git HEAD against the current Atomic view. Clean output plus empty `atomic status --short` and `git status --porcelain` means both systems agree.

## The development workflow

Start a draft from the imported view. A record on a draft can leave Git at a detached HEAD. Use [`atomic git shim branch`](#branch) to name a local Git branch for review. Push the named branch separately when ready.

After the pull request merges, [pull and sync the shared view](/getting-started/using-git-shim#after-merge). **No manual draft insertion is required.** Use `atomic insert preview DRAFT --to main` to check original change IDs. If changes still appear, [inspect the merge evidence](/getting-started/using-git-shim#squash-merge-detection).

### Keeping both sides in sync

| Command | What it does |
|---------|--------------|
| `atomic git shim reconcile` | Sync Git HEAD and the current Atomic view. Also available as `atomic git shim sync` |
| `atomic git shim verify` | Read-only comparison of Git HEAD and the current Atomic view. Changes nothing |
| `atomic git shim status` | Per-view ref-mapping status: `Synchronized`, `GitAhead`, `AtomicAhead`, `Diverged`, or `Unrepresentable`, with explicit remediation for each |
| `atomic git shim switch <view>` | Switch Git and Atomic together to an existing view. Requires an already-mapped branch; it does not create one |
| `atomic status --git` | Git-style staging status for the supported subset of Git semantics (`--json` available). Not full porcelain compatibility |

## Hooks are advisory

`enable` installs five Atomic-owned Git hook dispatchers:

| Git event | Hook | What it records |
|-----------|------|-----------------|
| `git checkout` / `git switch` | `post-checkout` | Checkout evidence; schedules reconciliation |
| `git commit` | `pre-commit` | Authenticated commit-time capture for managed agent sessions |
| `git rebase` / rewrites | `post-rewrite` | Rewrite evidence (operation linkage) |
| Ref movements | `reference-transaction` | Which refs moved |
| `git push` | `pre-push` | Local advisory provenance verification |

What they **don't** do:

- They never run an import or rewrite history behind your back
- They never block a Git operation — a hook failure stays advisory (`|| true`), with one deliberate exception: a `pre-push` refusal blocks *this machine's* push only
- They are not the guarantee. `git push --no-verify`, a removed hook, or another client bypasses them entirely; the receiving side must enforce its own checks

Atomic only writes a hook file when it is missing or already an exact Atomic-owned dispatcher. Anything else — custom hooks, symlinks, foreign scripts — is reported and left byte-for-byte untouched.

## Subcommands

### `git shim reconcile` — Sync Git HEAD and the Current View

```bash
atomic git shim reconcile
```

Use `atomic git shim status` to inspect the mapping first. Both `atomic git shim sync` and `atomic git shim reconcile` can import Git commits or export Atomic changes. Run `atomic git shim verify` afterward to check the result.

### `git shim verify` — Read-Only Comparison

```bash
atomic git shim verify
```

Read-only comparison of Git HEAD and the current Atomic view. Safe to run at any time; reports divergence without changing anything.

### `git shim switch` — Coordinated View Switch

```bash
atomic git shim switch <VIEW>
```

Switch Git and Atomic together to an existing view, so the Git checkout and the Atomic view never disagree about what is checked out. Requires an already-mapped branch; it does not create one.

### `git shim status` — Reconciliation Status

```bash
atomic git shim status
```

Report per-view ref-mapping reconciliation status (CB-10A). Use this to answer "is the shim's view of Git HEADs current?"

Each view reports one of: `Synchronized`, `GitAhead`, `AtomicAhead`, `Diverged`, or `Unrepresentable`, with explicit remediation for each state.

<span id="git-shim-publish--publish-a-draft-view-to-a-git-branch" />

### `git shim branch` — Create or update a local Git branch {#branch}

```bash
atomic git shim branch [NAME] [--view <VIEW>]
```

Creates or fast-forwards a **local Git branch** to the draft’s verified Git commit. The Atomic view stays a draft. Nothing is sent to a remote.

| Starting point | Command |
| --- | --- |
| Current draft, first time | `atomic git shim branch review/auth` |
| Specific draft, first time | `atomic git shim branch review/auth --view feature-auth` |
| Current draft with a mapped branch | `atomic git shim branch` |
| Specific draft with a mapped branch | `atomic git shim branch --view feature-auth` |

Record or sync first so the draft has a Git commit. Later records advance the mapped branch automatically. [Review the local diff](/getting-started/using-git-shim#branch) before [pushing with Git](/getting-started/using-git-shim#push). For agent work, end the session before pushing so the hook can sign the attestation.

### `git shim enable` — Enable the Advisory Checkout Shim

```bash
atomic git shim enable [OPTIONS]
```

Enable the advisory Git checkout event shim and anchor shim state. See [Setting up](#2-enable-the-shim) for the full workflow, option table, and hook-dispatcher details.

### `git shim mirror-ignores` — Mirror Ignore Rules

```bash
atomic git shim mirror-ignores
```

Mirror `.atomicignore` into the managed `.git/info/exclude` block. Explicit consent is required because it writes to Git's own configuration area. The same consent is available at enable time via `--mirror-ignores`; without it, ignore-policy differences are reported as a divergence.

### `git shim binding` — Immutable Git State Bindings

```bash
atomic git shim binding <SUBCOMMAND>
```

Bindings are signed, immutable claims that tie a Git HEAD to an Atomic view state. They are how a receiver can prove that a Git commit and an Atomic graph state belong together.

Git history alone can't prove that two commits represent the same change — squash merges and rebases rewrite history. Bindings close that gap: signed, immutable records of "Git state X corresponds exactly to Atomic state Y."

```bash
# Sign and publish a binding for current Git HEAD and the Atomic view
atomic git shim binding publish

# Verify a published binding (signature, bound fields, Git content)
atomic git shim binding verify <id>

# Fetch a binding's change closure (Atomic remote first, changes.pack fallback)
atomic git shim binding fetch <id> --remote origin

# Restore a binding's exact original state into a view
atomic git shim binding resurrect <id>

# Publish stored bindings that lack their create-only ref (bounded, idempotent)
atomic git shim binding queue --remote origin
```

| Subcommand | Description |
|------------|-------------|
| `publish` | Sign and publish a binding for the current Git HEAD and Atomic view using the managed local key or a hex-encoded 32-byte Ed25519 secret key supplied with `--key-file <KEY_FILE>`. Optional: `--with-changes-pack` (RFC §8.6 bounded `changes.pack` fallback), `--with-conflicts-pack` (RFC §8.3, CB-8B — complete conflict-object pack, identity-verified against the conflict snapshot's `atomic-conflict <hash>` header at restore time) |
| `verify` | Verify a published binding: signature, bound fields, and Git content |
| `fetch` | Fetch a published binding's change closure: Atomic remote first, bounded `changes.pack` fallback (RFC §8.6, CB-6B) |
| `resurrect` | Resurrect a published binding's exact original state into a view (RFC §5.2, CB-6C): closure fetch (remote first, pack fallback), isolated projection proof against the bound Git tree and SetId, then exact membership restoration in binding Merkle order |
| `queue` | Bounded create-only publication queue (RFC §8.6, §8.5, CB-10B). Options: `--remote <REMOTE>`, `--max <MAX>`, `--degraded-head-fallback` |

Bindings publish to `refs/atomic/bindings/<shard>/<id>` and view refs to `refs/atomic/views/*` — create-only, never force-updated. For servers that reject that namespace, `binding queue --degraded-head-fallback` uses `refs/heads/atomic/bindings/*` instead. Those refs look like ordinary branches and can be disturbed by ordinary branch tools; the fallback is never selected automatically. Check what actually published with `git ls-remote`.

#### Trust

A valid signature does not make an unknown signer trusted. Repository trust settings live under `[git.trust]` in `.atomic/config.toml`: explicitly revoked signers stay revoked, and unknown signers' provenance is not trusted for publication.

### `git shim review` — Squash/Rewrite Candidates

```bash
atomic git shim review [--view <VIEW>]
```

Review squash/rewrite candidates with their evidence and identity limits (CB-9B). Use this after an upstream history rewrite to see what the shim believes was squashed or rewritten, and which identities vouch for it.

### `git shim verify-receive` — Receiving-Side Verifier

```bash
atomic git shim verify-receive [--unprotected <REF>...]
```

Trusted receiving-side verifier (CB-12B, RFC §10.4/§12.10). Run on a remote/receiver to check pushed refs against managed provenance. Deploy it as a server `pre-receive`/`update` hook, or behind a required CI status check.

It reads Git's ref-update lines from stdin and refuses protected updates whose ingested state carries managed-session changes with missing, tampered, untrusted, or incomplete evidence. Everything fails closed by default; `--unprotected` exempts named ref prefixes from verification as an explicit deployment choice.

### `git shim watch` — Reactive Reconciliation

```bash
atomic git shim watch [--once] [--poll-ms <MS>]
```

The shim watcher is a daemon that notices Git metadata changes and reconciles reactively (CB-13D, optional). It's an accelerator, never the guarantee. It is disabled by default; enable it after `git shim enable` by editing `.atomic/config.toml` (edit the existing tables — don't append duplicates):

```toml
[git]
watch = "auto"

[git.shim]
enabled = true

[git.shim.watch]
enabled = true
```

```bash
atomic git shim watch --once   # exactly one reactive pass, then exit
atomic git shim watch          # foreground loop until Ctrl-C
```

The watcher waits for a quiet moment (no Git index/ref locks, no in-flight operations), then reconciles **metadata only** — it never writes working files and never moves Git refs. `git.watch = "off"` overrides watcher consent; disabling the shim stops the loop.

| Option | Description |
|--------|-------------|
| `--once` | Run exactly one reactive pass and exit (test/equivalence mode) |
| `--poll-ms <POLL_MS>` | Metadata re-observation interval in milliseconds (default: 500) |

### `git shim cutover` — Switch to the Colocated Shim

```bash
atomic git shim cutover [--rollback]
```

Cut the repository over to the colocated shim (CB-13B). Verified and shared-head gated. `--rollback` rolls the verified cutover back.

If you used the earlier hook-based shadow sync (hooks running `atomic git import --incremental` automatically), `cutover` migrates the repository to the colocated shim and ends the two-writer window:

```bash
atomic git shim enable               # explicit opt-in first
atomic git shim cutover              # readiness-checked, journaled transition
atomic git shim cutover --rollback   # roll back the most recent verified cutover
```

Cutover requires shim consent and passing readiness checks; it reports and refuses on foreign hooks, remotes, or unsupported state rather than migrating partially. Rollback works only while the shared repository head still denotes that cutover.

:::warning Record failure with `git-bridge-cutover`

A known limit: a `record` can save its Atomic change and then fail with `git-bridge-cutover` when legacy shadow projection runs. Check `atomic log`, `atomic op log`, and both statuses before retrying — do not delete anything.

:::

## Colocated Mode: `atomic stage` / `atomic unstage`

Use [atomic stage](stage.md) and [atomic unstage](unstage.md) to select Git index content. Atomic must already track the paths.

```bash
atomic stage [PATH]...     # Stage worktree content into the Git index (colocated mode)
atomic unstage [PATH]...   # Move Git index entries back to the baseline without touching the worktree
```

| Option | Description |
|--------|-------------|
| `--dry-run` | Show what would be staged/unstaged without writing the index |

`unstage` never touches the worktree: it only moves index entries back to the baseline, mirroring how Atomic records content rather than index state.

## Disabling and recovery

### `git shim disable` — Roll the Shim Back

```bash
atomic git shim disable
```

The command disables the shim in repository configuration, removes Atomic-owned shim hooks, and clears the shim line from `atomic status`. Git commits and Atomic changes remain available. Run `atomic git shim enable` to reconnect.

### Recovery operations

Operations that move refs journal their plans and outcomes. Inspect and undo them:

```bash
atomic op log
atomic op show <id>
atomic op undo <id>     # apply a supported inverse, with state checks
atomic op restore <id>  # replay a supported operation
```

:::warning Never delete state to "fix" the shim

Never delete `.atomic/`, `.vault/`, shelves, or Git objects to "fix" a shim failure. They can hold the only copy of pending work or recovery data. Use `reconcile`, `verify`, and the `op` commands instead.

:::

Shim events are also appended to `.atomic/bridge/events.jsonl` (capped at 4 MiB). It's diagnostic telemetry — not fsynced, and never a substitute for the durable operation journal.

## Known limits

- `atomic git shim enable --adopt-git` (adopting a foreign Git state without an Atomic-origin projection) is not yet available.
- `atomic status --git` covers a supported subset of Git porcelain semantics, not all of it.
- Local hooks prove nothing about a remote that accepts unchecked pushes — deploy `verify-receive` where provenance must be enforced.

## See Also

- [git](git.md) — `git import`, `git push` (including the conflict-export refusal), and hook management
- [op](op.md) — the journal where the shim records its metadata, and the `undo`/`restore` recovery path
- [status](status.md) — `atomic status --git` staging status
- [Git Fundamentals and Import](/getting-started/migrating-from-git) — Import walkthrough and going Atomic-only
- [AI Agent Workflows](/getting-started/ai-agent-workflows) — provenance tracking with agents
