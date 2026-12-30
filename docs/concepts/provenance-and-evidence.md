---
sidebar_position: 7
title: Provenance & Evidence
description: Review a real Cursor change by comparing the user’s request, a recorded design decision, browser activity, and acceptance criteria.
---

import {TurnEvidence} from '@site/src/components/PatchStory/Attribution';

# Provenance & Evidence

In the word puzzle from [AI Attribution](/concepts/ai-attribution), a player clicks **Hint** and gets a green letter. After a wrong guess, that letter is already filled in on the next row.

**Did the user ask for hints to carry over, or did the agent make that choice?**

**Provenance** connects the request to the activity that produced a change. **Evidence** is what you can inspect to evaluate a specific claim about it.

Open the branches below to investigate change `UL4BRU2YUOSZ`. This is an abridged record from Cursor. The browser checks are grouped separately for review. Personal identifiers and local paths are omitted.

<TurnEvidence />

## Read the evidence in three passes

1. **Compare the goal with the decision.** The user asked for one green letter in the row. Cursor chose which letter to reveal and how long to keep it. The decision memory makes those choices explicit.
2. **Check the behavior.** Cursor reported that the first hint revealed C, the next revealed R, and both persisted after a wrong guess. The ledger records browser actions and screenshots. To verify the report yourself, inspect the next-row capture or repeat the test.
3. **Decide what to approve.** A player can keep clicking Hint until every letter is visible. The agent reported that the button then disabled. Does the team want players to be able to reveal the whole answer?

## Why do the graph counts differ?

The tree describes two graphs. The **change graph** reports 623 added vertices and one edge update across the recorded work. The **Change Ledger** has 86 nodes and 119 edges describing activity associated with one change. The first helps you inspect what Atomic stored. The second helps you find the evidence for a decision.

## Check the acceptance criteria

Suppose the team wants one new letter per click, with existing hints locked across guesses. Here’s how to review those requirements against the recorded activity.

| Claim | Evidence in the ledger | What to check |
| --- | --- | --- |
| One click reveals one letter | Cursor reported a green C and a move to the second tile. | Compare the board before and after a single click. |
| A hint stays locked | The ledger records typing and Backspace. | Check that Backspace cleared the typed character and left the hint intact. |
| Hints survive a wrong guess | Cursor reported that C and R carried forward. | Inspect the next-row screenshot or replay the guess. |

The original request leaves the number of hints open. Before approving, settle whether players should be able to reveal the whole answer. Record that decision in the [intent](/commands/intent) so the next reviewer knows which behavior to expect.

## Inspect a change in your repository

Start with the [Change Ledger](/commands/change#what-the-default-output-contains). Use the change identifier for the trace and the session identifier for the surrounding turns.

```bash
atomic change HASH
atomic provenance trace HASH
atomic session show SESSION_ID
```

When a result is missing, say which claim still needs verification. [Review the shape of a change](/guides/review-the-shape-not-the-diff) walks through the review, and [Publish an evaluated review](/guides/publish-evaluated-review) covers recording the outcome.
