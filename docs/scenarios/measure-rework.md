---
title: "Are coding agents reducing rework or adding to it?"
description: "Compare repeat fixes per accepted task across similar work and equal observation periods."
---

import {Scenario} from '@site/src/components/PatchStory/Scenarios';

# Are coding agents reducing rework or adding to it?

**Count accepted tasks that needed a corrective change, then compare similar work over the same follow-up period.** Extra turns can be planned investigation. A one-turn change can still cause a regression next week.

<Scenario topic="measure-rework" />

[All scenarios](/scenarios) · [Acceptance criteria](/getting-started/atomic-vault) · [`atomic intent graph` reference](/commands/intent)

## Define rework before you count it

Suppose the team accepts a shipping calculator on Monday. On Wednesday someone fixes the $50 boundary that the original criterion already required. Count that as rework. A new request for a holiday shipping promotion changes the requirement and belongs to a different intent.

Choose a consistent window, such as 14 days after acceptance. Include only tasks old enough to have a complete window. Use the same definition of acceptance across both groups.

## Check one case

Use the actual key and path for the task. These queries locate evidence for a human classification.

```bash
atomic intent graph SHOP::alice::2 --details
atomic log --path shipping.js --short
atomic review publish inspect
```

Compare the original criterion, approved scope, and later change. Use [`atomic change`](/commands/change) to inspect the corrective hunks. A later edit to the same file is a lead. Check whether it actually repaired a missed requirement before counting it.

## Compare equivalent work

This is an illustrative calculation for similar checkout fixes. Count each accepted task once even if it took three patches to repair it.

| Group | Accepted tasks | Needed correction within 14 days | Rework rate |
| --- | ---: | ---: | ---: |
| Before the workflow change | 20 | 5 | 25% |
| After the workflow change | 20 | 3 | 15% |

The observed rate fell by **10 percentage points**. Check differences in scope, test coverage, and review standards before crediting the change to an agent. Track abandoned tasks separately so a lower completion rate cannot masquerade as an improvement.

## Connect cost to the result

Use [session attestations](/agents/attestations) to identify the sessions that contributed to accepted work and corrections. Count each session once, flag missing costs, and keep unrelated work out of the total. Report the share of sessions with known costs alongside any cost per accepted task.

A useful team report pairs the rate with one recurring cause and a change to try next. For this example, [add boundary checks to the intent](/scenarios/capture-intent) and repeat the comparison. Aggregate by work type instead of ranking individual developers.
