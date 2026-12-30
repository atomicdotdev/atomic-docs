---
title: "Who approves an AI change before it ships?"
description: "Learn who can approve agent work, how to inspect findings and sign a review, and when to insert changes into a shared view."
sidebar_position: 5
---

import {Scenario} from '@site/src/components/PatchStory/Scenarios';

# Who approves an AI change before it ships?

**The reviewer authorized by your team makes the decision.** Atomic records which identity signed the judgments and what work they covered. Your team sets the approval policy, including whether the reviewer must be independent. Deployment authorization remains a separate decision.

<Scenario topic="publish-evaluated-review" />

[All scenarios](/scenarios) · [Intent and verification](/getting-started/atomic-vault) · [`atomic review publish` reference](/commands/review#publication)

## 1. Identify the change and its requirement

Suppose the agent fixed the $50 shipping boundary on a draft. Find the source intent and its recorded change. Substitute your own intent key for `SHOP::alice::2`.

```bash
atomic view list
atomic intent list
atomic intent graph SHOP::alice::2 --details
```

When the intent has a recorded governing change, inspect the implementation with `atomic review --intent SHOP::alice::2 --details`. For a manual change without a recorded plan link, inspect the change by hash instead. [Check the callers](/guides/review-the-shape-not-the-diff) and run the project tests.

## 2. Preview the review subject

```bash
atomic review publish --source SHOP::alice::2 --dry-run --json
```

Check the selected view, recorded state, change selection, and criteria. Atomic can fall back to the recorded view snapshot when there is no single unambiguous governing change. If that includes unrelated work, stop and resolve the scope. Use `--change` only when the recorded governance connects that change to the source intent.

## 3. Open the review and evaluate each criterion

When the preview matches the work, open the review with the same selectors.

```bash
atomic review publish --source SHOP::alice::2
```

Keep the returned **review intent key**. It identifies the assessment of the source intent. In the generated review, inspect each criterion, record the outcome, reasoning, and supporting evidence, and complete the corresponding tasks. Preserve the generated identifiers.

| What you found | Decision |
| --- | --- |
| The README states the rule, but nobody ran the calculator | Request a boundary test. The evidence only covers documentation. |
| The test fails at exactly $50 | Return the change for correction and check the new recorded state. |
| $49.99 and $50 both produce the expected results | Cite the tested revision and results. Evaluate the remaining criteria and findings before signing. |

After editing the review Markdown, run `atomic vault sync`. Check the source and review keys with `atomic intent list`.

## 4. Approve the exact review

Only an authorized reviewer who has completed the evaluation should run this command. Replace `SHOP::reviewer::1` with the **review** key and `reviewer` with the existing signing identity.

```bash
atomic review publish SHOP::reviewer::1 --approve --identity reviewer
```

Approval signs the judgments and completes the review and source intents. If an unresolved high or critical finding requires explicit acceptance, fix it or document the specific rationale permitted by your policy using [`--accept-finding`](/commands/review#publication). Never treat missing evidence as a pass.

## 5. Record and check the result

```bash
atomic review publish inspect
atomic status --short
```

Inspect the signed artifacts and applicability. [Record the review files](/commands/record) in your normal workflow. In an integrated agent session, let the recording hook finish and check the log. If recorded content changes, reassess coverage before relying on an earlier signature.

## 6. Check what would ship

Use the current draft and destination names. Compare the preview with the work the reviewer evaluated.

```bash
atomic insert preview shipping-trial --to dev
atomic review --from shipping-trial --to dev --html
```

If the scope has changed, resolve the difference first. Approval leaves insertion, push, and deployment to their respective workflows. Continue with [inserting the draft](/getting-started/ai-agent-workflows#5-share-the-edit) or [creating a local Git branch](/getting-started/using-git-shim#branch).
