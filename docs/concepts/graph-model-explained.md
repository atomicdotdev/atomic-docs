---
sidebar_position: 2
title: The Graph Model
description: Follow a replacement through the content graph and reconstruct earlier file values using graph edges and change records.
---

import {ReplacementGraph} from '@site/src/components/PatchStory/Attribution';

# The Graph Model

**Where did the 60-second timeout go?**

You open `shop.toml`. The timeout is **90 seconds**. The 60-second line you're looking for is gone.

In [Why Changes Compose](/concepts/the-lego-story#what-happens-when-two-drafts-share-a-fix), both drafts carried the same fix, B. Then C replaced its value. The graph keeps enough context to reconstruct either version.

## Where did the old line go?

Select S, then B, then C. The solid pink connection shows which line Atomic reads after the checkout heading. Dashed connections show earlier versions.

<ReplacementGraph />

Atomic calls this a **soft delete**. When C replaces the line, Atomic marks the old connection as deleted and connects the replacement. The earlier content remains addressable through its recorded change. That's how you can inspect B even though the file now shows C.

The drawing follows one setting. It leaves out the surrounding file and shows each replacement as a single connection. For a closer look at the byte ranges behind it, see [how a patch finds its place](/concepts/the-lego-story#how-does-a-patch-find-its-place).

## Trace the line back to its change

### 1. Identify the visible change

Run [`atomic blame`](/commands/blame) on the file. Look for the change identifier beside the timeout.

```bash
atomic blame --short shop.toml
```

Here are the last two lines from the checkout example, with author and date omitted.

```text
FSV77NUE665U    [checkout]
XYNSZK5XN4XI    timeout = 90
```

The heading still belongs to S. The value belongs to C. Our question is about the earlier line C replaced.

:::caution Check the active view
Compare the text in blame with the file on disk. In a test with Atomic `0.24.0 (90dffc21482a-dirty)`, switching to `hotfix` restored 60 seconds in the file, but blame still showed 90. If the values disagree, check [`atomic log`](/commands/log) for the active view and inspect the changes before drawing conclusions.
:::

### 2. Inspect the replacement

Use the identifier from your own output in place of `HASH`. The identifiers shown here come from one run.

```bash
atomic change HASH --show-deps --show-hunks
```

In this example, C lists two dependencies. Inspect each with the same command.

| Change | Identifier | Recorded operation |
| --- | --- | --- |
| C | `XYNSZK5XN4XI` | Replaced the timeout with 90 seconds |
| B | `QPMH4IBBZ4L4` | Replaced the timeout with 60 seconds |
| S | `FSV77NUE665U` | Created the original file |

The graph summary for C reads `+1 vertices, ~1 edges, 13 bytes`. The new span contains `timeout = 90` and its newline. The edge update retires the previous connection. The same counts appear on B, even though B supplied a different value.

A dependency list can include shared context like S. To confirm which edit introduced a value, inspect the [recorded change](/commands/change) and compare the file in a view that still shows it. In this example, `hotfix` still shows 60.

### 3. Reconstruct the earlier file

Compare the two views from [Why Changes Compose](/concepts/the-lego-story). Both include B. Only one includes C.

| View | Visible replacement | File output |
| --- | --- | --- |
| `hotfix` | B replaces the original span | `timeout = 60` |
| `checkout` | C replaces B’s span | `timeout = 90` |

The graph still contains B in both cases. Which connection Atomic follows determines which value you read.

## How many operations did the change record?

The timeout replacement retires one connection and adds a span. [Hunks](/concepts/hunks-edit-replacement) shows how Atomic groups those actions and what happens when the same change also inserts and deletes text elsewhere in the file.
