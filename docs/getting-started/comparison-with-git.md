---
sidebar_position: 7
pagination_prev: null
title: Is Git Good Enough for AI Coding Agents?
description: Use a one-character shipping fix to decide when Git and pull requests are enough, when to add Atomic, and when to keep both.
keywords: [git, AI coding agents, version control, provenance, code review, atomic]
---

import {ShippingComparison} from '@site/src/components/PatchStory/GettingStarted';

# Is Git Good Enough for AI Coding Agents?

**Yes, if your team can explain and verify a change from the commit, pull request, and test results.** The harder question comes a month later. Can another developer or agent find the requirement behind a line of code, see what was tested, and tell whether that exact change reached production?

Take the shipping rule from [Atomic Vault](/getting-started/atomic-vault). Orders of **$50 or more** ship free. Now imagine an agent finds a bug in the calculator and proposes a one-character fix. The pull request says all tests passed.

## What does a green build tell you?

Try three order totals against the proposed edit. The calculator uses cents, so `5000` means $50.

<ShippingComparison />

If the test suite checks $49.99 and $50.01, both versions pass. The test at **exactly $50** catches the bug. The diff shows how the comparison changed. The acceptance criterion tells you which behavior is correct.

A Git pull request with the policy, a regression test, and a CI result for the reviewed commit gives a reviewer a strong answer. If that works consistently for your team, **keep using it**.

## What can the next agent find?

Suppose a second agent is building a mobile checkout. It needs to know whether the shipping rule applies at $50 and where else that decision matters. Here's how it could investigate the same question in each workflow.

| Question | Git and your existing tools | Atomic with Vault and agent hooks |
| --- | --- | --- |
| Why does equality count? | Follow `git blame` to the commit, then read its message, linked issue, or PR. | Follow the task to the acceptance criterion. Check any memory derived from it. |
| Who made the edit? | Inspect the commit author and committer. Look for agent trailers or a linked session. | Inspect the change, the turn that generated it, and the associated identity. |
| What did the agent verify? | Find the test change and the CI run for the reviewed revision. | Read the criterion's evidence and inspect captured test commands and results where available. |
| Where else is the rule used? | Search the repository and follow callers with your editor or code search. | Use [source queries and callers](/getting-started/querying-the-graph) to inspect the code alongside its history. |
| Can we ship this fix separately? | Inspect the commit range, cherry-pick the fix, and test it against the release branch. | Inspect the change's dependencies and preview what the target view would receive. Test the combined result. |

Git stores a tree, parent references, author and committer information, and a message for each commit. Your team can add links, trailers, and signed evidence. The practical question is how reliably someone can follow those links after the original session ends.

Atomic gives those relationships names. In a turn bound to an intent, a change can identify the intent it `implements`. A task says which criterion it `satisfies`. A memory can point back to the criterion it came from. Those links let the next agent [query the decision](/getting-started/querying-the-graph#4-check-the-decision-and-its-evidence) even if it starts with only a filename.

:::tip Check what the evidence actually covers
In the Vault walkthrough, the agent checked the **README** at $49.99 and $50. That evidence explains the policy. To verify the **calculator**, run the boundary test against the implementation and record the result. A signed account of the README review still covers only the README.
:::

## Can you ship just the fix?

Imagine the same agent also changed the checkout layout. You want the shipping fix in today's release and the layout next week.

In **Git**, separate commits give you a convenient way to select the fix. If both edits landed in one commit, a reviewer may need to separate them first. A cherry-pick onto a different parent generally creates a new commit ID.

In **Atomic**, start by asking how the work was recorded. If the fix and layout are separate changes, inspect the fix's dependencies. If the fix uses a helper introduced by the layout change, that dependency matters even when the files differ. If both edits are in one recorded change, selecting that change brings both edits.

| What you select | What to expect |
| --- | --- |
| A whole draft view | Every change in the draft and its required dependency closure. Preview the full set before inserting. |
| A single change | The selected change can be inserted when its required dependencies are attached. Check the target first. |
| The same recorded change in another view | Its Atomic change ID stays the same. The view can have a different overall state. |

For the most control, give the agent one bounded task per turn and inspect what it actually recorded. See [Why Changes Compose](/concepts/the-lego-story) and [Change Identity](/concepts/change-identity) for the mechanics.

## Did the fix already land?

In the [Git Shim walkthrough](/getting-started/using-git-shim#squash-merge-detection), we squash-merged the **README edit** into `main`. These are the results from that local trial.

| Check | Result |
| --- | --- |
| Git branch tips | The review branch ended at `e384aa8`. The squash on `main` was `dc9fa96`. |
| File comparison | `git diff --stat main review/free-shipping` printed nothing. Both tips had the same files. |
| Atomic insert preview | The draft still offered `UUKOJBIZLCF6`, the original README change. |

**The content had landed.** The squash created a new Git commit, and the original Atomic change still had its own identity. Before inserting it again, check the pull request and [rewrite evidence](/getting-started/using-git-shim#squash-merge-detection). Matching file contents alone cannot establish which recorded change was approved.

To answer the production question, follow the merged revision into your build and deployment records. Check which artifact the build produced and which environment received it. A merge into `main` alone tells you nothing about whether that build shipped.

## Choose how your team works

| If this describes your team | Start here |
| --- | --- |
| Reviewers can find the requirement, exact revision, and test evidence in the PR. | **Keep Git.** Make the boundary test part of the code review. |
| You want turn-level evidence and reusable decisions while keeping existing pull requests and CI. | **Use both.** Try the [Git Shim](/getting-started/using-git-shim) on a clean clone. |
| You want to review and share recorded changes directly across views. | **Use Atomic views.** [Verify an import](/getting-started/migrating-from-git#verify-the-import) and try [Atomic Storage](/getting-started/migrating-from-git#atomic-storage). |

### Questions to ask before switching

<details>
<summary>Can two agents work at the same time?</summary>

Yes. Use separate Git worktrees or clones for simultaneous writers. Atomic draft views isolate recorded changes, but agents writing files concurrently still need separate working directories. See [Multiple AI agents](/guides/multiple-ai-agents-without-merge-conflicts).

</details>

<details>
<summary>Does Atomic eliminate merge conflicts?</summary>

Independent edits to different tokens on the same line can compose. Two agents assigning incompatible values to the same token can still conflict. Even a clean merge can violate the shipping policy, so run the boundary test on the combined result. See [Dual-Layer Diff](/concepts/dual-layer-diff#how-merging-works).

</details>

<details>
<summary>Will I always know the model, cost, and every tool call?</summary>

Coverage depends on the [agent integration](/agents/installing-agent-integrations). Hooks capture events they observe. Session attestations can include reported model, token, and cost data. Missing fields remain unknown. Review the [attribution](/concepts/ai-attribution) and [provenance](/concepts/provenance-and-evidence) linked to the specific change.

</details>

<details>
<summary>Does a signed review mean the change is safe to ship?</summary>

A signature identifies who signed a particular evaluation. Inspect the scope, findings, and risks the reviewer accepted. If your policy requires an independent reviewer, check that separately. [Publishing a review](/guides/publish-evaluated-review) records the decision. Inserting and pushing are separate actions.

</details>

**Try it on your last agent-authored pull request.** Ask a teammate who wasn't involved to find the requirement, identify the test that would fail without the fix, and trace the approved revision into the release. If they have to ask the original author, you've found a good candidate for an [Atomic trial](/getting-started/migrating-from-git#prepare).
