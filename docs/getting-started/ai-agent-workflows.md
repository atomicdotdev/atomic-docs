---
sidebar_position: 3
title: AI Agent Workflows
description: Connect a coding agent to your shop repository, inspect its first recorded change, and review the draft before sharing it on Atomic Storage.
---

import {AgentWalkthrough} from '@site/src/components/PatchStory/GettingStarted';

# AI Agent Workflows

In [Your First Repository](/getting-started/first-repository), you recorded a README with one line, `# Shop`, and pushed it to Atomic Storage. Now give your coding agent one small edit. You'll follow that edit from the agent's draft to the shared `dev` view.

**Using Git pull requests?** With Atomic CLI 0.25.0 or later, follow the [Git shim agent workflow](/getting-started/using-git-shim#agent) to publish a local review branch and sign the session before pushing. This walkthrough uses Atomic Storage.

<AgentWalkthrough />

## 1. Connect your agent

Start in the `shop` folder. The `*` marks your current view. Before starting the agent, check that it appears beside `dev` and that you have no unfinished edits.

```bash
atomic view list
atomic status --short
```

If Atomic can detect your agent from its project settings, run this once.

```bash
atomic agent enable
```

If you use several agents, choose one by name instead. This example connects Cursor.

```bash
atomic agent enable --agent cursor
```

See [Install an agent integration](/agents/installing-agent-integrations) for other agents and any setup inside your editor. For example, in OpenCode, select the **Atomic** agent.

```bash
atomic agent status --verbose
```

Check that Atomic lists the hooks for your agent. Hooks tell Atomic when a turn starts and ends so it can record the edits made during that turn.

## 2. Give the agent one edit

Open a fresh agent session in `shop` and send this prompt.

> In README.md, add a blank line below the Shop heading and then the sentence “Shop is a checkout demo.” Change only README.md. Show me the diff and stop.

Wait for the agent to finish, then end the session. The hook records the edit in a draft. You can skip the manual `atomic add` and `atomic record` steps from the previous lesson.

## 3. Find the recorded change

```bash
atomic view list
```

By default, Atomic creates a draft with a random name like `bold-creek-4821`. The name follows the pattern `<word>-<word>-<number>`. The last part is hexadecimal, so it can also contain letters from `a` through `f`.

```text
dev                  [shared]  (3 changes)
  - * bold-creek-4821  [draft]   (1 change, 3 inherited)  parent: dev
```

The `*` is now beside `bold-creek-4821`. Atomic leaves you on the agent's draft when the session ends so you can review the work. The draft inherited three changes from `dev` and added one of its own, the README edit.

Replace `bold-creek-4821` with the name beside the `*` in your output. Keep this terminal open so you can reuse `$DRAFT` in the remaining steps.

```bash
DRAFT=bold-creek-4821
atomic log --view "$DRAFT" --short
```

Copy the identifier beside the README edit and use it in place of `O4GKYKE2NMK5`.

```bash
atomic change O4GKYKE2NMK5 --show-hunks
```

Check the author and the list of changed files. You should see only `README.md`. To see what Atomic captured about the session, inspect its [attestations](/agents/attestations).

```bash
atomic agent attest --view "$DRAFT" --verbose
```

Model, token, and cost details depend on what the integration reports. [AI Attribution](/concepts/ai-attribution) explains how Atomic connects an agent's work to your identity.

:::tip No new change?
A read-only turn can finish successfully without recording a change. If the agent edited the file and the draft is empty, check `atomic agent status --verbose` for failed hooks and follow [Hook Health and Troubleshooting](/agents/hook-health).
:::

## 4. Review the draft

```bash
atomic diff --from dev --to "$DRAFT"
atomic review --from "$DRAFT" --to dev --html
atomic insert preview "$DRAFT" --to dev
```

Check the sentence and its placement in the diff. Read the HTML report for any findings, then confirm that the insertion preview lists only the change you reviewed.

**Inserting a view brings in every change in that view along with its dependencies.** If you see unrelated work, stop here.

If your project requires a signed decision, [evaluate and publish the review](/guides/publish-evaluated-review) before continuing. Publishing records the decision. Your files stay where they are until you insert.

## 5. Share the edit

When you're satisfied with the change and all required checks have passed, return to `dev` and insert the draft.

```bash
atomic view switch dev
atomic insert view "$DRAFT" --to dev
atomic conflicts
```

If Atomic reports no conflicts and your local README looks right, push the updated `dev` view.

```bash
atomic push origin
```

Open `playground/shop` on [Atomic Storage](https://atomic.storage). The README in `dev` should now match the edit you reviewed.

```text
# Shop

Shop is a checkout demo.
```

**Next:** [Atomic Vault](/getting-started/atomic-vault)
