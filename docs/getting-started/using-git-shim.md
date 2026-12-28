---
sidebar_position: 9
pagination_next: null
title: Using Git and Atomic together
description: Record a change on an Atomic draft, publish it to a Git pull request, and reconcile the result after a merge, squash, or rebase.
---

import {GitShimWorkflow} from '@site/src/components/PatchStory/GettingStarted';

# Using Git and Atomic together

<a className="cheatsheet-download" href="/workflows/atomic-git-shim-workflow-letter.pdf" download="atomic-git-shim-workflow-letter.pdf">
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
  </svg>
  <span>Download the Git Shim cheat sheet <small>PDF · 1 page</small></span>
</a>

Keep your Git remote, pull requests, and CI. The **Git Shim** connects a Git branch and an Atomic view in one checkout. In this walkthrough you’ll record a free shipping rule on an Atomic draft, send it through review on your Git host, and check what landed on `main`.

<GitShimWorkflow />

## Before you start

Use the clean trial checkout from [Git Fundamentals and Import](/getting-started/migrating-from-git#prepare). If you already imported the repository, [verify the files](/getting-started/migrating-from-git#check-the-files) and continue here. You can try this workflow without creating an Atomic Storage project.

The examples use `origin` for the Git remote and `main` for both the Git branch and the imported shared view. Check your names before continuing.

```bash
git status --short --branch
git remote -v
atomic view list
atomic git shim verify
```

Start with a clean working copy and a matching Git HEAD and Atomic view. If you have already enabled the shim, check `atomic git shim status`. When the mapping is synchronized, [start with a draft](#record).

## 1. Enable the shim {#enable}

Enablement installs advisory hook dispatchers, records the repository configuration, and creates a signed **Anchor** binding between Git HEAD and the Atomic state. By default it also configures fetch rules for Atomic binding and view refs on `origin`.

Use your team's binding key if one is provisioned. For a local trial, this example uses Python 3 to create a new private key file outside the repository. It fails if the file already exists. Keep the key private and use the same path in the next command.

```bash
(umask 077 && python3 -c 'from pathlib import Path; import secrets; (Path.home() / ".atomic-shop-trial.key").open("x").write(secrets.token_hex(32))')
```

After confirming the key path, enable the shim. Check for a successful Anchor and checkpoint. If you have custom Git hooks, follow the integration instructions printed by the CLI before continuing.

```bash
atomic git shim enable --binding-key-file "$HOME/.atomic-shop-trial.key"
```

```bash
atomic git shim reconcile
atomic git shim status
atomic git shim verify
```

Look for a `synchronized` mapping and a successful verification. The status describes the local mapping. You still need to fetch to learn whether the remote has advanced.

## 2. Record a small change on a draft {#record}

In the sample shop repository, start a draft from `main`. Use an equivalent small edit if you are trying this on a different project.

```bash
atomic view create shipping-trial --draft --parent main --switch
```

Add one sentence to the existing README and inspect the edit.

```bash
printf '\nOrders of $50 or more ship free.\n' >> README.md
atomic diff README.md
```

If the diff contains only the intended edit, record it. If an [agent hook](/getting-started/ai-agent-workflows) already recorded the work, skip the manual record. Replace `shipping-trial` in the remaining commands with the actual draft name shown by `atomic view list`.

```bash
atomic record -m "Document free shipping" README.md
```

```bash
atomic git shim verify
git status -sb
atomic insert preview shipping-trial --to main
```

Git may show **detached HEAD** on a draft. The draft has its own projection and may have no named Git branch yet. The insert preview shows what would enter Atomic `main`. Leave the draft separate while the pull request is under review.

## 3. Publish locally, then push the branch {#publish}

Use a fresh branch name. This first command creates the Git branch **locally**. The Atomic view stays a draft.

```bash
atomic git shim publish shipping-trial --branch review/free-shipping
```

Inspect the outgoing commits, the exact diff, and the remote before pushing. A projection can include a commit for switching views as well as the record itself.

```bash
git log --oneline main..review/free-shipping
git diff main...review/free-shipping
git remote -v
git ls-remote --heads origin refs/heads/review/free-shipping
```

For a new branch, the last command should succeed with no matching ref. If a branch already exists, check its owner and history before using that name. Once the result is ready to share, push the named local branch explicitly, even if HEAD is detached.

```bash
git push origin refs/heads/review/free-shipping:refs/heads/review/free-shipping
```

Open a pull request from `review/free-shipping` into `main` on your Git host. Your normal checks and approvals still apply. Pushing the Git branch alone does not transfer every Atomic object or enforce provenance on the receiving server.

## 4. Reconcile after the pull request merges {#after-merge}

With a clean working copy, switch both systems back to the mapped `main` view and fetch the remote changes.

```bash
atomic git shim switch main
git fetch origin
git log --oneline main..origin/main
```

If the incoming commits are the ones you expect, fast-forward Git, reconcile, and verify. Stop if any step fails.

```bash
git merge --ff-only origin/main &&
  atomic git shim reconcile &&
  atomic git shim verify
```

If the forge squashed or rebased the work, [inspect the rewrite](#squash-merge-detection) before inserting anything else. A second insertion of the original draft could repeat work that already arrived through Git.

<details>
<summary>What do hooks, bindings, and server checks protect?</summary>

Hooks help Atomic observe checkouts and rewrites. A local hook can refuse a push, but a receiving server needs its own policy to enforce checks for every contributor. A signed binding ties a Git revision to an Atomic state. Restoring that exact state also requires the corresponding changes.

See [Git Shim commands](/commands/git-shim) for trust, binding transfer, custom hooks, the optional watcher, and receiving-side verification. Existing shadow-sync installations should follow the [cutover procedure](/commands/git-shim#git-shim-cutover--switch-to-the-colocated-shim) before changing their setup.

</details>

## What happens after a squash or rebase? {#squash-merge-detection}

A Git host may replace several commits with one new SHA. The final files can match even when the commit identities differ. Inspect the imported view after reconciliation.

```bash
atomic git shim review --view main
```

Compare the two branch tips and preview the original draft. Use the names from your own pull request.

```bash
git diff --stat main review/free-shipping
atomic insert preview shipping-trial --to main
```

In the shop trial, Git squashed the review branch into one commit on `main`. Here's what the three checks showed immediately after reconciliation.

| Check | Result | Meaning |
| --- | --- | --- |
| Git diff | No output | Both tips contain the same files. |
| Shim review | One squash candidate and a message-based ReviewGate tag | Atomic recognized a possible rewrite from the commit message. |
| Insert preview | One pending change, “Document free shipping” | The original Atomic change still has its own identity. |

**Stop before inserting the draft again.** A matching tree establishes equal content at these tips. A message-based tag alone cannot prove the original change identity or approval. Compare the PR, source revisions, and review evidence. Check for a verified predecessor binding or use explicit review to resolve the relationship. Keep the draft until you have accounted for the original work.

## Troubleshoot the mapping {#recovery}

| What you see | What to do next |
| --- | --- |
| `unpersisted` before shim setup | Check `atomic git shim verify`. A fresh import can match HEAD before a persistent mapping exists. |
| Git ahead | Inspect the new commits. Reconcile a clean mapped checkout and verify again. |
| Atomic ahead | Inspect the view and its Git projection. Publish the intended draft explicitly if it needs a review branch. |
| Diverged or unrepresentable | Preserve both histories. Inspect `atomic git shim status` and the failed verification layer. Avoid force pushes and destructive resets. |
| Conflicts or stale worktree content | Inspect `atomic conflicts` and both diffs. [Resolve the conflict](/concepts/dual-layer-diff) and repeat verification before exporting. |

### Disable the shim

To stop using the shim, run this inside the trial checkout.

```bash
atomic git shim disable
```

Disabling records the configuration change. It leaves the imported history, Git commits, and any remote branches in place. See [recovery operations](/commands/git-shim#recovery-operations) for interrupted operations and [Git commands](/commands/git) for the full import and export options.

For another pull request, [start a fresh draft](#record) from the reconciled view and choose a new draft and branch name. For a larger change, [review the affected callers](/guides/review-the-shape-not-the-diff) before publishing.
