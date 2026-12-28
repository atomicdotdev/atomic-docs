---
title: triage
description: Compare a draft with its target, inspect the candidate set, and read a local review before insertion.
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# atomic triage

See which changes a draft would bring into a target view and what the local review finds. Use [atomic review](review.md) for a single change, an intent, or a signed review decision.

<CommandReference name="triage" />

## 1. Select the source and target

```bash
atomic view list
```

The source defaults to the current view, marked with `*`. The target defaults to its parent. A root view has no parent. Specify a target with `--into` or choose a draft as the source. Replace `DRAFT` with the actual draft name below.

## 2. Inspect the candidate set

```bash
atomic triage candidates DRAFT --into dev --json
```

Check `feature` and `target` first. Compare `only_in_feature` with the changes you intended to deliver. Investigate any `closure_additions` or `baggage` before deciding what to insert. A change can bring dependencies with it.

## 3. Read the findings

```bash
atomic triage review DRAFT --into dev
```

For automation, request the structured report. For a shareable local file, choose an unused output path.

```bash
atomic triage review DRAFT --into dev --json
```

```bash
atomic triage review DRAFT --into dev --html --output triage.html --no-open
```

The local report does not grant independent approval. The old `--attest` option is retired. Follow the [signed review workflow](review.md#publication) if required, then [preview the insertion](insert.md).

For an example with a broken caller, follow [the shipping calculator walkthrough](/guides/review-the-shape-not-the-diff).
