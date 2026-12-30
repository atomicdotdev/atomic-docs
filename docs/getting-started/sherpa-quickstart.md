---
sidebar_position: 7
pagination_next: scenarios/index
title: Atomic Sherpa for VS Code
description: Install the Atomic Sherpa VSIX in a compatible editor, then explore intent tickets, recorded changes, agent provenance, and the knowledge graph in a review.
---

import {SherpaTour} from '@site/src/components/PatchStory/GettingStarted';

# Atomic Sherpa for VS Code

In [Querying the Graph](/getting-started/querying-the-graph), you followed a file back to the task and acceptance criterion that explained it. **Atomic Sherpa** lets you explore those relationships inside your editor. Start with the `shop` folder you already have.

## 1. Install the VSIX

[Download Atomic Sherpa from Open VSX](https://open-vsx.org/extension/atomicdotdev/atomic-sherpa) or choose the **.vsix** file under **Assets** on the [GitHub release](https://github.com/atomicdotdev/sherpa-vscode/releases/latest).

1. Open VS Code 1.101 or later, or an editor compatible with that extension API, such as Cursor, Windsurf, or VSCodium.
2. Press **Cmd+Shift+P** on macOS or **Ctrl+Shift+P** on Windows or Linux.
3. Run **Extensions: Install from VSIX…** and select the downloaded file.
4. Reload the window if prompted. Open **Extensions** and confirm that **Atomic Sherpa** is enabled.

If your editor uses Open VSX, you can install directly from **Extensions** by searching for `atomicdotdev.atomic-sherpa`.

## 2. Open your shop repository

Open the folder you created in [Your First Repository](/getting-started/first-repository). Use a trusted workspace for repository features.

**Find the plan.** Select **Intents** in the Activity Bar. Search for the free shipping intent from [Atomic Vault](/getting-started/atomic-vault). Open **Ticket** to read the criteria and tasks. Switch to **Source** to see the Markdown behind the ticket.

**Find the change.** Open **Source Control → Atomic History & Views**. Expand the draft or shared view containing your work. Select a change ID to inspect it without switching your working copy. Compare the recorded files with the task's planned files.

**Check the evidence.** Right-click the recorded change and choose **Review Change**. If the change has a governing intent, compare its criteria with the recorded evidence. For the shipping example, check whether the agent verified the wording in the README or ran the calculator at exactly $50.

## 3. See the knowledge graph in the editor

These screenshots follow the Wordle example from [Atomic Vault](/getting-started/atomic-vault#follow-one-rule-through-the-code). The first intent builds the board. The second adds scoring when the player presses Enter. Both changes live on the draft `dark-thunder-fa18`.

Select a screenshot to follow the work. Click the image to inspect it at full size.

<SherpaTour />

## 4. Connect the editor to the CLI

| What you explored | Where to look in Sherpa | What to compare |
| --- | --- | --- |
| [Your First Repository](/getting-started/first-repository) | **Source Control** | Select a tracked edit to see the diff against the recorded baseline. |
| [AI Agent Workflows](/getting-started/ai-agent-workflows) | **Atomic History & Views** → change → **Provenance** | Match the change ID to the recorded request and the events the integration captured. |
| [Atomic Vault](/getting-started/atomic-vault) | **Intents** → **Ticket** | Follow a task to its criterion and check the evidence behind its status. |
| [Querying the Graph](/getting-started/querying-the-graph) | **Open change graph** | Select a node and inspect its relationships. Compare its ID with the detailed intent graph. |
| [Reviewing a change](/guides/review-the-shape-not-the-diff) | **Review Change** → **Blast radius** | Inspect the recorded call relationships and any gaps in coverage. |

To compare the ticket and history with the terminal, run these commands from the same repository.

```bash
atomic view list
atomic intent list
atomic log --short -n 5
```

The log defaults to your current view. If you're inspecting another view in Sherpa, use `atomic log --view VIEW_NAME --short` with its name. To explore the plan, substitute your own intent key below.

```bash
atomic intent graph SHOP::alice::1 --details
```

## If something is missing

<details>
<summary>The Intents panel is empty or the file opens as Markdown</summary>

Open a workspace containing an `intent.md` or `*.intent.md` file. Sherpa discovers files in the current working copy, including `.vault/intents/`. Inspecting another view's history leaves the files on disk unchanged.

With the intent file open, run **Atomic: Open Intent as Ticket**. You can also use **Reopen Editor With… → Atomic Intent Ticket**. To try just the editor, save the [sample ticket](https://raw.githubusercontent.com/atomicdotdev/sherpa-vscode/v0.2.0/examples/sherpa.intent.md) as `sherpa.intent.md` and open its folder.

</details>

<details>
<summary>Tickets open, but history or review is unavailable</summary>

Ticket editing works without the Atomic runtime. Source control requires a compatible CLI, native library, and runtime manifest on the machine running the extension. With Remote SSH, WSL, or a dev container, install Atomic in that environment.

Run **Atomic: Installation Guide** to identify the extension host and check the runtime. Follow [Quick Start](/getting-started/quick-start#1-install-atomic) and restart the editor after installing or updating Atomic. Sherpa 0.3.0 supports ordinary history with a compatible Atomic 0.22.0 runtime. **Review Change** requires review capabilities available from Atomic 0.23.0.

</details>

<details>
<summary>The change opens, but the intent or agent timeline is missing</summary>

Check whether the agent [bound the intent to the turn](/getting-started/atomic-vault#4-bind-the-plan-before-editing) and whether its [hooks ran successfully](/agents/hook-health). A matching filename alone cannot establish which intent governed a change. Installing Sherpa later cannot recover events the integration never captured.

</details>

<details>
<summary>Manage usage analytics</summary>

Choose **Disable Analytics** in the initial notice or turn off **Sherpa › Telemetry: Enabled** in Settings. Sherpa also respects the editor's usage telemetry setting. See [Sherpa's analytics notice](https://github.com/atomicdotdev/sherpa-vscode/blob/release/README.md#adoption-analytics).

</details>

## Try a review on your own

Open the shipping change in Sherpa. Can you explain whether an order of exactly **$50** qualifies and point to the evidence behind your answer?

[Check which callers a change could affect](/guides/review-the-shape-not-the-diff), [trace an agent’s work](/agents/overview), or [find a scenario](/scenarios) for your team.
