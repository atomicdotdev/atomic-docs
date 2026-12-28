---
sidebar_position: 1
slug: /
title: Introduction to Atomic
description: See how Git ancestry and Atomic change dependencies differ, how a diff becomes a patch, and when two patches can be applied in either order.
---

import {Comparison, Commute, InsertDemo, SameLine} from '@site/src/components/PatchStory';

# Introduction to Atomic

It's Friday afternoon. Two agents have edited the same checkout configuration. One renamed “Basket” to “Cart.” The other gave customers more time to finish paying.

The timeout fix needs to ship today. The new wording still needs approval.

**Can you take the second change and leave the first one behind?**

## What is Atomic?

Atomic is a distributed, [agent-native](https://atomic.dev/agent-native-architecture/) version control system for people and AI agents. It records each change with the context it needs to apply. That gives you a way to take the timeout fix today and leave the wording for later.

Atomic calls this connected history a **semantic change graph**. You can follow a change back to the code it depends on. When an agent integration records the work, you can also follow it back to the request, session, and evidence behind it.

[Skip to Quick Start](/getting-started/quick-start)

## What came before it? What does it need?

Call the original file **S**, the title change **A**, and the timeout fix **B**. Suppose you record A first, then B on the same line of development. Follow the arrows back from B.

<Comparison />

In Git, a [commit](https://git-scm.com/docs/git-commit-tree) points to a snapshot and its parents. B's snapshot contains both edits. Its parent tells you where B came from. The parent link alone can't tell you whether the timeout fix needs the new title.

You can [cherry-pick](https://git-scm.com/docs/git-cherry-pick) B onto S. Git tries to apply the difference between A and B there, typically creating a new commit.

In Atomic, B refers to the original timeout in S. A changed the title, so B can travel with its original identity to a view containing S alone. **A happened first. B doesn't depend on it.**

## One ambient graph, many views

Atomic keeps a shared graph of content and the relationships between pieces of content. That's what **ambient** means here. Each **view** selects which changes are visible in that graph. A release view can show the timeout fix while a development view shows both edits.

The graph is **causal** because an operation can refer to content introduced by an earlier change. Those references create dependencies. The Atomic diagram above shows the dependencies between changes. Let's look inside B to see where its arrow comes from.

## How a diff becomes a patch

The agent edits one line in `shop.toml`. Comparing the working copy with the current view produces a **diff**.

```diff
 [checkout]
-timeout = 30
+timeout = 60
```

When you [record](/commands/record) the edit, Atomic resolves the changed region against the graph. The old text occupies a span of content that S introduced. Atomic records operations that retire the old connection and attach the new content in its place. Those operations and their context form a **patch**.

The file path tells you where to look. The graph references tell you what the patch needs. That's why two edits to the same file can be independent.

## How Atomic applies a patch

When Atomic applies B, it checks that the original timeout is available, then uses the recorded graph references to connect the replacement. When you read the file, the view shows `timeout = 60`. The title stays as it was.

What if two agents edited **the same line**? Imagine the checkout settings written together on one line. Both agents start from the same version.

<SameLine />

Atomic's [dual-layer diff and semantic merge](/concepts/dual-layer-diff#same-line-edits) can reduce conflicts by looking at the individual tokens each agent changed. The graph identifies the competing versions. The semantic layer can combine edits to different tokens. If both agents choose different values for the same setting, you still need to decide which value to keep.

## When can you swap two patches?

Two patches **commute** when you can apply them in either order from the same starting state and get the same result. Try B by itself, then compare the last two sequences.

<Commute />

Both orders produce exactly the same file. Their recording histories can still differ.

Now imagine a third patch **C** that replaces B's `timeout = 60` with `timeout = 90`. C refers to content B introduced. If you leave B behind, the text C replaces is missing. You can't simply swap B and C.

Even independent edits can interact at runtime. Commutation answers a question about composing changes. Tests still tell you whether checkout works.

## Shared and draft views

Imagine switching from the checkout team's work to the release candidate. Both views read the same ambient graph. Which version of `shop.toml` should you see?

| View | What it sees | Title | Timeout |
| --- | --- | --- | --- |
| `release` · shared | S | Basket | 30 seconds |
| `checkout` · draft | S, A, B, C | Cart | 90 seconds |

A **shared view** is a durable place for work the team keeps. A **draft view** is a temporary place to record work you can later discard. In this example, `checkout` inherits S from its parent, `release`, and adds A, B, and C. Visibility flows down to the draft. Recording in the draft leaves the parent unchanged.

Switching views updates tracked files in your current working copy. Untracked files stay in place. With an existing shared view called `release`, you can [create a draft](/commands/view) like this before making the edits.

```bash
atomic view create checkout --draft --parent release --switch
atomic view show checkout
```

## What is a closure?

A **closure** is the set you get by starting with your selections and following every required connection until there's nothing left to add. Atomic uses that idea to answer two questions.

- **What can I see?** A view's visibility closure starts with its own changes and those inherited through its parent chain. It includes their dependencies. Atomic follows the graph edges those changes introduced to reconstruct the visible files.
- **What must come along?** A change's dependency closure starts with the selected change and includes everything it requires, directly or indirectly. Each change counts once, even when several paths lead to it.

Suppose the team approves the **90-second timeout**. C replaces the 60 seconds introduced by B. B needs S. Following those references gives you S, B, and C. A is absent because the title plays no part in either timeout edit.

## How does an insert work?

**Choose what to insert. Atomic resolves its dependencies and adds what's missing from the target view.**

- **Entire view.** Atomic takes every change in the source view with its dependency closure. If several changes need S, the target only needs S once.
- **Single change.** Atomic can apply C if its dependencies are already in the target or can come along with C. By default, Atomic brings the missing prerequisites with it. If a required change is unavailable, C can't be applied on its own.

Try **Simulate insert** with C selected. Now choose **Entire view**. Only A remains to insert. Reset and try the entire view first to see all three edits arrive together.

<InsertDemo />

Here's what happens when you insert C into `release`.

1. **Resolve the selection.** Atomic finds C and its prerequisites, B and S. It follows requirements backward. Selecting B alone would never pull in its dependent C.
2. **Check the target.** S is already visible. Atomic checks whether it can add B and C under the applicable conflict and review rules.
3. **Add B, then C.** The release view gains references to the existing changes. Their identities stay the same. A remains in the draft.
4. **Materialize the file.** When you switch to `release`, Atomic reconstructs `shop.toml` from that view's visible edges. Customers get 90 seconds and still see “Basket.”

### Try a selective insert

From the checkout draft, find C in the log. Replace `HASH` with its identifier to inspect what it requires.

```bash
atomic log
atomic change HASH --show-deps --show-hunks
```

The next commands **modify the release view**, show its history, then switch your working copy to it.

```bash
atomic insert HASH --view release
atomic log --view release
atomic view switch release
```

### Insert the entire view

Once the wording is approved, preview the whole draft and then insert it.

```bash
atomic insert preview checkout --to release
atomic insert view checkout --to release
```

If you already inserted C, the preview lists just A. The insert skips B and C and changes “Basket” to “Cart.” If you start with S alone, the same command adds A, B, and C. Either path ends with “Cart” and 90 seconds.

Running [`atomic insert`](/commands/insert) with no arguments from `checkout` targets its parent with the draft's outstanding changes, including any outstanding title edit. [`atomic view promote`](/commands/view) does something different again. It makes the draft itself a shared root view.

## Who made the change and why?

The timeout is now 90 seconds. Six months later, someone asks why 60 wasn't enough. The dependency graph explains why C needed B. To find out why the team wanted C, check [AI attribution](/concepts/ai-attribution) and follow its [provenance](/concepts/provenance-and-evidence) to the recorded intent, agent session, and verification results. A [session attestation](/agents/attestations) groups the changes the agent recorded with the model and usage data it reported.

## Getting started

- **New project.** [Set up Atomic Storage](/getting-started/quick-start) and [connect your first repository](/getting-started/first-repository).
- **Existing Git repository.** [Compare Git and Atomic](/getting-started/comparison-with-git) or [import a copy](/getting-started/migrating-from-git) and keep your existing pull requests.
- **Using a coding agent.** [Record your first agent edit](/getting-started/ai-agent-workflows) and [review what it changed](/guides/review-the-shape-not-the-diff).
- **Working with a team.** [Set up team collaboration](/teams/overview) and decide which views your team shares.

## Next steps

Find a [scenario](/scenarios) for the problem you’re solving. Continue with [Why Changes Compose](/concepts/the-lego-story) for the data model, explore [performance at scale](/concepts/performance-at-scale), or look up a command in the [CLI reference](/commands/overview).

Find the [Atomic source on GitHub](https://github.com/atomicdotdev/atomic) or [report an issue](https://github.com/atomicdotdev/atomic/issues).
