---
pagination_prev: getting-started/sherpa-quickstart
title: Scenarios
slug: /scenarios
description: Find a practical Atomic workflow for coordinating agents, tracing changes, reviewing code, fixing mistakes, and measuring rework.
---

import {ScenarioFinder} from '@site/src/components/PatchStory/Scenarios';

# Scenarios

<p className="scenario-intro">Choose a question for a walkthrough, or jump straight to the CLI reference if you already know the workflow.</p>

<ScenarioFinder />

**Coming from Git?** [Is Git good enough for coding agents?](/getting-started/comparison-with-git) compares the evidence behind one fix. [Can I keep my Git pull requests?](/getting-started/using-git-shim) shows how to try Atomic alongside your current review process.

## Plan and coordinate

| Question | First step | CLI reference |
| --- | --- | --- |
| [What is agent-native version control?](/guides/version-control-for-ai-agents) | Check whether you can follow a recorded change to its task, dependencies, and evidence. | [`atomic change`](/commands/change) |
| [How do we standardize agent workflows across a team?](/agents/installing-agent-integrations) | Give each editor the right integration, then verify recording on the same small task. | [`atomic agent enable`](/commands/agent) |
| [How do I capture developer intent before an agent edits code?](/scenarios/capture-intent) | Write the boundary case first and bind the plan to the active turn. | [`atomic intent`](/commands/intent) |
| [How do I preserve context across coding sessions?](/scenarios/session-context) | Retrieve a prior decision by file and verify the criterion it came from. | [`atomic vault context`](/commands/vault) |
| [How do I run multiple coding agents in parallel without merge conflicts?](/guides/multiple-ai-agents-without-merge-conflicts) | Give each writer a working directory and agree who owns shared interfaces. | [`atomic sandbox create`](/commands/sandbox) |
| [How do agents coordinate work with RPC, async sync, and server intents?](/guides/agent-rpc-async-coordination) | Inspect server intents to claim open work, check conflicts over RPC without pushing or pulling, then validate on Atomic Storage. | [`atomic insert preview`](/commands/insert) |

## Trace agent work

| Question | First step | CLI reference |
| --- | --- | --- |
| [How do I know which AI agent made a change?](/agents/overview) | Match the change to a session, then check the attribution the integration supplied. | [`atomic session show`](/commands/session) |
| [How do I see what Claude Code or Cursor changed and why?](/guides/track-ai-agent-changes-and-reasoning) | Start with a file and follow the change ID to its hunks and recorded goal. | [`atomic log`](/commands/log) |
| [What is the difference between an agent trace and provenance?](/agents/provenance) | Separate the events a hook observed from the relationships Atomic inferred. | [`atomic provenance trace`](/commands/provenance) |
| [Why is an agent turn missing from history?](/agents/hook-health) | Check whether the turn edited a file, then inspect dispatch and recording failures. | [`atomic agent status`](/commands/agent) |

## Review and approve

| Question | First step | CLI reference |
| --- | --- | --- |
| [How do I review a large pull request written by an AI agent?](/guides/review-large-ai-generated-pull-request) | Preview the changes that would land, then inspect risky files and missing tests. | [`atomic insert preview`](/commands/insert) |
| [How do I find callers an AI change could break?](/guides/review-the-shape-not-the-diff) | Trace a changed contract to a consumer and test the repaired behavior. | [`atomic review`](/commands/review) |
| [Who approves an AI change before it ships?](/guides/publish-evaluated-review) | Identify the authorized reviewer, inspect the pinned criteria, and verify the signed decision. | [`atomic review publish`](/commands/review#publication) |
| [How do I build an audit trail for AI-generated code?](/guides/audit-trail-for-ai-generated-code) | Connect the requirement, recorded change, session evidence, and approval. | [`atomic provenance show`](/commands/provenance) |

## Fix mistakes and measure outcomes

| Question | First step | CLI reference |
| --- | --- | --- |
| [How do I find the root cause of a bug an AI agent introduced?](/guides/root-cause-ai-agent-bug) | Reproduce the failure and identify the first change that made the test fail. | [`atomic blame`](/commands/blame) |
| [How do I undo changes an AI coding agent made?](/scenarios/undo-agent-changes) | Determine whether the edit is unrecorded, on a draft, or already shared. | [`atomic unrecord`](/commands/unrecord) |
| [How do I stop agents from rereading the whole codebase?](/guides/reduce-ai-agent-rework) | Start with a narrow query, inspect related symbols, and save reusable decisions. | [`atomic query`](/commands/query) |
| [How do I connect AI spend to the work an agent delivered?](/agents/attestations) | Check which changes the session covers before attributing cost to an outcome. | [`atomic agent attest`](/commands/agent) |
| [Are coding agents reducing rework or adding to it?](/scenarios/measure-rework) | Compare repeat fixes per accepted task across similar work and equal observation periods. | [`atomic intent graph`](/commands/intent) |

## Worked example

| Question | First step | CLI reference |
| --- | --- | --- |
| [How do I trace an agent-built feature end to end?](/guides/train-tracks-demo) | Follow the Train Tracks demo from a local repository through an agent session and review. | [`atomic query graph`](/commands/query) |
