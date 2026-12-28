---
sidebar_position: 3
title: Hunks
description: Inspect a deletion, an insertion, and a replacement in one Atomic change. Compare the diff with the recorded hunk types.
---

import {HunkInspector} from '@site/src/components/PatchStory/Hunks';

# Hunks

One file changed. The diff shows two lines removed and two added. Atomic recorded **three hunks**. How do those numbers fit together?

A **hunk** is one operation in a recorded change. In [The Graph Model](/concepts/graph-model-explained#where-did-the-old-line-go), a single replacement retired an old connection and attached new content. Both actions belonged to one hunk.

## Read a change one hunk at a time

Take a fresh copy of `shop.toml`. Remove an obsolete setting, add a comment, and raise the timeout. Select each hunk to highlight its part of the diff. The two number columns show the file before and after the edit.

<HunkInspector />

The deletion and insertion each affect one side of the diff. Atomic calls both **Edit** hunks. A **Replacement** pairs the removed content with its successor. That's why the last two lines count as one operation.

## What holds the insertion in place?

Look at the currency heading. It moved from line 4 to line 3 when the obsolete setting disappeared. The new comment now occupies line 4.

The insertion uses the end of `[currency]` as its **predecessor** and the start of `code = "USD"` as its **successor**. These references identify the gap where the comment belongs. The line numbers tell you where the text appears in each version.

## Compare the diff with the record

Before recording, [`atomic diff`](/commands/diff) shows the working copy edits. Nearby edits can share one block of displayed context.

```bash
atomic diff shop.toml
```

After recording, use the change identifier from [`atomic log`](/commands/log) in place of `HASH`.

```bash
atomic change HASH --show-hunks
atomic change HASH --format json
```

The first command groups operations by path. The JSON output lists each hunk. Here's the `hunks` field from this example.

```json
{
  "hunks": [
    { "hunk_type": "Edit", "path": "shop.toml" },
    { "hunk_type": "Edit", "path": "shop.toml" },
    { "hunk_type": "Replacement", "path": "shop.toml" }
  ]
}
```

Use the diff to distinguish the two edits. The type alone doesn't tell you which one removed text.

## Can I insert just the timeout?

[`atomic insert`](/#try-a-selective-insert) selects a recorded change and its dependencies. In this example all three hunks share one change identifier. Selecting it brings the comment and cleanup along with the timeout.

If the timeout needs a separate release decision, record it as its own change. That gives the reviewer a choice about what to ship.

## What if two changes replace the same line?

A replacement can affect just one number in a longer line. [Dual-Layer Diff, Merging & Conflicts](/concepts/dual-layer-diff) shows how Atomic compares those numbers and when it needs you to choose a value.
