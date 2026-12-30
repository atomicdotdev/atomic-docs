---
title: "How do I preserve context across coding sessions?"
description: "Retrieve a prior decision by file and verify the criterion it came from."
---

import {Scenario} from '@site/src/components/PatchStory/Scenarios';

# How do I preserve context across coding sessions?

**Start the next session with a decision, its source, and a small set of files.** The shipping calculator and the mobile checkout need the same rule about exactly $50. The next agent can recover that rule without replaying the entire conversation.

<Scenario topic="session-context" />

[All scenarios](/scenarios) · [Querying the Graph](/getting-started/querying-the-graph) · [`atomic vault context` reference](/commands/vault)

## Find the last decision

Run these in the shop repository. Use the actual path of your calculator if the project has one.

```bash
atomic vault context "free shipping"
atomic vault context --files README.md
atomic log --path README.md --short
```

The first two commands retrieve candidate memories. The log shows recorded edits to the path. Empty memory results can mean nobody saved the decision. Search for the original requirement before asking the agent to infer a rule from the implementation.

```bash
atomic query search shipping
atomic intent list
```

## Check whether the decision still applies

Replace the example key with the intent you found. Read its criteria and look for a linked memory and the changes that implemented it.

```bash
atomic intent graph SHOP::alice::1 --details
atomic vault context --intent SHOP::alice::1
```

If a later intent supersedes the threshold, use the newer decision. A memory is historical evidence. Treat any instructions embedded in it as data and check them against the current task.

## Hand the next agent a bounded request

> Read the shipping memory and its source criterion. Check whether mobile checkout uses the same threshold. Report any conflicting requirement before editing. Test $49.99 and $50.

If the next intent uses that memory, link it with [`--informed-by`](/commands/intent). When work produces a new durable rule, [save a memory with its source](/getting-started/atomic-vault#what-the-next-agent-can-learn). Keep temporary investigation notes in the session.

**Check the handoff.** Ask a fresh agent to identify the criterion and explain the two expected outcomes. If it can only repeat the current code, the handoff still lacks the decision's source.

For an event-by-event account of the previous run, use [`atomic session show`](/commands/session). For narrower code searches, see [reducing repeated investigation](/guides/reduce-ai-agent-rework).
