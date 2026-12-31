---
sidebar_position: 14
title: Remote Operations
description: Connect a remote, preview a transfer, and synchronize changes between local views and Atomic Storage.
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# Remote Operations

Commands for synchronizing your repository with remote servers and managing hosted Atomic Storage resources. Atomic uses a simple push/pull model where changes are content-addressed — the same change hash means the same content everywhere.

<CommandReference name="remote-operations" />

## Commands

| Command | Description |
|---------|-------------|
| [`server`](server.md) | Set the server profile for management commands |
| [`push`](push.md) | Upload local changes to a remote repository |
| [`pull`](pull.md) | Download and apply changes from a remote |
| [`clone`](clone.md) | Create a new local repository from a remote source |
| [`remote`](remote.md) | Add, remove, list, and configure named remotes |
| [`org`](org.md) | Manage Atomic Storage organizations and members |
| [`workspace`](workspace.md) | Manage hosted workspaces |
| [`project`](project.md) | Manage hosted projects and configure remotes |
| [`hook`](hook.md) | Manage project webhook subscriptions for CI |
| [`team`](team.md) | Manage organization teams and team members |

## How Remotes Work

Remotes are named references to repository URLs stored in `.atomic/config.toml`. They let you use short names like `origin` instead of full URLs:

```bash
# Configure once
atomic remote add origin https://acme.atomic.storage/workspaces/platform/projects/core/code

# Use the short name everywhere
atomic push
atomic pull
```

## Sync Model

Unlike Git which transfers commits and refs, Atomic syncs **changes** and **Merkle states**:

1. **Compare states** — Your local view's Merkle state is compared with the remote's
2. **Find missing changes** — Changes present locally but not remotely (or vice versa)
3. **Transfer changes** — Only the missing changes are uploaded or downloaded
4. **Apply** — Downloaded changes are applied to the local graph

Because changes are content-addressed (identified by their Blake3 hash), the same change always produces the same hash. There's no ambiguity about what's been synced.

## Typical Workflow

### Setting up a new hosted project

If you created a project in [Quick Start](/getting-started/quick-start), use the VCS URL as shown in [Your First Repository](/getting-started/first-repository).

For a **new** project in an existing workspace, start in the local repository. Check [access](/teams/overview) and confirm `origin` is free.

```bash
atomic workspace show platform --org acme
atomic remote -v
```

```bash
atomic project init myproject --workspace platform --kind rust --org acme
atomic remote -v
```

Check that the address ends in `/workspaces/platform/projects/myproject/code` before pushing.

### Collaborating

```bash
# Pull latest changes from teammates
atomic pull

# Record your work
atomic record -m "Add authentication module"

# Push your changes
atomic push
```

### Working with multiple remotes

```bash
# Add both origin and upstream
atomic remote add origin https://acme.atomic.storage/workspaces/platform/projects/core/code
atomic remote add upstream https://community.atomic.storage/workspaces/oss/projects/atomic/code

# Push to your origin by default
atomic push

# Pull from upstream explicitly
atomic pull upstream
```

## What Gets Pushed

Every `atomic push` sends the complete change including:

- **Hunks** — The graph operations (file diffs)
- **Semantic layer** — FileOps for line/token-level display
- **Provenance** — AI model, tokens, cost (if AI-assisted)
- **Session envelope** — Turn metadata (if recorded by an agent)
- **Transcript** — Conversation data (unhashed, redactable)

The server reconstructs session timelines, usage dashboards, and code review data entirely from the changes it receives. No separate sync protocol needed.

## See Also

- [org](org.md) — Managing organizations and members
- [workspace](workspace.md) — Managing hosted workspaces
- [project](project.md) — Managing hosted projects
- [hook](hook.md) — Managing project webhook subscriptions for CI
- [team](team.md) — Managing organization teams
- [remote](remote.md) — Managing named remotes
- [push](push.md) — Pushing changes
- [pull](pull.md) — Pulling changes
- [clone](clone.md) — Cloning repositories
- [init](init.md) — Initializing a new repository