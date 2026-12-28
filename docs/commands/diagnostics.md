---
title: diagnostics
description: Collect a read-only Atomic support report and check what information is available before sharing it.
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# atomic diagnostics

Collect a read-only support report when you need to explain a problem with the CLI, a repository, an agent integration, or the Git shim.

<CommandReference name="diagnostics" />

## Inspect the report

Run the command from the affected working directory. Running it outside an Atomic repository still gives you information about the local installation.

```bash
atomic diagnostics
```

For a structured report, use the JSON form.

```bash
atomic diagnostics --json
```

Check the CLI version, workspace, repository, and integration sections. Look at `not_collected` before assuming that a missing value means a feature is disabled. Review the output for local paths, project names, and other private details before sharing it.

## Narrow down the problem

| Symptom | Next check |
| --- | --- |
| A turn produced no change | [Inspect hook outcomes](/agents/hook-health) |
| The files on disk disagree with a view | [Run the read-only doctor check](doctor.md#check) |
| Git and Atomic disagree about checkout state | [Inspect the Git shim](git-shim.md) |
| A repository appears to have the wrong project identity | [Inspect the project identity](repo.md) |
