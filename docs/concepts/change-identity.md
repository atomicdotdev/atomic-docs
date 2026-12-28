---
sidebar_position: 5
title: Change Identity
description: Compare the identifiers of a single change shared across views with two independent recordings of the same text edit.
---

import {IdentityComparison} from '@site/src/components/PatchStory/Attribution';

# Change Identity

Two drafts both say `timeout = 60`. **Did the same fix reach both drafts, or did two people make the same edit?**

The file alone can't tell you. Atomic gives each recorded change a content address, a hash calculated from the recorded data. That data includes the graph operations, dependencies, and hashed metadata. Identical file contents can come from different records.

## Compare two ways to arrive at 60

In [Why Changes Compose](/concepts/the-lego-story#what-happens-when-two-drafts-share-a-fix), the team recorded B once and inserted it into another draft. For comparison, we ran a second experiment. We started two drafts from the same base, changed 30 to 60 in each, and recorded each edit with the message `Extend timeout`.

<IdentityComparison />

The identifiers are abbreviated results from the two experiments. In the second experiment, both changes listed the same dependency, `B2MLEP7VNW6Z`. Both reported one added vertex, one edge update, and 13 bytes. Even the same operation counts and message weren't enough to identify a shared record.

## Compare the full identifiers

Look up the relevant changes in each view. Substitute your own view names and replace `HASH` with each candidate's identifier.

```bash
atomic log --view first
atomic log --view second
atomic change HASH --full-hash
```

If the full hashes match, you can follow the same recorded change across both views. Inserting that change again adds nothing. If the hashes differ, inspect both records before deciding whether they solve the same problem. Distinct identifiers alone tell you nothing about whether the edits conflict.

## Which identifier should you compare?

| Question | Compare |
| --- | --- |
| Did both drafts receive the same recorded fix? | The full change hash |
| Do the views contain the same set of changes? | The views’ SetId values |
| Did the changes arrive in the same order? | The views’ Merkle values |

Use [`atomic view show`](/concepts/the-lego-story#how-can-you-verify-the-result) for the last two questions. A view can gain other changes without altering the identifier of B.

## Who contributed the fix?

A reviewer investigating the 60-second timeout needs B's identifier, even if the file now says 90. [AI Attribution](/concepts/ai-attribution) shows how to use that identifier to find the recorded author and check for an agent session.
