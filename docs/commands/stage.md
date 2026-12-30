---
title: stage
description: Preview and stage a tracked file in the Git index of a colocated Atomic repository.
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# atomic stage

Select the current content of a tracked file for the Git index. Use this in a working directory shared by Git and Atomic.

<CommandReference name="stage" />

## 1. Check tracking

Suppose you edited `README.md`. Check both the working copy and the Git index.

```bash
atomic status --short
git diff -- README.md
git diff --cached -- README.md
```

If Atomic reports an untracked path, use [atomic add](add.md) first. Git tracking alone is insufficient. In an Atomic-only repository, use [atomic record](record.md) directly.

## 2. Preview the selection

```bash
atomic stage --dry-run README.md
```

The preview can print “staged” even though the index stays unchanged. Check `git diff --cached` if you need to confirm the selection before writing.

## 3. Stage and verify

```bash
atomic stage README.md
git diff --cached -- README.md
```

The staged diff now includes the selected content. Later edits remain in the working copy until you stage them. Use [atomic unstage](unstage.md) to take the path out of the selection without losing the edit.

For the complete workflow, see [the Git shim](git-shim.md#colocated-mode-atomic-stage--atomic-unstage).
