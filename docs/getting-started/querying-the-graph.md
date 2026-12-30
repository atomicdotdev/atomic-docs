---
sidebar_position: 6
title: Querying the Graph
description: Search recorded source, trace a file to its tasks and changes, and follow the intent and evidence behind a shipping rule with atomic query.
---

import {QueryWalkthrough} from '@site/src/components/PatchStory/GettingStarted';

# Querying the Graph

You're adding a shipping calculator to `shop`. The README says orders of $50 or more ship free. **Was exactly $50 a deliberate choice?** Before you write the comparison, find the decision and see how someone checked it.

In [Atomic Vault](/getting-started/atomic-vault), you started with a prompt and followed it to a change. This time you'll work backward from the file. Explore the two paths below. The diagram shows just the relationships relevant to the shipping rule.

<QueryWalkthrough />

## 1. Find the recorded wording

Run these commands in `shop` on the view where you recorded the shipping edit. The `*` marks your current view.

```bash
atomic view list
atomic query code '50' -g README.md
```

Look for a line like this. Your line number may differ.

```text
README.md:5: Orders of $50 or more ship free.
```

`query code` searches recorded file contents in the current view. It can tell you what shoppers read. To find the work behind that sentence, search the graph by topic.

```bash
atomic query search shipping
```

`query search` matches identifiers, labels, and summaries. In our example, it finds the change **Document free shipping** and the intent **Show the free shipping threshold**. The README itself uses the words “ship free,” so a source search for “shipping” could miss the rule entirely.

## 2. Pick the right result

```bash
atomic query search README.md
```

Several results can mention the same file. Look at the type beside each result before choosing one.

| Result type | What you can learn |
| --- | --- |
| `atomic:File` | Which changes modified this path? Which tasks named it? |
| `atomic:AcceptanceCriterion` | What outcome did the author expect to see in the README? |
| `atomic:ScopeItem` | Was the README included in the planned work or excluded from it? |

Choose **File**. To narrow the search to files, pass the full class URL to `--kind`.

```bash
atomic query search README.md --kind 'https://atomic.dev/ns/workflow#File'
```

Copy the full identifier starting with `urn:atomic:project:` and ending in `:file:README.md`. This is the file's graph ID. A filename alone can match multiple resources, and the short form `file:README.md` can return no neighbors.

Run the following command in Bash or Zsh, paste your ID on the next line, and press Enter. Keep using the same terminal for the remaining steps.

```bash
read -r FILE_ID
```

<details>
<summary>Set FILE_ID automatically with jq</summary>

If you have `jq` installed, you can select the exact repository-relative path from the JSON results instead of copying the ID.

```bash
FILE_ID=$(atomic query search README.md --kind 'https://atomic.dev/ns/workflow#File' --json |
  jq -er '.[] | select(.metadata.path == "README.md") | .id')
printf '%s\n' "$FILE_ID"
```

If the ID is empty, check the path and the search limit. Use `--limit` to include more results in a project with many README files.

</details>

## 3. Follow the relationships

A **hop** follows one connection between two resources. Atomic can follow a connection in either direction. The arrow in the result tells you which resource made the assertion.

### One hop finds the work

```bash
atomic query neighbors "$FILE_ID" --depth 1
```

Look under **Edges** for two relationships pointing to the README. The command prints full names. Read the part after `#` to identify each relationship.

| From | Relationship | To | What it tells you |
| --- | --- | --- | --- |
| Task | `touches` | README.md | The plan named this file. |
| Change | `modifiesFile` | README.md | The recorded change edited this file. |

The README also has earlier edits from [Your First Repository](/getting-started/first-repository) and [AI Agent Workflows](/getting-started/ai-agent-workflows). Several changes can point to the same file. Sharing a path alone does not establish which intent a change implemented.

### Two hops find the reason

```bash
atomic query neighbors "$FILE_ID" --depth 2
```

Locate the task from the first query. Follow `hasTask` back to its intent and `satisfies` to its acceptance criterion. The change side can also reveal the author, view, and direct dependencies.

**Depth counts connections, not revisions.** A two-hop result can include an earlier change because the shipping change depends on it. That earlier change may have done nothing more than initialize Vault.

## 4. Check the decision and its evidence

Use the intent key from your project in place of `SHOP::alice::1`. Unlike `query neighbors`, these commands accept the human-readable key.

```bash
atomic intent list
atomic intent show SHOP::alice::1
atomic intent graph SHOP::alice::1 --details
```

Check three things before carrying the rule into the calculator.

1. **Requirement.** Does the criterion include an order of exactly $50?
2. **Implementation.** Does the change have an explicit `implements` link to the intent? A change can [record the plan without implementing it](/getting-started/atomic-vault#why-three-counts-describe-two-changes).
3. **Evidence.** Read the verification notes in the intent file listed under **Intent artifact**. Which totals did the agent check, and what did it actually inspect?

You can also read the evidence directly from the intent. With `jq`, select just the fields a reviewer needs.

```bash
atomic intent show SHOP::alice::1 --json |
  jq '.hasAcceptanceCriterion[] | {text, acStatus, verifiedBy, evidence}'
```

Compare the requirement in `text` with the observed result in `evidence`. A status of `met` alone leaves the boundary question unanswered. If the evidence is missing, ask for the check before relying on the claim.

In the Vault example, the agent reviewed README wording for $49.99 and $50. That gives you two test cases for the calculator. You still need to run those cases against the code.

## 5. Explore a topic across intents

If you know the topic but haven't identified the relevant intent, start with a keyword and expand from the matches.

```bash
atomic query graph shipping --depth 2 -o shipping.html
```

Open `shipping.html` in a browser. Look for a memory with a `wasDerivedFrom` link to the shipping criterion. If the agent saved the memory in the Vault exercise, you can follow it back to the decision. The HTML file is a local export. Regenerate it after recording more work.

| Starting point | Command | Result |
| --- | --- | --- |
| A phrase in a file | `atomic query code` | Matching lines and paths |
| A topic | `atomic query search` | Matching resources and their IDs |
| One resource ID | `atomic query neighbors` | Direct or two-hop relationships |
| Several matches | `atomic query graph` | A visual graph around the matches |
| One intent key | `atomic intent graph` | Its plan, recorded changes, dependencies, and evidence |

<details>
<summary>Inspect the relationship names in a script</summary>

With `jq`, you can list the distinct relationships in the two-hop result. This keeps the original graph intact and shortens the names for display.

```bash
atomic query neighbors "$FILE_ID" --depth 2 --json |
  jq -r '.edges[].kind | split("#")[-1]' | sort -u
```

For the full set of nodes and edges around a topic, use `atomic query graph shipping --depth 2 --json`. Keep the full identifiers when joining results across queries.

</details>

## Which code calls the shipping rule?

Once the project has a calculator, you can inspect the code itself. Suppose a later change records this example in `shipping.js`. You can skip this section if your project still contains only the README.

```js
export function shipsFree(totalCents) {
  return totalCents >= 5000;
}
export function shippingCost(totalCents) {
  return shipsFree(totalCents) ? 0 : 500;
}
```

```bash
atomic query entities shipping.js
atomic query callers 'shipping.js#shipsFree'
```

The first command lists both functions. The second finds `shippingCost` as a caller of `shipsFree`. Atomic parses supported source files on demand. Use a path and symbol name here, such as `shipping.js#shipsFree`, to distinguish functions with the same name.

The intent explains why the comparison includes equality. The caller tells you where a change to that comparison could affect a shopper's total.

## When a result is missing {#whats-indexed--and-whats-intentionally-excluded}

| Symptom | First check |
| --- | --- |
| An edit is visible in your editor but missing from source search | Check `atomic view list` and `atomic status --short`. The edit must be recorded in the view you search. |
| A graph search returns several README entries | Filter by the full class URL and check the path. |
| A file has no neighbors | Check that you copied the entire resource ID, including its project prefix. |
| An intent still shows an earlier edit | Run `atomic vault sync` after editing the Vault Markdown directly. |
| A known function is missing from graph search | Use `atomic query entities` on its source file and `atomic query callers` on its symbol. |

<details>
<summary>Which files does source search skip?</summary>

Recorded source search skips binary files, files over 10 MiB, and internal paths such as `.atomic/`, `.git/`, `.vault/`, and `.atomic-sandbox*`. Check root-level `.gitignore`, `.ignore`, and `.atomicignore` plus the global `~/.atomic/ignore` file. A more specific exception in `.atomicignore` can bring a path back into scope.

Vault records remain discoverable through the graph. For example, a change can have a `modifiesFile` link to an intent artifact even though source search skips the `.vault/` directory.

</details>

<details>
<summary>When should I rebuild the graph?</summary>

Try the queries first. In a newly initialized project, the recorded README and synchronized intent can already be searchable. If the graph projection is missing or stale after an import, rebuild it from the repository's canonical objects.

```bash
atomic query reindex --full
```

This rebuild can take time on a large repository. The optional content index, Vault embeddings, and workflow validation serve separate purposes. See the [query command reference](/commands/query) for maintenance and automation options.

</details>

**Next:** [Explore the graph in Atomic Sherpa](/getting-started/sherpa-quickstart)
