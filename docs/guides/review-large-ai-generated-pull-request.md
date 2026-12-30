---
title: "How do I review a large pull request written by an AI agent?"
description: "Review large AI-generated changes with native semantic evidence, explicit risk evaluation, and attested accepted degradation."
keywords:
  - AI-generated pull request
  - AI code review
  - Atomic review
  - GitHub pull request
  - GitLab merge request
sidebar_position: 5
---

import {Scenario} from '@site/src/components/PatchStory/Scenarios';

# How do I review a large pull request written by an AI agent?

Start with the changes that would reach the shared view. Check which callers they affect and what evidence supports the requested behavior. You can keep discussion and CI in GitHub or GitLab while reviewing the draft in Atomic.

<Scenario topic="review-large-ai-generated-pull-request" />

[All scenarios](/scenarios) · [Git pull requests](/getting-started/using-git-shim) · [`atomic insert preview` reference](/commands/insert)

## Is this a GitHub/GitLab review or an Atomic-native review?

They are related workflows, but they answer different questions.

| Review surface | Primary job | Source of truth |
|---|---|---|
| GitHub pull request or GitLab merge request | Conversation, line comments, approvals, and hosted CI | The hosting platform's branch diff and checks |
| Atomic native review | Anti-slop, conformance, blast radius/risk, complete endpoint evidence, and optional attested insertion evaluation | Recorded changes/view states and signed review decisions |

If Git remains the team's collaboration platform, continue the hosted review and use Atomic as the provenance and verification sidecar. See [Git Shim](/getting-started/using-git-shim) for the supported GitHub/GitLab workflow.

## What would actually land?

Start with the candidate set instead of reading every changed file in arbitrary order:

```bash
atomic insert preview <FEATURE> --to <TARGET>
```

This separates changes present only in the feature view from changes already visible in the target and exposes dependency-closure additions. Treat every candidate hash and every added dependency as review scope.

**Candidate-set checklist:**

- [ ] Every candidate belongs in this promotion.
- [ ] Dependency additions are expected, not unrelated baggage.
- [ ] The target view is the intended integration point.
- [ ] The feature view did not move after review began.

## Which review scope and format should you use?

Use the format that matches the reviewer or tool:

```bash
atomic review --from <FEATURE> --to <TARGET>
atomic review --from <FEATURE> --to <TARGET> --json
atomic review --from <FEATURE> --to <TARGET> --html
# Investigate an individual record separately:
atomic review --change <HASH> --details
```

| Format | Best use |
|---|---|
| Default terminal / change `--details` | Compact local evidence, or detail for a selected change |
| `--json` | Complete machine-readable evidence, including finding 101 and beyond |
| `--html` | Shareable visual inspection |

From is the draft/source; To is the shared/destination. Measurements compare
target-before/source-after. Summary holds report-wide coverage and risk; detail
tabs focus on selected source or criteria. Conformance groups source-view intents
and criteria, including unlinked intents. Assignment and author declarations are
not independent acceptance. Unsupported/unavailable checks remain explicit;
review does not run tests or prove correctness. Inspect the actual changes.

## How should you inspect each AI-generated change?

For every candidate hash, start with the combined change summary and then inspect token-level detail:

```bash
atomic change <HASH>
atomic diff -c <HASH> --word-diff
```

Review in risk order rather than file order:

| Priority | Look for |
|---|---|
| 1. Security and data boundaries | Authorization, validation, secret handling, destructive operations |
| 2. Public behavior | API contracts, schemas, migrations, compatibility |
| 3. Failure paths | Error propagation, retries, timeouts, cleanup, partial writes |
| 4. Concurrency and state | Races, ordering, idempotency, shared mutable state |
| 5. Verification | Regression tests, negative cases, realistic fixtures |
| 6. Maintainability | Duplication, generated noise, unnecessary abstractions |

Large AI changes often look internally consistent when the same model is reported across all layers. Independently verify assumptions at module boundaries instead of accepting consistency as correctness.

## How do you verify why the change exists?

Read the embedded provenance displayed as `=== Attestation ===` and the `=== Change Ledger ===` in `atomic change <HASH>` rather than guessing from its message or author label. Use the dedicated projection when review policy requires it:

```bash
atomic provenance trace <HASH>
```

List attestations covering the feature view, then inspect the relevant attestation by its own hash:

```bash
atomic agent attest --view <FEATURE>
atomic agent attest --hash <ATTESTATION_HASH> --verbose
```

Provenance can show the goal, exploration, edits, and verification associated with a change. A session attestation summarizes agent activity; neither artifact replaces code inspection or an independent review decision. See [How to See Why an AI Agent Changed Your Code](/agents/provenance) and [AI Agent Session Audit Trails](/agents/attestations).

## How do you check intent and evidence?

For each linked work intent, ask whether the acceptance criteria are specific, current, and supported by evidence. Validate and verify the signed record:

```bash
atomic intent validate <INTENT>
atomic intent verify <INTENT> --identity <IDENTITY>
```

Check that:

- [ ] The intent explains why the change is needed.
- [ ] Acceptance criteria describe observable outcomes.
- [ ] Tests cover failure and boundary cases, not only the happy path.
- [ ] Modified paths are in scope.
- [ ] Evidence applies to the exact candidate state under review.
- [ ] The reviewer is independent of the work author where policy requires it.

For the full intent and review model, see [Atomic Vault](/getting-started/atomic-vault).

## When is the review ready to sign?

Identify the governing source intent for each change. Compare the acceptance criteria with the observed results. If a change has no recorded governance, resolve that gap before relying on an intent approval.

For each source intent, [preview the review subject and evaluate the criteria](/guides/publish-evaluated-review). A draft comparison can include several intents. Check that the signed reviews cover what you intend to insert. On a Git host, also follow the project's pull request approval policy.

## How do you promote the reviewed changes?

Preview the integration, insert the view, and immediately check repository state:

```bash
atomic insert preview <FEATURE> --to <TARGET>
atomic view switch <TARGET>
atomic insert view <FEATURE> --to <TARGET>
atomic conflicts --short
atomic status --short
```

Run post-insert checks with the target current. Check approval coverage again if the target changed.
Do not insert merely because a hosted PR has approval or a local check has no
finding. See [`atomic insert`](/commands/insert) and
[Merging and Conflicts](/concepts/dual-layer-diff#how-merging-works).

## Final review checklist

- [ ] Candidate set and dependency closure are understood.
- [ ] Every change was inspected with hunk and word-level views.
- [ ] High-risk boundaries and failure paths were reviewed first.
- [ ] Provenance was traced without treating it as proof of correctness.
- [ ] Intent, evidence, and signatures are current.
- [ ] Hosted CI and required local checks passed.
- [ ] Each required criterion has a judgment and evidence. Any accepted high or critical finding has a specific rationale.
- [ ] Insert preview matched the reviewed candidate set.
- [ ] Post-insert status and conflicts are clean.
