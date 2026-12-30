---
sidebar_position: 8
title: Git Fundamentals and Import
description: Learn how Git commits and branches map to Atomic changes and views. Preview, import, and verify a repository before publishing.
---

import {GitPaths, GitHistory} from '@site/src/components/PatchStory/GettingStarted';

# Git Fundamentals and Import

<a className="cheatsheet-download" href="/workflows/atomic-git-shim-workflow-letter.pdf" download="atomic-git-shim-workflow-letter.pdf">
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
  </svg>
  <span>Download the Git Shim cheat sheet <small>PDF · 1 page</small></span>
</a>

You can try Atomic on a copy of a Git repository while your team keeps working on the original. **Start with one branch, verify the files, then decide where the next change should go.** If your checkout is already imported and verified, go straight to [Using Git and Atomic together](/getting-started/using-git-shim).

## What carries over from Git?

| In Git | After import |
| --- | --- |
| Commit | An imported change has its own Atomic ID. Its Git source revision points back to the original commit. |
| Branch | The selected branch becomes a shared [view](/commands/view). A new draft can start from that view. |
| Merge | The default import follows the first parent. The merged edits arrive with the merge, even when the side branch has no separate view. |
| Pull request and CI | Keep the Git host available for review comments, approvals, and checks. Those records live outside the Git commits. |

<GitPaths />

For Git pull requests with Atomic CLI 0.25.0 or later, [enable the shim directly in a clean clone](/getting-started/using-git-shim#enable). It imports the current branch automatically. Use the [manual import steps](#prepare) below to preview history or select branches yourself.

- [Move to Atomic Storage](#atomic-storage) when Atomic will hold the shared history.
- [Keep Git pull requests with the Git Shim](/getting-started/using-git-shim) when developers and agents will work in the same Git checkout.
- [Export to Git manually](#git-push) when you occasionally need to send a reviewed state to a Git branch.

Still evaluating? [Is Git Good Enough?](/getting-started/comparison-with-git) covers what changes when agents contribute code.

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

For the [manual export workflow](#git-push), you may want a dedicated local branch so the trial's `main` stays put. In that case, run `git switch -c export/shipping` in the clean trial now. Use `export/shipping` as the imported view for the rest of the trial.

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

The two status commands should be quiet, and Atomic should report no conflicts. Look for **Git HEAD matches the current Atomic view**. You can run this read-only check before enabling the shim. It compares the Git tree, index, and working copy with the Atomic projection.

Run your normal build and tests in the trial. Check representative paths with executable permissions, symlinks, generated files, or unusual filenames. If verification fails, [diagnose the mismatch](#recovery) before recording or publishing.

:::warning A local record can move Git HEAD
Recording on an imported shared view can advance the local Git branch even before you enable the shim. Always inspect `git status -sb` and `git log -1` after recording. Keep experiments in the trial checkout.
:::

## 4. Choose one publishing workflow {#publishing}

| Command | Local effect | Sends work to a server? |
| --- | --- | --- |
| `atomic push storage --dry-run` | Previews an Atomic transfer | No |
| `atomic push storage` | Reads the selected Atomic view | Yes, to Atomic Storage |
| `atomic git shim publish` | Creates or updates a local Git branch for a draft | No |
| `git push origin …` | Uses the Git ref you select | Yes, to the Git remote |
| `atomic git push --no-push` | Can create a local Git commit | No |
| `atomic git push` | Can create a commit and send outgoing Git history | Yes, to the Git remote |

### A. Move to Atomic Storage {#atomic-storage}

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

### B. Keep Git pull requests {#git-shim}

Follow [Using Git and Atomic together](/getting-started/using-git-shim) if your team reviews work on a Git host. Start at the step that matches your checkout.

- <span id="enable-the-shim-on-the-verified-checkout">[Enable the shim in a clean clone](/getting-started/using-git-shim#enable)</span>
- <span id="record-a-small-change-on-a-draft">[Record a change yourself](/getting-started/using-git-shim#record)</span>
- [Record turns with an agent](/getting-started/using-git-shim#agent)
- <span id="publish-the-draft-locally-then-push-the-branch">[Publish a branch for review](/getting-started/using-git-shim#publish)</span>
- <span id="after-merge">[Reconcile after the merge](/getting-started/using-git-shim#after-merge)</span>
- <span id="squash-merge-detection">[Check whether a squash or rebase already landed the change](/getting-started/using-git-shim#squash-merge-detection)</span>

### C. Export to Git manually {#git-push}

Use this path for occasional exports from an imported checkout. If you already published a draft through the shim, stay on that workflow.

**Before editing**, confirm which local branch you intend to advance. For a dedicated export branch, create it in the clean Git trial **before the initial import** and import that branch. Keep your team's shared checkout separate.

```bash
git status -sb
git branch --show-current
git remote -v
atomic view list
```

After recording and reviewing your work, check `atomic conflicts`, `git status -sb`, and `atomic git shim verify`. Resolve any mismatches first.

```bash
atomic git push --no-push -m "Document free shipping"
```

**`--no-push` can create a local Git commit.** It prevents remote transfer. If the record already produced a projection commit, the CLI may report “Nothing to commit” while you still have outgoing commits.

```bash
git fetch origin
git log --oneline origin/main..HEAD
git diff origin/main...HEAD
git show --stat -1
```

When the outgoing history is ready, choose a new remote review branch.

```bash
atomic git push --remote origin --branch review/free-shipping
```

`--branch` selects the **remote destination**. It leaves you on the current local branch. Check the new branch on the Git host before opening a pull request.

## Bring later Git commits into Atomic {#incremental-imports}

For a clean, imported branch that can fast-forward to its matching Git upstream, update Git first. The following example assumes the local branch and view are both `main`.

```bash
git fetch origin
git log --oneline main..origin/main
```

After checking the incoming history, run the update. With the shim enabled, use [reconcile](/getting-started/using-git-shim#after-merge) instead.

```bash
git merge --ff-only origin/main &&
  atomic git import --incremental &&
  atomic git shim verify
```

An incremental import reads Git commits already present locally. Repeating it with no new Git revisions can report zero changes. If local and remote history diverged, preserve both tips and inspect the difference before choosing how to integrate them.

## Git commands you'll reach for {#command-translation-guide}

| If you normally use | In Atomic | What to check |
| --- | --- | --- |
| `git status` and `git diff` | `atomic status --short` and `atomic diff` | Pending edits in the current working copy |
| `git add` | `atomic add PATH` | Start tracking a new file. For Git index operations see [stage and unstage](/commands/git-shim#colocated-mode-atomic-stage--atomic-unstage). |
| `git commit` | `atomic record -m "Message" PATH` | Select the intended paths and inspect the resulting change. |
| `git log` and `git show` | `atomic log --short` and `atomic change ID --show-hunks` | The change, dependencies, affected files, and available attribution |
| `git switch` | `atomic view switch VIEW` | Use `atomic git shim switch VIEW` for an existing mapped Git branch and view. |
| `git cherry-pick` | `atomic insert change ID --to main` | Confirm required dependencies and review checks first. |
| `git merge` | `atomic insert preview DRAFT --to main` | Inspect the draft's changes and their closure before [inserting](/commands/insert). Check `atomic conflicts` afterward. |

## If the two sides disagree {#recovery}

| What you see | What to do next |
| --- | --- |
| Unexpected local edits or an import refusal | Keep the files. Inspect `git status`, `git diff`, and `git diff --cached`. Retry in a clean trial checkout. |
| Missing branch after `--all` | Compare `git branch --list` with `git branch -r`. A remote-tracking ref alone does not create a local branch. |
| Conflicts or stale worktree content | Inspect `atomic conflicts` and both diffs. [Resolve the conflict](/concepts/dual-layer-diff) and repeat verification before exporting. |

For a Git branch and view that have drifted apart, [troubleshoot the shim mapping](/getting-started/using-git-shim#recovery).

### Pause or roll back the trial

If you only imported locally, return to the original checkout. Keep the trial until you have accounted for every local change. If you enabled the shim, see [how to disable it](/getting-started/using-git-shim#disable-the-shim).

**Next steps**

- [Use Git Shim](/getting-started/using-git-shim) to send an Atomic draft through your existing pull request workflow.
- [Connect your coding agent](/getting-started/ai-agent-workflows#1-connect-your-agent) in the imported repository. Use your own file and view names in place of the shop example.
- [Query the imported graph](/getting-started/querying-the-graph) using a path from your project. Imported commits may lack the intent and agent evidence shown in the walkthrough.
