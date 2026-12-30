---
sidebar_position: 8
title: Git Fundamentals and Import
description: Preview Git history, select local branches, verify imported changes and files, and migrate shared views to Atomic Storage.
---

import {GitHistory} from '@site/src/components/PatchStory/GettingStarted';

# Git Fundamentals and Import

Use `atomic git import` to bring Git history into Atomic. You can preview the import, choose which branches become views, and verify the result locally before moving your team to Atomic Storage.

<span id="git-shim" /><span id="enable-the-shim-on-the-verified-checkout" /><span id="record-a-small-change-on-a-draft" /><span id="publish-the-draft-locally-then-push-the-branch" /><span id="after-merge" /><span id="squash-merge-detection" />

**Keeping Git pull requests and CI?** Go straight to [Using Git and Atomic together](/getting-started/using-git-shim). With Atomic CLI 0.25.0 or later, the shim imports the current branch during setup. You can skip this walkthrough.

## What carries over from Git?

| In Git | After import |
| --- | --- |
| Commit | An imported change has its own Atomic ID. Its Git source revision points back to the original commit. |
| Branch | The selected branch becomes a shared [view](/commands/view). A new draft can start from that view. |
| Merge | The default import follows the first parent. The merged edits arrive with the merge, even when the side branch has no separate view. |
| Pull request and CI | Keep the Git host available for review comments, approvals, and checks. Those records live outside the Git commits. |

For a comparison of Git and Atomic review workflows, see [Is Git Good Enough?](/getting-started/comparison-with-git).

## 1. Start with a clean copy {#prepare}

This walkthrough uses a Git project named `shop`, a remote named `origin`, and a branch named `main`. Substitute your names. Complete [installation and identity setup](/getting-started/quick-start) first. You only need a hosted Atomic project if you choose Atomic Storage.

From your existing Git checkout, inspect what you have.

```bash
git status --short --branch
git remote -v
git branch -vv
git stash list
```

A clone of the remote leaves behind local commits you haven't pushed, stashes, staged edits, untracked files, and local-only branches. Keep the original checkout. If any of that work belongs in the migration, account for it before the final handoff.

Create a separate checkout of the remote branch. Use an unused sibling directory and a trusted clone URL. If your remote uses a relative local path, supply its absolute path instead.

```bash
git clone --branch main "$(git remote get-url origin)" ../shop-atomic-trial
```

After the clone succeeds, enter the new directory. Run the rest of the guide there.

```bash
cd ../shop-atomic-trial
git status --short --branch
git rev-parse --is-shallow-repository
git branch -a
atomic identity whoami
```

Expect a named branch, no pending changes, and `false` for a full clone. A shallow clone has only part of the history. If you use Git LFS or submodules, check the actual assets and nested repositories separately. A Git submodule entry identifies a revision in another repository.

:::tip Keep the original checkout available
The trial has its own working files, but its Git remote still points to your team's server. Import and verification are local. Stop before any remote push if you're only evaluating.
:::

## 2. Choose how much history to bring over {#git-import}

Suppose you started the shop at **A**, edited the README on `main` at **B**, and added a policy file on `shipping` at **C**. **M** merged the policy into `main`. Switch between the import choices to see which commits receive their own entries.

<GitHistory />

The default follows the first parent of each merge on the selected branch. In this example, the final files include both edits. The policy arrives through **M**. Choose all local branches if you also need the separate history of `shipping`.

### Preview the current branch

Compare the first-parent history with the import preview.

```bash
git log --first-parent --oneline -10
git rev-list --first-parent --count HEAD
atomic git import --dry-run
```

Check the branch and commit count before continuing. The preview runs without creating an Atomic repository. A count is a planning aid. You'll check the actual tree after import.

<details>
<summary>Import a different branch or several branches</summary>

For another branch, check it out in the clean trial first. For example, if `shipping` exists on the remote, switch to it and repeat the preview. Importing a different tree can replace files in this checkout.

```bash
git switch shipping
atomic git import --dry-run
```

For several branches, `--all` uses **local branches**. A clone can list `remotes/origin/shipping` while only `main` exists locally. If `shipping` exists only on the remote, create a local branch for it without leaving `main`.

```bash
git branch shipping origin/shipping
git branch --list
atomic git import --all --dry-run
```

Review every branch listed. Shared commits can appear in multiple counts. If this is the scope you want, use the following command **instead of** the single-branch import in step 3. Then continue with verification.

```bash
atomic git import --all
```

Check each view before relying on it. Combined histories can expose overlapping edits. If you only need the merged result, compare with a fresh first-parent trial.

</details>

<details>
<summary>Choose the importer for a large or unusual history</summary>

| Need | Import option | What changes |
| --- | --- | --- |
| Fresh, single-branch trial | Default | The rolling stream builds graph history and verifies the final tip. It does not independently verify every historical state. |
| Ordinary importer | `--no-stream` | Use this if the stream refuses an input. The single-branch history still follows the first parent. |
| Token-level history at import time | `--with-crdt` | Uses the ordinary importer and builds the semantic layer eagerly. |
| Every local branch | `--all` | Uses the ordinary importer and creates separate views. |
| New Git commits after a previous import | `--incremental` | Uses the ordinary importer and skips Git revisions already imported. |

Repositories with Atomic binding refs can select the ordinary importer automatically. For explicit stream options, memory limits, and project templates, see [Git import options](/commands/git#git-import--import-a-git-repository).

</details>

## 3. Import and verify {#verify-the-import}

For the default single-branch path, run this once inside the trial checkout. The importer creates `.atomic/` alongside `.git/` and initializes Vault by default. You can skip `atomic init`.

```bash
atomic git import
```

### Check the history

```bash
git log --first-parent --oneline -5
atomic view list
atomic log --short -n 7
```

The imported branch in this example is `main`. The `*` marks the current view. A new repository created with `atomic init` normally starts on `dev`, so check the actual name before copying commands from other lessons.

In our three-commit trial, the Atomic log showed **five changes**. Atomic also recorded repository initialization and Vault defaults. The source revision lets you match an imported change to Git even when the counts differ.

| Git record | What to inspect in Atomic |
| --- | --- |
| Commit SHA | Run `atomic change CHANGE_ID` with an ID from the Atomic log. Find **Git source revision** and compare it with `git log`. |
| Author, timestamp, and message | Compare the imported metadata with `git show -s GIT_SHA`. |
| Branch tip | Check the current shared view, the materialized files, and the verification result below. |
| Original pull request, CI, agent session, and approvals | Keep the source system available for evidence that the Git objects never contained. Import cannot reconstruct an agent's original prompts or tool calls. |

### Check the files

```bash
git status --porcelain
atomic status --short
atomic conflicts
atomic git shim verify
```

Expect a clean working copy, no conflicts, and **Git HEAD matches the current Atomic view**. Despite its name, `atomic git shim verify` is a read-only comparison of the Git tree, index, working copy, and Atomic view. It works without enabling the shim.

Run your normal build and tests in the trial. Check representative paths with executable permissions, symlinks, generated files, or unusual filenames. If verification fails, [diagnose the mismatch](#recovery) before recording or publishing.

:::warning A local record can move Git HEAD
Recording on an imported shared view can advance the local Git branch even before you enable the shim. Always inspect `git status -sb` and `git log -1` after recording. Keep experiments in the trial checkout.
:::

## 4. Decide where to share the import {#publishing}

If you are evaluating Atomic locally, you can stop here. To explore the imported history, [query the graph](/getting-started/querying-the-graph) using a path from your project.

### Move to Atomic Storage {#atomic-storage}

Choose this path if your team will pull and push Atomic changes. Create an [empty project](/getting-started/quick-start#5-create-your-first-project) such as `playground/shop-migration`. Keep it separate from the earlier Quick Start project if that project already has a README.

```bash
atomic project show playground/shop-migration
git remote -v
atomic remote -v
```

Git and Atomic keep separate remote lists. We'll keep `origin` for Git and use `storage` for Atomic. Replace `VCS_URL` with the project's VCS URL ending in `/code`. If `storage` already exists, confirm its URL before proceeding.

```bash
atomic remote add storage VCS_URL
atomic remote -v
atomic push storage --from-view main --to-view main --dry-run
```

Check the destination and the proposed transfer. When you're ready to publish the imported view, run the push without the preview flag.

```bash
atomic push storage --from-view main --to-view main
```

Open the hosted `main` view. Verify it from a separate directory with a fresh clone, using the same project URL.

```bash
atomic clone VCS_URL ../shop-atomic-check --view main
```

Run the build and tests from that clone. Repeat the transfer and checks for each additional shared view your team needs. Before changing CI or closing Git writes, agree on a final Git revision, import any remaining commits, and verify the hosted result again.

### Export a view to Git {#git-push}

If you only need an occasional Git export, follow the [manual export example](/commands/git#manual-export). It covers choosing a local branch, inspecting outgoing commits, and selecting the remote destination.

## Catch up before migration {#incremental-imports}

Use an incremental import if teammates pushed more commits to Git during your migration. This example assumes a clean trial checkout on `main` without the shim enabled. For an active shim checkout, [sync after the merge](/getting-started/using-git-shim#after-merge).

```bash
git fetch origin
git log --oneline main..origin/main
```

Check the incoming history, then fast-forward and import the new commits.

```bash
git merge --ff-only origin/main &&
  atomic git import --incremental &&
  atomic git shim verify
```

An incremental import reads Git commits already present locally. Repeating it with no new Git revisions can report zero changes. If local and remote history diverged, preserve both tips and inspect the difference before choosing how to integrate them.

If you already transferred the view to Atomic Storage, [repeat the transfer and verify the hosted view](#atomic-storage) before switching your team over.

## Inspect imported history {#command-translation-guide}

| Git question | Atomic command |
| --- | --- |
| Which branches became views? | `atomic view list` |
| Which changes are on the imported branch? | `atomic log --view main --short` |
| What did one change modify? | `atomic change CHANGE_ID --show-hunks` |
| Which files have local edits? | `atomic status --short` and `atomic diff` |

## Troubleshoot an import {#recovery}

| What you see | What to do next |
| --- | --- |
| Unexpected local edits or an import refusal | Keep the files. Inspect `git status`, `git diff`, and `git diff --cached`. Retry in a clean trial checkout. |
| Missing branch after `--all` | Compare `git branch --list` with `git branch -r`. A remote-tracking ref alone does not create a local branch. |
| Conflicts or stale worktree content | Inspect `atomic conflicts` and both diffs. [Resolve the conflict](/concepts/dual-layer-diff) and repeat verification before exporting. |

If you pause the migration, keep the trial checkout until you have accounted for every local change. Your original checkout remains available.
