---
title: "How do I capture developer intent before an agent edits code?"
description: "Write the boundary case first and bind the plan to the active turn."
---

import {Scenario} from '@site/src/components/PatchStory/Scenarios';

# How do I capture developer intent before an agent edits code?

**Give the agent a testable boundary, then connect the plan to the active turn before it edits a file.** A spec describes the requested behavior. An Atomic intent also gives the resulting change a specific plan to reference.

<Scenario topic="capture-intent" />

[All scenarios](/scenarios) · [Atomic Vault](/getting-started/atomic-vault) · [`atomic intent` reference](/commands/intent)

## Turn a request into a check

“Fix shipping” leaves a decision to the agent. In the shop example, an order of exactly $50 is the difference between two plausible implementations. Send the agent a prompt that makes that decision explicit.

> Check for an existing shipping intent first. Orders of exactly $50 qualify for free shipping. $49.99 does not. Update the calculator and its tests only. Bind the intent before editing. Run both cases and record the observed results. Leave the change for review.

## Inspect the plan before implementation

Have the agent check the [existing work](/commands/intent) and [prior decisions](/commands/vault).

```bash
atomic intent list
atomic vault context "shipping"
```

If a matching intent already exists, use it. Otherwise the agent can scaffold one with `atomic intent new "Apply the free shipping threshold"`. Review the new ticket in [Sherpa](/getting-started/sherpa-quickstart). Check the scope, the expected result of each test, and the files the task names.

## Bind the work to the turn

The agent runs these commands in the active session. Substitute the returned intent key for `SHOP::alice::2`.

```bash
atomic vault sync
atomic intent update SHOP::alice::2 --status in_progress
```

The shell needs the integration's `ATOMIC_SESSION_ID` or an explicit `--session-id` for binding. Updating status in an unrelated terminal can leave the work unlinked.

## Check the recorded result

After the agent finishes, inspect the intent graph and compare the criterion with the evidence.

```bash
atomic intent graph SHOP::alice::2 --details
atomic intent show SHOP::alice::2 --json
```

Look for the turn's plan, the change it generated, and the change's `implements` link. A recording entry alone only shows that a change saved the intent file. Check that the evidence names both totals and their actual outcomes. If it only mentions the README, the calculator still needs testing.

[Review the work](/guides/review-large-ai-generated-pull-request) or [save the decision for the next session](/scenarios/session-context).
