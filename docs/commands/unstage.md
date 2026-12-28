---
title: unstage
description: Move selected Git index entries back to the baseline while keeping your working files and Atomic tracking.
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# atomic unstage

Return a path in the Git index to its baseline in a colocated repository. The file on disk keeps your edits, and Atomic continues tracking it.

<CommandReference name="unstage" />

## 1. Check what is staged

```bash
git diff --cached -- README.md
atomic unstage --dry-run README.md
```

The preview leaves the index unchanged. If the index contains a version you want to keep separately from the working file, save that version before proceeding.

## 2. Unstage and check both diffs

```bash
atomic unstage README.md
git diff --cached -- README.md
git diff -- README.md
```

For an edited file already in Git HEAD, the cached diff should now be empty. The working diff should still show your edits.

| Goal | Command |
| --- | --- |
| Put the current edit back in the Git index | [atomic stage](stage.md) |
| Stop tracking a file in Atomic | [atomic remove](remove.md) |
| Discard a working copy edit | [atomic restore](restore.md) |
| Reopen a private recorded change | [atomic unrecord](unrecord.md) |
