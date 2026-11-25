---
sidebar_position: 1
title: Commands Overview
---

# Command Reference

Atomic provides a focused set of commands for managing repositories, recording changes, collaborating with remotes, and integrating with AI coding agents.

Every command listed here corresponds to a real subcommand in the `atomic` CLI binary. Run `atomic <command> --help` for full usage details.

## Quick Reference

| Command | Description |
|---------|-------------|
| [`init`](init.md) | Initialize a new Atomic repository |
| [`status`](status.md) | Show working copy status |
| [`conflicts`](conflicts.md) | List files in a conflicted state |
| [`add`](add.md) | Add files to be tracked |
| [`remove`](remove.md) | Remove files from tracking |
| [`move`](move.md) | Move or rename tracked files |
| [`record`](record.md) | Record changes from the working copy |
| [`revise`](revise.md) | Revise a change in-place |
| [`diff`](diff.md) | Show differences in the working copy |
| [`blame`](blame.md) | Show line-level ownership for a tracked text file |
| [`log`](log.md) | Show change history |
| [`change`](change.md) | Inspect a specific change |
| [`op`](op.md) | Inspect the immutable repository operation journal |
| [`compact`](compact.md) | Reclaim unused space in the repository database |
| [`insert`](insert.md) | Insert changes into a view |
| [`restore`](restore.md) | Restore working copy to last recorded state |
| [`stage`](git-shim.md#colocated-mode-atomic-stage--atomic-unstage) | Stage worktree content into the Git index (colocated mode) |
| [`unstage`](git-shim.md#colocated-mode-atomic-stage--atomic-unstage) | Move Git index entries back to the baseline (colocated mode) |
| [`split`](split.md) | Create a new view from an existing one |
| [`view`](view.md) | Manage views (create, switch, list, delete) |
| [`stash`](stash.md) | Temporarily save uncommitted changes |
| [`tag`](tag.md) | Manage tags (create, list, show, delete) |
| [`push`](push.md) | Push changes to a remote |
| [`pull`](pull.md) | Pull changes from a remote |
| [`clone`](clone.md) | Clone a remote repository |
| [`remote`](remote.md) | Manage named remote repositories |
| [`server`](server.md) | Manage server profiles (staging, production, etc.) |
| `repo` | Inspect local repository identity and metadata (no dedicated page yet) |
| [`org`](org.md) | Manage Atomic Storage organizations and members |
| [`workspace`](workspace.md) | Manage hosted workspaces [alias: `ws`] |
| [`project`](project.md) | Manage hosted projects and project remotes [alias: `proj`] |
| [`team`](team.md) | Manage organization teams and team members |
| [`identity`](identity.md) | Manage user identities and signing keys |
| [`agent`](agent.md) | Manage AI agent integration |
| [`doctor`](doctor.md) | Verify working-copy consistency and repair indexes |
| `diagnostics` | Print a read-only support report (no dedicated page yet) |
| [`git`](git.md) | Git interoperability (import, push, hooks) |
| [`git shim`](git-shim.md) | Colocated Git shim (reconcile, verify, publish, bindings) |
| [`sandbox`](sandbox.md) | Provision concurrent agent sandboxes (copy-on-write working trees) |
| [`session`](session.md) | Inspect the agent session ledger |
| [`query`](query.md) | Query the knowledge graph |
| [`vault`](vault.md) | Manage the vault (shared project knowledge store) |
| [`intent`](intent.md) | Record the "why": validate, attest, and verify intents |
| [`memory`](memory.md) | Record durable memories: validate, attest, and verify |
| [`provenance`](provenance.md) | W3C PROV projections for changes |
| [`unrecord`](unrecord.md) | Remove the last change from the current view |
| [`update`](update.md) | Check for available CLI updates |
| [`review`](review.md) | Local audit, intent context, and blast radius for recorded changes or views; explicit signed publication |
| [`completions`](completions.md) | Generate a shell completion script |

## Command Categories

### Working with Changes

The core workflow — track files, record changes, review diffs:

```bash
atomic add src/main.rs           # Track a file
atomic status                     # See what changed
atomic diff                       # Review the diff
atomic record -m "Add main"       # Record a change
atomic log                        # View history
```

- **[`add`](add.md)** — Add files to be tracked
- **[`remove`](remove.md)** / `rm` — Remove files from tracking
- **[`move`](move.md)** / `mv` — Move or rename tracked files
- **[`status`](status.md)** — Show modified, added, deleted, and untracked files
- **[`conflicts`](conflicts.md)** — List files in a conflicted state on the current view
- **[`diff`](diff.md)** — Show differences between working copy and last recorded state
- **[`blame`](blame.md)** — Show line-level ownership for a tracked text file
- **[`record`](record.md)** — Create a new change from tracked file modifications
- **[`revise`](revise.md)** — Modify a previously recorded change in-place
- **[`unrecord`](unrecord.md)** — Remove the last change (or a specific change) from the current view
- **[`log`](log.md)** — Display the history of changes on the current view
- **[`change`](change.md)** — Inspect details of a specific change by hash or sequence number
- **[`op`](op.md)** — Inspect the immutable repository operation journal (`op log`/`show`/`undo`/`restore`)
- **[`compact`](compact.md)** — Reclaim unused space in the repository database

### Repository Management

Create, clone, and restore repositories:

```bash
atomic init myproject             # Create a new repo
atomic clone https://...          # Clone from remote
atomic restore --force            # Discard uncommitted changes
```

- **[`init`](init.md)** — Initialize a new Atomic repository
- **[`clone`](clone.md)** — Clone an existing repository from a remote
- **[`restore`](restore.md)** — Restore the working copy to the last recorded state
- **[`split`](split.md)** — Create a new view from an existing one
- **[`git`](git.md)** — Import Git repositories into Atomic and sync back to Git
- **[`git shim`](git-shim.md)** — Colocated Git shim: reconcile, verify, switch, publish, and bind Git HEAD ↔ Atomic view state (0.20.0+)
- **[`stage`](git-shim.md#colocated-mode-atomic-stage--atomic-unstage)** / **[`unstage`](git-shim.md#colocated-mode-atomic-stage--atomic-unstage)** — Project the Git index from Atomic state in colocated mode

### Knowledge Graph & Vault

Search the knowledge graph and manage the shared project knowledge store:

```bash
atomic query search "authentication"   # Keyword search over the graph
atomic query code "issue_token" -t rs  # Search source content
atomic vault context --intent PIMO-1   # Memories relevant to a task
```

- **[`query`](query.md)** — Search the knowledge graph (keywords, neighbors, code, RAG)
- **[`vault`](vault.md)** — Manage the shared knowledge store (memories, intents, goals)
- **[`provenance`](provenance.md)** — Project and sign W3C PROV for a change

### Views

Views are Atomic's equivalent of branches — but they're filtered perspectives on the same graph, not forks:

```bash
atomic view create feature-auth   # Create a view
atomic view switch feature-auth   # Switch to it
atomic view list                  # List all views
atomic view delete old-feature    # Delete a view
```

- **[`view`](view.md)** — Create, switch, list, and delete views
- **[`stash`](stash.md)** — Temporarily save uncommitted changes to an orphan view

### Review & Publication

Inspect recorded work, evaluate remaining risks, and attest the decision before
inserting separately. These native commands do not launch an agent or LLM:

```bash
atomic review --from feature-auth --to dev --html
atomic review publish --from feature-auth --to dev --dry-run --json
# After evaluating the generated template and every outstanding issue:
atomic review publish --from feature-auth --to dev --evaluation <FILE> --identity reviewer
atomic review publish inspect
```

- **[`review`](review.md)** — Change, turn, intent, snapshot, and paired-view inspection. Summary holds report-wide context; Anti-slop, Conformance, and Blast radius focus on evidence.
- **[`review publish`](review.md#publication)** — An existing trusted identity attests all three pass evaluations and explicitly named accepted degradation. Evidence readiness stays separate from insertion disposition; no automatic insert or push.
- **[Evaluate and publish a review](/guides/publish-evaluated-review)** — Full workflow, artifact structure, stale scope, and supersession.

### Remote Operations and Atomic Storage

Synchronize with remote repositories and manage hosted organizations,
workspaces, projects, and teams:

```bash
atomic identity new alice-acme --email alice@acme.com --set-default
atomic identity register https://atomic.storage
atomic org create acme --email team@acme.com
atomic workspace create platform --visibility private --org acme
atomic project create api --workspace platform --kind rust --org acme
atomic team create engineering --visibility visible --org acme

atomic project init api --workspace platform --kind rust --org acme
atomic push                       # Push changes to default remote
atomic pull                       # Pull changes from default remote
```

- **[`org`](org.md)** — Create organizations and manage members
- **[`workspace`](workspace.md)** — Create, list, update, and delete hosted workspaces
- **[`project`](project.md)** — Create hosted projects and configure local remotes
- **[`team`](team.md)** — Create teams and manage team members
- **[`push`](push.md)** — Upload local changes to a remote
- **[`pull`](pull.md)** — Download and insert changes from a remote
- **[`clone`](clone.md)** — Create a new local repository from a remote
- **[`remote`](remote.md)** — Add, remove, list, and configure named remotes
- **[`server`](server.md)** — Manage server profiles (staging, production, etc.)

### Tags

Named state snapshots for marking releases and sync points:

```bash
atomic tag create v1.0.0 -m "Release 1.0"
atomic tag list
atomic tag show v1.0.0
```

- **[`tag`](tag.md)** — Create, list, show, and delete tags

### Identity

Manage user identities for signing changes and Atomic Storage authentication:

```bash
atomic identity new alice-acme --email alice@acme.com --set-default
atomic identity register https://atomic.storage
atomic identity list
atomic identity whoami
```

- **[`identity`](identity.md)** — Create, list, show, register, and delete identities

### AI Agent Integration

Turn-level recording for AI coding agents with full provenance:

```bash
atomic agent enable --agent claude-code
atomic agent status --verbose
atomic agent explain <session-id> --all --save
```

- **[`agent`](agent.md)** — Enable, disable, and manage AI agent hooks for all supported agents (see the [integration matrix](/agents/installing-agent-integrations))
- **[`agent lifecycle`](agent-lifecycle.md)** — Declare and track managed runs for orchestrated agents
- **[`agent identity`](agent.md#agent-identity)** — Select or inspect the agent identity that recording hooks sign as
- **[`agent repair`](agent.md#repair)** — Resume a managed session under leases while retaining durable evidence
- **[`session`](session.md)** — Inspect, fork, and rebuild the agent session ledger
- **[`sandbox`](sandbox.md)** — Provision concurrent agent sandboxes and OCI images

### Diagnostics

Inspect and verify repository state:

```bash
atomic conflicts                  # List files in a conflicted state
atomic doctor check               # Verify the working copy matches the graph
```

- **[`conflicts`](conflicts.md)** — List conflicted files, with the kind and line of each conflict
- **[`doctor`](doctor.md)** — Verify working-copy consistency (materialization drift + conflict honesty) and repair derived indexes
- **`diagnostics`** — Print a read-only support report for issue triage
- **[`update`](update.md)** — Check for available CLI updates and print the upgrade path

## Global Options

These flags are available on every command:

| Flag | Description |
|------|-------------|
| `-v`, `--verbose` | Enable verbose output for debugging |
| `--no-color` | Disable colored output (useful for piping) |
| `-V`, `--version` | Print version information |
| `-h`, `--help` | Display help for a command |

## Basic Workflow

```bash
# 1. Initialize
atomic init myproject
cd myproject

# 2. Create and track files
echo 'fn main() {}' > src/main.rs
atomic add src/main.rs

# 3. Record
atomic record -m "Initial commit"

# 4. Create a view for a feature
atomic view create feature-auth --switch

# 5. Make changes, record, review
atomic status
atomic diff
atomic record -m "Add authentication module"

# 6. Push to remote
atomic remote add origin https://api.atomic.dev/acme/project/code
atomic push
```

## AI-Assisted Workflow

```bash
# 1. Enable agent hooks
atomic agent enable --agent claude-code

# 2. Work with your AI agent — turns are recorded automatically

# 3. Review what happened
atomic log
atomic agent status --verbose

# 4. Generate reasoning summaries
atomic agent explain <session-id> --all --save

# 5. Push everything (changes + provenance + session data)
atomic push
```

## Getting Help

```bash
# Top-level help
atomic --help

# Help for a specific command
atomic record --help
atomic view --help
atomic agent enable --help
```
