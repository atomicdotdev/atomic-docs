---
title: Atomic Sherpa Quickstart
sidebar_label: Atomic Sherpa for VS Code
description: Install the Atomic Sherpa extension, open your first intent ticket, and connect an Atomic repository to review changes in VS Code.
---

# Atomic Sherpa Quickstart

Atomic Sherpa is an extension for VS Code and compatible editors. Use it to browse and edit intent tickets, inspect recorded changes, and manage Atomic views without leaving your editor. You can try the ticket editor without installing Atomic or opening an Atomic repository.

## 1. Install the extension

Use VS Code 1.101 or later, or a compatible editor such as VSCodium. Search for **Atomic Sherpa** (`atomicdotdev.atomic-sherpa`) in the Extensions view if your editor uses Open VSX. Microsoft VS Code uses a different marketplace by default; install the VSIX instead:

1. Download the `.vsix` from [Open VSX](https://open-vsx.org/extension/atomicdotdev/atomic-sherpa) or from **Assets** on the [GitHub release](https://github.com/atomicdotdev/sherpa-vscode/releases/latest). Do not choose the source archive.
2. Open the Command Palette and run **Extensions: Install from VSIX…**. Select the downloaded file.
3. Reload the editor window if prompted.

## 2. Open your first intent ticket

1. Open a folder containing an `intent.md` or `*.intent.md` file. To try Sherpa without a project, save the [sample intent](https://raw.githubusercontent.com/atomicdotdev/sherpa-vscode/v0.2.0/examples/sherpa.intent.md) as `sherpa.intent.md` in a scratch folder and open that folder.
2. Select **Intents** in the Activity Bar, then select the ticket. The panel discovers workspace files, including intents under `.vault`, and lets you search by title or ID and filter by declared status.
3. Use **Ticket** to read the description and acceptance criteria, or **Source** to see the underlying Markdown and YAML. To edit a field, use **Edit**, apply the change, then save the document as usual.

If the file is already open in the text editor, run **Atomic: Open Intent as Ticket** from the Command Palette, or use **Reopen Editor With… → Atomic Intent Ticket**. Markdown Preview does not render Atomic ticket fields. Sherpa does not validate intents or attest that acceptance criteria were met.

## 3. Connect an Atomic repository

Skip this step if you only want to browse and edit tickets. For version control, follow [Installing Atomic](./installation) to install the **complete runtime**, including the CLI and native library, on the machine running the extension host. In Remote SSH, WSL, or a dev container, install it there rather than on your desktop. Sherpa 0.2.0 supports ordinary source control and history with Atomic **0.22.0**; **Review Change** requires a compatible review runtime, available starting in Atomic **0.23.0**.

1. Open a trusted filesystem workspace in an Atomic repository. If you need one, follow [Your First Repository](./first-repository).
2. Open **Source Control** to see tracked and untracked files. Click a tracked change to compare it with the recorded baseline.
3. Under **Atomic History & Views**, expand a view and select a recorded change to inspect it without switching your working copy. To start a review on a compatible runtime, right-click a recorded change and select **Review Change**.

If Sherpa can't find a compatible runtime, run **Atomic: Installation Guide** from the Command Palette. After installing or upgrading Atomic, fully restart the editor so the extension host can discover it.

## Analytics and privacy

Sherpa shows a one-time notice before sending any usage events. Select **Disable Analytics** there, or turn off the **Sherpa › Telemetry: Enabled** setting (`sherpa.telemetry.enabled`) later. Sherpa also respects the editor's usage-telemetry setting. Events do not contain source code, document text, or repository details. See the [Sherpa analytics privacy notice](https://github.com/atomicdotdev/sherpa-vscode/blob/release/README.md#adoption-analytics) for the complete event and field list.
