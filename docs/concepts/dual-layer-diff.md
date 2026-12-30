---
sidebar_position: 4
title: Dual-Layer Diff, Merging & Conflicts
description: See how Atomic combines edits to separate tokens on one line, identifies conflicts, and records a resolution in the target view.
---

import {SameLine} from '@site/src/components/PatchStory';
import {ResolveTimeout} from '@site/src/components/PatchStory/Hunks';

# Dual-Layer Diff, Merging & Conflicts

Two agents each recorded a [replacement hunk](/concepts/hunks-edit-replacement) for the same checkout setting. The release depends on one question. **Did they change the same value?**

## Same-line edits

Both agents start with a 30-second timeout and two retries. Compare what happens when the second agent changes the retry count or chooses a different timeout.

<SameLine />

In the first case, Atomic can keep both edits. In the second, both agents replaced the original `30`. Neither saw the other's work. That differs from [the sequence in the Introduction](/#when-can-you-swap-two-patches), where C deliberately raised B's 60 seconds to 90.

<span id="what-gets-stored" />

## Two layers, one change

During [recording](/commands/record), Atomic captures graph operations and, for supported text, semantic operations. Both can travel with the change on [push](/commands/push).

| Layer | What it identifies | How it helps |
| --- | --- | --- |
| Graph | Content spans and their connections | Finds competing versions at the same position |
| Semantic | Files, lines, and tokens | Identifies the values each edit replaced |

In the semantic layer, the file is a **trunk** (`TrunkId`), a line is a **branch** (`BranchId`), and a token is a **leaf** (`LeafId`). In our example, `30` and `2` are distinct tokens on one line. [Word-level diffs](/commands/diff) help a reviewer see that distinction.

<span id="how-the-layers-enable-better-merging" />

## How merging works

1. **Bring the changes together.** [Insert a change or view](/#how-does-an-insert-work) into the target. The source view keeps its changes.
2. **Follow the visible connections.** When two versions compete at the same graph position, Atomic checks for semantic data. Without it, Atomic falls back to graph-level conflict handling.
3. **Compare each edit with the common base.** If one edit changes `30` to `60` and the other changes `2` to `5`, Atomic can combine them. If both replace `30` with different values, the target needs a decision.

<span id="the-four-guarantees" />

Check the result for missing or duplicated edits, unexpected conflicts, and any disagreement between markers in the file and the conflict list. A clean merge still needs a test of the combined behavior.

## What a conflict looks like

In the second case, the working copy contains both candidate lines. Try each resolution below. These controls only change the example.

<ResolveTimeout />

Atomic opens a conflict with `>>>>>>>`, separates the alternatives with `=======`, and closes it with `<<<<<<<`. The numbers identify the conflict block. The order of the alternatives doesn't tell you which one to keep.

## Seeing conflicts

<span id="atomic-status" />

Check the target view after insertion. [Status](/commands/status) identifies the file. [Conflicts](/commands/conflicts) adds the line number and kind.

```bash
atomic status --short
atomic conflicts --short
```

<span id="atomic-conflicts" />

In this example, status reports `C  shop.toml` and the conflict list reports `shop.toml:1:order`. Run `atomic conflicts` for the expanded description.

## Resolving a conflict

Suppose the team agreed to give customers a full minute. Replace the entire marked block in `shop.toml` with the intended line.

```toml
checkout = { timeout = 60, retries = 2 }
```

<span id="atomic-record-refuses-to-bury-a-conflict" />

Remove all markers, test the checkout behavior, then record the file. By default, [`atomic record`](/commands/record) refuses to record unresolved conflict markers.

```bash
atomic record -m "Resolve checkout timeout at 60 seconds" shop.toml
atomic conflicts
```

The conflict list should now be empty if this was the only conflict. Recording the resolution preserves the decision in the target view.

## Verifying integrity

If the file, status, and conflict list disagree, run [`atomic doctor check`](/commands/doctor). This read-only check looks for differences between clean files and the graph, and checks whether on-disk conflict markers agree with reported conflict state. It can't tell you whether the timeout meets the business requirement.

<span id="scenario-reference" />

## Other merge scenarios

| Situation | What to expect |
| --- | --- |
| Independent changes to separate regions | Both edits can survive together. |
| One recorded change arrives through two paths | Atomic recognizes the change and includes it once. |
| Different files created at the same path | A name conflict requires a decision about the paths. |
| Incompatible binary edits | Compare whole files. Token-level resolution is unavailable. |
| One view renames a file and another edits it | A recorded [move](/commands/move) retains file identity, so the edit can follow the rename. |

<span id="renames--moves" />

A move preserves the file’s internal identifier, or **inode**. This lets Atomic associate edits with the same file after its path changes.

## Known limitations

If two views rename the same file to different destinations, one name can win without a conflict marker. Check the resulting path explicitly before accepting a concurrent rename.

<span id="see-also" />

## What identifies the edit?

Two changes can produce the same text. [Change Identity](/concepts/change-identity) shows how to tell whether they share a recorded origin.
