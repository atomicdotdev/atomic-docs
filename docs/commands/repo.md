---
title: repo
description: Inspect Atomic’s stable local project identifier and understand when adoption or a fork would replace it.
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# atomic repo

Inspect the stable identity of a local project. This identifies the repository. The [signing identity](identity.md) identifies who signs work, and a [remote](remote.md) stores a server address.

<CommandReference name="repo" />

## Check the current project

Run these commands inside an Atomic repository.

```bash
atomic repo identity show
atomic remote -v
```

Use JSON to compare the `project` and `urn` fields across two copies.

```bash
atomic repo identity show --json
```

If the addresses differ but the project IDs agree, check the configured remotes before changing the identity.

## Decide whether the identity should change

| Goal | Operation | Effect |
| --- | --- | --- |
| Compare two copies | `atomic repo identity show` | Reads the current identifier |
| Associate a local copy with the same project as a remote | `atomic repo identity adopt --remote origin` | Replaces the local identity with the remote’s identity |
| Give an independent project its own identity | `atomic repo identity fork` | Replaces the local identity with a fresh one |

Before adopting or forking, save the current identity output and confirm the intended project with your team. Adoption defaults to `origin`. After either operation, run `atomic repo identity show` again and verify the result. For a new line of work in the same project, create a [draft view](view.md) instead.
