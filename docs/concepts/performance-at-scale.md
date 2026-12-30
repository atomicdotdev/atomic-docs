---
sidebar_position: 8
title: Atomic Performance
description: See what Atomic measured over 100,000 sequential changes, how file indexing limits reads, and what to measure for concurrent agents.
keywords: [atomic, performance, benchmarks, file index, remote sync]
---

import {FileIndex} from '@site/src/components/PatchStory/Performance';

# Atomic Performance

Does recording the next change get slower as the history of a file grows?

In a January 2026 stress test, Atomic recorded **about 1,680–1,690 changes per second**. Throughput stayed roughly steady as the dependency chain grew from 10 to 100,000 changes. The longest run took about a minute.

## What the benchmark measured

The test started with 1,000 synthetic files across 50 directories. Each change appended one line to the same file and depended on the previous change. That gave Atomic a long chain of small edits to record, one at a time.

The result tells us how Atomic handled that chain. It leaves two practical questions open. How quickly can an agent read one file in a large repository? What happens when several agents write at once?

<details>
<summary>How to interpret the timing</summary>

The benchmark reports throughput and an approximate total time. Dividing one second by the reported throughput gives about **592–595 microseconds per change**. The source also cites roughly 500 microseconds, which doesn't match that calculation.

The report omits the machine configuration, build revision, runnable test, and raw samples. It provides no latency percentiles or end-to-end CLI timings. Use the result as a reference for this workload.

</details>

## Reading one file in a large repository

An agent checking the timeout in `shop.toml` needs the [graph entries](/concepts/graph-model-explained) for that file. Atomic keeps a secondary index that groups entries by file identity. Once it locates the first entry, it can read the rest of that file's range together.

Select a file to see its range highlighted. The 100 entries below are an illustration. They represent index entries, so a larger range means more entries to read.

<FileIndex />

The biggest benefit comes when the target file accounts for a small fraction of the graph. A repository-wide operation may still need every entry. Maintaining the second index also adds storage and work on writes.

<details>
<summary>How the two indexes work</summary>

| Index | Key | Use |
| --- | --- | --- |
| `GRAPH` | Graph vertex | Follow connections across the repository |
| `INODE_GRAPH` | File identity and graph vertex | Read one file's entries together |

For **n** total index entries and **m** entries in the selected file, a B-tree lookup followed by a range scan costs **O(log n + m)**. A full scan costs **O(n)**. This model covers the index traversal only. Reading files, parsing code, and starting a CLI process add their own costs.

</details>

## Syncing after a few changes

Imagine a remote with 100,000 recorded states. Your last sync was recent. How much history does Atomic need to check before it can fetch the updates?

With a usable cache, Atomic can compare [Merkle values](/concepts/the-lego-story#how-can-you-verify-the-result) halfway through the search range. A match moves the search forward. A mismatch moves it back. Each comparison cuts the remaining range roughly in half.

For 100,000 states, that takes **about 17 comparisons** to locate the split. Atomic still needs to transfer the changes that follow it. Network latency affects each remote check, and a cold cache may require the full change list.

## Measuring concurrent agents

The sequential test used one writer. To evaluate [multiple agents](/guides/multiple-ai-agents-without-merge-conflicts), start with one agent and repeat the same work with more agents. Run it once with separate files and again with overlapping edits.

| Question | What to measure |
| --- | --- |
| Does more work finish? | Successful changes per second and failures |
| How long does an agent wait? | Median, p95, and p99 latency for each command |
| Where do agents compete? | Lock wait time, conflicting edits, and retries |
| What does the workload cost? | Peak memory, database growth, and bytes written |

Keep the repository, machine, build, and cache conditions consistent. Report local recording and remote sync separately so readers can tell where the time went.
