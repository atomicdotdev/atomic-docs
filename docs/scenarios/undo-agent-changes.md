---
title: "How do I undo changes an AI coding agent made?"
description: "Determine whether the edit is unrecorded, on a draft, or already shared."
---

import {Scenario} from '@site/src/components/PatchStory/Scenarios';

# How do I undo changes an AI coding agent made?

**First find where the edit lives.** An unrecorded edit, a private draft change, and a fix already shared with teammates need different recovery steps. Pause the agent before inspecting the working copy.

<Scenario topic="undo-agent-changes" />

[All scenarios](/scenarios) · [Draft workflow](/getting-started/ai-agent-workflows) · [`atomic unrecord` reference](/commands/unrecord)

## Locate the work

```bash
atomic view list
atomic status --short
atomic diff
atomic log --short -n 5
```

The star marks the current view. Check the paths and change IDs against the [agent session](/guides/track-ai-agent-changes-and-reasoning). Preserve any edits you want to keep before changing files.

## The agent edited a tracked file but never recorded it

Suppose the agent changed `README.md`. Inspect the whole file diff and preview the [restore](/commands/restore).

```bash
atomic diff README.md
atomic restore --dry-run README.md
```

**Restoring a file discards every unrecorded edit to that file**, including your own. If the file contains mixed work, save a copy and remove only the unwanted edits in your editor. If the entire diff is disposable, restore that path.

```bash
atomic restore README.md
atomic status --short
```

## The change is still on a private draft

If you simply want to keep the edit out of the shared view, leave the draft uninserted. With a clean working copy, you can [switch back to its parent](/commands/view) and retain the draft for investigation.

To reopen the **latest private change** for editing, first confirm the draft is current, the working copy is clean, and no later work depends on it. Preview the change ID.

```bash
atomic unrecord --dry-run
```

Only proceed if that is the exact change you intend to remove from this view.

```bash
atomic unrecord
atomic status --short
atomic diff
```

The files still contain the edits. Correct them and [record again](/commands/record), or use the file-level restore above if the whole edit is disposable.

## The change already reached a shared view

Keep the history your teammates have. Start a [new draft](/commands/view) from the affected shared view, reproduce the regression, and record a corrective change with a test. For the shop example, prove that $50 qualifies and $49.99 does not. [Review and preview the correction](/getting-started/ai-agent-workflows#4-review-the-draft) before inserting it.

If a release is already live, use your deployment process to restore a known-good artifact. Editing a local view cannot roll back a running service.
