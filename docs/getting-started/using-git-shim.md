---
sidebar_position: 9
pagination_next: null
title: Using Git and Atomic together
description: Enable the Git shim in a clean clone, record changes yourself or with an agent, review the local branch, push a pull request, and sync after merge.
---

import {GitShimWorkflow} from '@site/src/components/PatchStory/GettingStarted';

# Using Git and Atomic together

<a className="cheatsheet-download" href="/workflows/atomic-git-shim-workflow-letter.pdf" download="atomic-git-shim-workflow-letter.pdf">
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
  </svg>
  <span>Download the Git Shim cheat sheet <small>PDF · 1 page</small></span>
</a>

Keep your Git remote, pull requests, and CI. The **Git shim** connects a Git branch and an Atomic view in the same checkout. You can record a change yourself or let an agent record each turn. Either way, you review the result locally before you push.

**Both workflows require Atomic CLI 0.25.0 or later.** Check your version with `atomic --version` before enabling the shim.

## Enable the shim once {#enable}

Start in a clean Git clone with at least one commit. This example uses `main`, `origin`, and an existing `README.md`. Substitute your branch, remote, and file names.

```bash
git status -sb
git remote -v
atomic identity list
```

**If you plan to use an agent**, check for a default Atomic identity before enabling the shim. If you need one, [set up your identity](/getting-started/quick-start) or run the following with your own email and name.

```bash
atomic identity new --email you@example.com --set-default dev
```

Run this from the Git checkout. You can skip `atomic init` and `atomic git import`. If you already [imported the repository](/getting-started/migrating-from-git), use that checkout.

```bash
atomic git shim enable
atomic status
atomic git shim status
atomic git shim verify
```

Atomic imports the current branch if needed, installs Git hooks, and signs a baseline connecting Git HEAD to the Atomic view. It manages the binding key outside the checkout. For agent work, it also adds eligible local signing identities to the repository’s trusted signers. Check the enable output for hook installation instructions if you have custom hooks.

Look for `Git shim: synchronized (refs/heads/main)` in `atomic status` and a successful verification. The mapping describes your local checkout. Git still handles fetching and pushing.

## Choose who makes the change

Both examples document the same free shipping rule. **Follow one path** in this checkout.

| If you… | Start here | What records the change? |
| --- | --- | --- |
| Edit the file yourself | [Human workflow](#record) | You run `atomic record` on a draft. |
| Ask OpenCode to edit it | [Agent workflow](#agent) | Hooks record each turn on a session draft. End the session before pushing. |

<GitShimWorkflow />

## Human workflow {#record}

Create a draft from `main`. Git can show a detached HEAD because the draft has no named branch yet. Your local `main` stays where it was.

```bash
atomic view create shipping-trial --draft --parent main --switch
printf '\nOrders of $50 or more ship free.\n' >> README.md
atomic diff README.md
```

If the diff contains only your edit, record it. The shim writes a Git commit with your message and an `Atomic-Changes` trailer. You can inspect both with Git.

```bash
atomic record -m "Document free shipping" README.md
git log -1 --format=%B
atomic git shim verify
```

Continue to [create a local review branch](#branch). You do not need a second `git commit`.

### Already working on a Git branch? {#git-first}

You can also start from clean `main` and use a regular Git branch instead of an Atomic draft. Sync once to adopt the new branch, then again after committing.

```bash
git switch -c docs/shipping
atomic git shim sync
printf '\nOrders of $50 or more ship free.\n' >> README.md
git diff README.md
```

```bash
git add README.md
git commit -m "Document free shipping"
atomic git shim sync
atomic git shim verify
```

The Git branch already exists. Review it and push `docs/shipping` as usual, then [bring the merge back](#after-merge). After a Git amend, merge, or rebase, finish the operation and sync the clean checkout again. `sync` is an alias for `reconcile`.

## Agent workflow {#agent}

Start on synchronized `main`. Install the [OpenCode integration](/agents/installing-agent-integrations) once and confirm the hooks are active. The Git hooks installed by the shim and the agent hooks that record turns have different jobs.

```bash
atomic agent enable --agent opencode
atomic agent status --verbose
```

Open a fresh OpenCode session in this checkout, select **Atomic**, and send one request.

> Add “Orders of $50 or more ship free.” to README.md. Change only that file. Show me the diff and stop. Leave commits and pushes to me.

Wait for the turn to finish. In a second terminal in the same checkout, inspect the current view and the new commit.

```bash
atomic view list
atomic log --short -n 3
git log -1 --format=%B
atomic git shim verify
```

The `*` marks the session draft. Its generated name may look like `bold-creek-4821`. The hook records the edit and the shim projects it into Git. Skip manual draft creation, `atomic record`, and `git commit`. If the record is missing, inspect the hook status and working copy before continuing.

**A finished turn and a finished session are different.** Keep the session open if you want another turn. You can create and inspect a local branch now. The session-end hook signs the attestation needed for the push.

<span id="publish" />

## Create a local review branch {#branch}

Pick an unused Git branch name. `atomic git shim branch` uses the current draft by default, so you can skip typing the agent’s generated view name.

```bash
atomic git shim branch review/free-shipping
git log --oneline main..review/free-shipping
git diff main...review/free-shipping
```

The branch exists only in your clone. The Atomic view stays a draft. Check the full diff and run your project’s tests before sharing it.

### Respond to feedback on the same draft

For example, suppose a reviewer asks whether a $50 order qualifies.

- **Human** — Edit the sentence to say “Free shipping starts at $50, including orders of exactly $50.” Check `atomic diff README.md`, then run `atomic record -m "Clarify the shipping threshold" README.md`.
- **Agent** — In the same session, ask “Clarify that an order of exactly $50 qualifies. Edit only README.md and show the diff.” Wait for the turn to finish.

Later records advance the same local branch automatically. Running `atomic git shim branch` again without a name reuses the mapping.

```bash
atomic git shim branch
git log --oneline main..review/free-shipping
git diff main...review/free-shipping
atomic git shim verify
```

## Push and open the pull request {#push}

**For agent work, end the session first.** Let the integration finish its session-end hook, then run `atomic agent attest --verbose` to inspect the [attestation](/agents/attestations). With the shim’s pre-push hook installed, a push before signing can fail with `no same-session attestation`. Finish the original session and retry after checking the evidence.

Check the destination and the branch name. For the first push, expect no matching remote branch. If one exists, check its owner and history before proceeding.

```bash
git remote -v
git ls-remote --heads origin refs/heads/review/free-shipping
```

Push the named branch even if HEAD is detached.

```bash
git push -u origin review/free-shipping
```

Open a pull request on GitHub or a merge request on GitLab targeting `main`. **Leave the Atomic draft separate while the request is open.** For updates, review the new commits and run `git push origin review/free-shipping` after any contributing agent session has ended.

**Before a squash merge**, keep the original commit messages in the squash message, including every `Atomic-View`, `Atomic-State`, and `Atomic-Changes` line. Replacing the messages with just the PR title removes the references the shim uses to find the original changes. Keep the draft and its records available through verification.

## Do I need to insert the draft into the shared view? {#after-merge}

**No. For both human and agent drafts, merge once on your Git host, then sync the shared view.** Pushing a review branch leaves `main` unchanged. After the merge, the shim brings the accepted work into your local Atomic `main` view. Running `atomic insert view` separately can reapply work that already landed.

**For a manual sync**, start with a clean checkout. Switch both systems to `main` and fast-forward from the remote. If status shows `git-ahead`, Git has commits the view has yet to import.

```bash
atomic git shim switch main &&
  git pull --ff-only origin main &&
  atomic git shim status &&
  atomic git shim sync &&
  atomic git shim verify
```

**For your next OpenCode session**, you can instead use Git directly after the merge.

```bash
git checkout main && git pull --ff-only origin main
```

Start a fresh session after the pull succeeds. The session-start hook reconciles the clean checkout before the next turn. Check `atomic git shim verify` before assigning new work. If Git is busy or the checkout has pending edits, [resolve that first](#recovery).

### Check whether the original changes landed {#check-originals}

After either sync path, use this optional **read-only** check. Replace `shipping-trial` with the original draft name from `atomic view list` for agent work. Skip this check if you worked directly on a Git branch without a draft.

```bash
atomic insert preview shipping-trial --to main
```

When the shared view contains all the draft’s changes, the preview reports:

```text
✓ No changes to insert - target view is up to date.
```

You’re done. Start the next task from the updated `main`. If the preview still lists changes, [check the merge evidence](#squash-merge-detection) before taking further action.

<details>
<summary>What do hooks, bindings, and server checks protect?</summary>

Hooks help Atomic observe checkouts and rewrites. A local hook can refuse a push, but a receiving server needs its own policy to enforce checks for every contributor. A signed binding ties a Git revision to an Atomic state. Restoring that exact state also requires the corresponding changes.

See [Git Shim commands](/commands/git-shim) for trust, binding transfer, custom hooks, the optional watcher, and receiving-side verification. Existing shadow-sync installations should follow the [cutover procedure](/commands/git-shim#git-shim-cutover--switch-to-the-colocated-shim) before changing their setup.

</details>

## Why can a merged draft still show pending changes? {#squash-merge-detection}

`atomic git shim verify` checks that the Git checkout and Atomic view agree. `atomic insert preview` asks which original change IDs are missing from the shared view. The files can match even when those IDs differ.

For a squash merge, the shim reads the `Atomic-Changes` trailers from the combined commit message. Each trailer identifies original change records. When those records are available locally, the shim can insert them with their dependencies during sync and check that they reproduce the merged files. If the contents differ, it rolls back that insertion.

| In a local trial with two draft changes | Result after sync |
| --- | --- |
| Squash retained both original commit messages | The shared view contained both original changes. The preview was empty. |
| Squash replaced the messages with a title | The files matched, but both original changes still appeared in the preview. |

**If changes are pending, keep the draft and do not insert it manually.** Check the merged revision and the review branch against the approved pull request. Replace `MERGED_SHA` with the revision that landed on `main`.

```bash
git show -s --format=%B MERGED_SHA
git log --format=%B main..review/free-shipping
atomic git shim review --view main
```

Look for missing trailers, unavailable original records, conflict resolutions, or later edits on the draft. A merge commit or rebase can also leave the original IDs pending. If the records are missing, retrieve them from the repository that holds them. A commit message alone cannot restore their provenance. Use the [binding and review commands](/commands/git-shim) to investigate any remaining mismatch.

## Troubleshoot the mapping {#recovery}

| What you see | What to do next |
| --- | --- |
| `unpersisted` before shim setup | Check `atomic git shim verify`. A fresh import can match HEAD before a persistent mapping exists. |
| Session start refused with an active Git lock | Let the Git operation finish. Inspect `git status` and preserve any edits before retrying. |
| Missing same-session attestation | End the agent session, check `atomic agent attest --verbose` and the configured signing identity, then retry the push. |
| Git ahead | Inspect the new commits. Reconcile a clean mapped checkout and verify again. |
| Atomic ahead | Inspect the view and its Git projection. Use `atomic git shim branch NAME` if the draft needs a local review branch. |
| Diverged or unrepresentable | Preserve both histories. Inspect `atomic git shim status` and the failed verification layer. Avoid force pushes and destructive resets. |
| Conflicts or stale worktree content | Inspect `atomic conflicts` and both diffs. [Resolve the conflict](/concepts/dual-layer-diff) and repeat verification before exporting. |

### Disable the shim

To stop using the shim, run this inside the trial checkout.

```bash
atomic git shim disable
```

Disabling removes the shim’s Atomic-owned Git hooks and the shim status line. It leaves the imported history, Git commits, and any remote branches in place. See [recovery operations](/commands/git-shim#recovery-operations) for interrupted operations and [Git commands](/commands/git) for the full import and export options.

For another pull request, [start a fresh draft](#record) or [begin a new agent session](#agent) and choose a new review branch. For a larger change, [review the affected callers](/guides/review-the-shape-not-the-diff) before pushing.
