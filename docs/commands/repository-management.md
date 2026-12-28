---
sidebar_position: 2
title: Repository Management
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# Repository Management

Commands for creating, cloning, and managing Atomic repositories.

<CommandReference name="repository-management" />

## Commands

| Command | Description |
|---------|-------------|
| [`repo`](repo.md) | Inspect local project identity |
| [`git`](git.md) | Import history or publish to Git |
| [`git shim`](git-shim.md) | Coordinate a colocated Git checkout |
| [`update`](update.md) | Check the CLI upgrade path |
| [`init`](init.md) | Initialize a new Atomic repository |
| [`clone`](clone.md) | Clone an existing repository from a remote |
| [`restore`](restore.md) | Restore working copy to the last recorded state |
| [`split`](split.md) | Create a new view from an existing one |

## Creating a Repository

### From scratch

```bash
# Initialize in the current directory
atomic init

# Initialize with a custom view name
atomic init --view main

# Initialize with project-specific ignore patterns
atomic init --kind rust
```

This creates the `.atomic/` directory structure:

```
.atomic/
├── pristine/          # Graph database (redb)
├── changes/           # Content-addressed change files
├── config.toml        # Repository configuration
├── current_view       # Active view name
└── working_copy_id    # Working copy state
```

### From a remote

```bash
# Clone a repository
atomic clone https://acme.atomic.storage/workspaces/platform/projects/core/code

# Clone into a specific directory
atomic clone https://acme.atomic.storage/workspaces/platform/projects/core/code myproject
```

## Restoring the Working Copy

The `restore` command discards uncommitted changes and restores the working copy to the last recorded state (the legacy name `reset` still works as an alias):

Preview the file first and check for any edits you want to keep.

```bash
atomic restore --dry-run src/main.rs
```

To discard the unrecorded edits in that file, run the following command.

```bash
atomic restore src/main.rs
```

## Splitting Views

The `split` command creates a new view by forking from an existing one. All changes from the source view are inherited by the new view:

```bash
# Split from current view
atomic split experimental

# Split and switch to the new view
atomic split feature-auth --switch
```

This is equivalent to `atomic view create <NAME> --from <SOURCE>`.

## See Also

- [Working with Changes](working-with-changes.md) — Recording and reviewing changes
- [View](view.md) — Managing views
- [Remote Operations](remote-operations.md) — Push, pull, and clone