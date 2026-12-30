---
sidebar_position: 21
title: git
description: Import Git history into Atomic, verify the result, and publish changes back to a Git branch.
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# atomic git

Git interoperability commands.

<CommandReference name="git" />

## Synopsis

```bash
atomic git <SUBCOMMAND>
atomic git import [--dry-run] [-b <BRANCH>] [--all] [--incremental] [-k <KIND>] [--no-vault] [--with-crdt] [--stream | --no-stream] [--stream-window-mib <MIB>] [--agent-mode]
atomic git push [-m <MESSAGE>] [--no-push] [--remote <REMOTE>] [-b <BRANCH>] [--allow-conflict-markers] [--allow-conflicts]
atomic git hooks <SUBCOMMAND>
atomic git shim <SUBCOMMAND>
```

## Description

Run these commands inside a Git checkout.

- **`git import`** creates an Atomic repository alongside Git and imports the selected history.
- **`git push`** exports the current state to Git and can push outgoing commits to a Git remote.
- **`git hooks`** manages the advisory Git hook dispatchers.
- **`git shim`** coordinates the Git checkout and Atomic views. See the [shim reference](git-shim.md).

## Subcommands

### `git import` — Import a Git Repository

#### Synopsis

```bash
atomic git import [OPTIONS]
```

Run inside a Git checkout. The default import follows the selected branch’s first-parent history. A merge can include files from a side branch whose commits have no separate entries on that path.

A **fresh** repository imports through the rolling stream by default: first-parent history as graph-only changes, with a live dashboard when stdout is a terminal. It verifies the final Git tree rather than every historical state and does not synthesize historical CRDT identities. `--no-stream` selects the ordinary importer — the path with full semantic lifecycle support, and the one `--with-crdt`, `--incremental`, `--all`, and imports into an existing Atomic repository already take.

#### Options

| Option | Description |
|--------|-------------|
| `--dry-run` | Preview what would be imported without creating an Atomic repository |
| `-b, --branch <BRANCH>` | Import a specific branch instead of the default branch |
| `--all` (alias `--all-branches`) | Import all local branches as separate views |
| `--incremental` | Only import commits not already in Atomic |
| `-k, --kind <KIND>` | Project kind for the `.atomicignore` template |
| `--no-vault` | Skip vault initialization |
| `--with-crdt` | Eagerly build the semantic (Trunk → Branch → Leaf) layer during import; selects the ordinary importer |
| `--stream` | Force the rolling first-parent graph stream. Conflicts with `--no-stream`, `--with-crdt`, `--incremental`, and `--all` |
| `--no-stream` | Use the ordinary importer instead of the default rolling stream. Conflicts with `--stream` |
| `--stream-window-mib <MIB>` | MiB budget for queued Git blob reservations and prepared stream batches (default 32, range 1–256). Not a total process-memory limit. Requires a streaming import |
| `--agent-mode` | A special mode for agents doing the importing |

#### Examples

```bash
# Preview the import first
atomic git import --dry-run

# Check the local branches included in an all-branch preview
atomic git import --all --dry-run
```

### `git push` — Push Atomic State to Git

#### Synopsis

```bash
atomic git push [OPTIONS]
```

Exports the current Atomic state to Git. A local projection commit may already exist after `atomic record`. If a commit is needed, Atomic creates it locally before pushing. Check `git log` for outgoing commits even when the command reports nothing to commit.

#### Options

| Option | Description |
|--------|-------------|
| `-m, --message <MESSAGE>` | Custom commit message. If not provided, synthesizes from Atomic change messages |
| `--no-push` | Don't push to remote after committing |
| `--remote <REMOTE>` | Remote name to push to (default: `origin`) |
| `-b, --branch <BRANCH>` | Target branch to push to on the remote. Defaults to the current branch. The commit is still created on the current branch; this only changes the remote destination (useful for pushing the current view's state to a PR branch) |
| `--allow-conflicts` | Explicitly allow exporting a view with unresolved Atomic conflicts to a remote (RFC §8.3, CB-8B). **Refused by default for every remote export.** The flag does NOT bypass any other gate: the complete conflict-object pack must already be published and verify against the current conflict set, and signing, trust, lease, and publication policy all still apply. Never passed by automation |
| `--allow-conflict-markers` | Commit even if the working copy still contains unresolved conflict markers. Off by default, mirroring `atomic record`; the shadow-sync turn-end hook must never pass this |

#### Manual export {#manual-export}

Use this for an occasional export from an imported checkout. If you’re working on a shim draft, [create a local review branch](/getting-started/using-git-shim#branch) instead.

Choose the local branch before editing. To keep `main` unchanged in a fresh trial, create a dedicated branch with `git switch -c export/shipping` before [importing it](/getting-started/migrating-from-git#git-import). After recording, confirm the branch, view, and remote. Resolve conflicts or verification failures before continuing.

```bash
git status -sb
git remote -v
atomic view list
atomic conflicts
atomic git shim verify
```

**`--no-push` can create a local commit.** Inspect outgoing history even if Git reports nothing to commit. This example compares the result with `origin/main`.

```bash
atomic git push --no-push -m "Document free shipping"
git fetch origin
git log --oneline origin/main..HEAD
git diff origin/main...HEAD
```

When ready, choose an unused remote branch. The `--branch` option selects the destination and leaves your current local branch unchanged.

```bash
atomic git push --remote origin --branch review/free-shipping
```

### `git hooks` — Manage the Advisory Shim Dispatchers

#### Synopsis

```bash
atomic git hooks <SUBCOMMAND>
```

#### Subcommands

| Subcommand | Description |
|------------|-------------|
| `install` | Install or refresh the advisory shim dispatchers |
| `uninstall` | Remove every Atomic-owned shim dispatcher (foreign hooks are kept) |
| `status` | Show advisory shim hook status |

```bash
atomic git hooks install
atomic git hooks status
atomic git hooks uninstall
```

The dispatchers are advisory: they notice Git checkout events so the shim can reconcile on demand; they do not silently rewrite either side. See [git shim](git-shim.md) for the reconciliation commands they feed.

## See Also

- [git shim](git-shim.md) — colocated shim: reconcile, verify, branch, bindings
- [op](op.md) — the immutable operation journal shim metadata is recorded into
- [pull](pull.md) / [push](push.md) — Atomic-native remote sync
- [clone](clone.md) — Clone a remote Atomic repository
- [Git Shim guide](/getting-started/using-git-shim) — Verified Git interop walkthrough
- [Git Fundamentals and Import](/getting-started/migrating-from-git) — Import walkthrough
