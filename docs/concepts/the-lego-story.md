---
sidebar_position: 1
title: Why Changes Compose
description: Follow a timeout as its line number changes, combine two drafts that share a fix, and compare their SetId and Merkle values.
---

import {ContentAnchors, Overlap} from '@site/src/components/PatchStory/Composition';

# Why Changes Compose

The checkout team is ready to ship. You open the release preview and spot the same timeout fix in two drafts. One draft also added a line above the fix. The other has already raised the timeout again.

**Will the fix land twice? Could the older value overwrite the newer one?**

Start with the [checkout example from the Introduction](/#when-can-you-swap-two-patches). We'll follow the 60-second fix, **B**, through both drafts. Two details explain the result. Atomic can identify a piece of content after its line number changes, and it can recognize the same recorded change arriving along two paths.

## How does a patch find its place?

In `shop.toml`, B puts `timeout = 60` on line 7. A new change, **D**, inserts a comment in the currency section. Select **After D** and watch the line numbers on the left.

<ContentAnchors />

The letters show which change supplied the text. **S** is the original file. The example groups the text by line so you can read it. Atomic can address smaller or larger spans.

A **vertex** points to a range of bytes in a recorded change. Its address includes the identity of the change, the start of the range, and its end. An **edge** connects vertices. For file content, those connections tell Atomic which text follows which.

D places the comment between the currency heading and the currency code. That adds a line to the file you read. The bytes B supplied still have the same address inside B. You can now find the timeout on line 8 without rewriting B.

[How a diff becomes a patch](/#how-a-diff-becomes-a-patch) covers where those references come from.

## What happens when two drafts share a fix?

The team recorded B once and brought that exact change into both [draft views](/#shared-and-draft-views).

- **hotfix** contains B and the currency comment D.
- **checkout** contains B, the title edit A, and C, which raises B's timeout from 60 to 90 seconds.

Both start with S. Follow the pink paths from the two copies of B's identifier to the single B in the result. Then reverse the arrival order.

<Overlap />

The second draft contributes only changes the target still needs. Inserting the same recorded change again has no additional effect. This property is called **idempotence**.

The distinction matters when `checkout` arrives first. By then C has replaced B's value with 90. When `hotfix` arrives, Atomic recognizes B by its change identifier and adds only D. There's no second write of 60.

Two agents independently typing the same text is a different case. Matching text alone doesn't establish that they share a recorded change. For competing edits, see [how Atomic applies a patch](/#how-atomic-applies-a-patch).

## How can you verify the result?

Suppose two reviewers assembled the release in opposite orders. One asks, “Did I review the same changes you did?” Comparing the files answers only part of that question.

Run [`atomic view show`](/commands/view) for each view. In this example, `one` received `hotfix` first and `two` received `checkout` first.

```bash
atomic view show one
atomic view show two
```

| What to compare | one | two |
| --- | --- | --- |
| Order after S | B, D, A, C | B, A, C, D |
| SetId | `JIK3R7LJCB7X…` | `JIK3R7LJCB7X…` |
| Merkle | `S4WRYAH6ZFAJ…` | `36P7OAQP4I5W…` |

These are abbreviated values from one run. Compare the full identifiers in your own output.

- **SetId** answers “Which changes are present?” Both views contain the same set.
- **Merkle** tracks the sequence. It differs because the views received D at different points.

If you want to check the next delivery before inserting it, [preview the source view](/#insert-the-entire-view). With both drafts already included, the preview should have nothing left to add.

```bash
atomic insert preview hotfix --to two
```

## Where did the old value go?

The file now says 90 seconds, yet B is still in both views. [The Graph Model](/concepts/graph-model-explained) shows how Atomic reconstructs the earlier file even after the timeout changes.
