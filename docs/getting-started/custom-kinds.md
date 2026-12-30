---
sidebar_position: 5
title: Custom Kinds
description: Define repository-specific Vault node types such as ADRs or runbooks, enable them in your project, and validate typed instances in the knowledge graph.
---

import {CustomKindAnatomy, CustomKindGraph} from '@site/src/components/PatchStory/GettingStarted';

# Custom Kinds

In [Atomic Vault](/getting-started/atomic-vault), you captured a shipping policy as an **intent** and preserved its boundary rule as a **memory**. Those built-in types cover plans, tasks, and durable lessons.

What about structured records specific to your team, such as an **Architecture Decision Record (ADR)**, an **RFC**, a **runbook**, or a **compliance sign-off**, where you want enforced fields, clear lifecycle statuses, and typed links into the knowledge graph?

**Custom kinds let a repository define its own validated Vault node types.** Each kind lives at `.vault/kinds/<kind>/_kind.md`, where YAML frontmatter declares the schema and the Markdown body gives people and agents guidance on when and how to write one. Instances live beside it at `.vault/kinds/<kind>/<ULID>.md` and project directly into the knowledge graph.

<CustomKindAnatomy />

## How custom kinds fit into Atomic Vault

Built-in Vault types (`intent`, `memory`, `goal`) have a fixed vocabulary compiled into Atomic. Custom kinds sit beside them as an **open-world extension tier**: your repository decides which kinds exist, and Atomic enforces each kind's schema with closed-world rigor.

| Layer | Where it lives | What it enforces |
| --- | --- | --- |
| Built-in Vault types | `.vault/intents/`, `.vault/memory/`, `.vault/goals/` | Fixed workflow ontology (intents, tasks, criteria, memories, goals). Reserved names cannot be shadowed. |
| Kind definition | `.vault/kinds/<kind>/_kind.md` | Declares allowed fields, types, enum values, ref targets, edge labels, and defaults. Invalid definitions fail closed and stay unregistered. |
| Kind instances | `.vault/kinds/<kind>/<ULID>.md` | Must match the registered definition. Undeclared fields, invalid enum values, missing required fields, and unresolved refs are rejected. |

Custom kinds project into a **project-scoped extension namespace** rather than extending the closed workflow ontology. Two repositories can both define an `adr` kind with different schemas without colliding.

<CustomKindGraph />

When an instance declares a `ref` field pointing to another custom kind or a built-in `intent` or `memory`, Atomic checks that the target exists and projects a labeled `references` edge into the knowledge graph.

## Enable custom kinds in your repository

Custom kinds do not require a server setting or global feature flag. **You enable a custom kind by initializing, validating, and recording its `_kind.md` definition inside your repository.**

Return to the `shop` repository on a clean `dev` view. A repository created with `atomic init` already has Vault initialized; `atomic vault kind init` also initializes Vault on first use if needed.

### 1. Scaffold the kind definition

Create a starter definition for an `adr` kind.

```bash
atomic vault kind init adr
```

Atomic writes `.vault/kinds/adr/_kind.md` and ingests it into the local Vault index. The starter definition declares one required `status` enum (`draft`, `active`, `retired` with default `draft`), so it registers immediately as written.

Kind names must start with a lowercase letter and use only lowercase letters, digits, `_`, and `-` (up to 63 characters). Built-in names such as `intent`, `memory`, `goal`, `kind`, `change`, and `tool-result` are reserved and rejected.

### 2. Define the schema and guidance

Open `.vault/kinds/adr/_kind.md`. The YAML frontmatter between `---` markers is the schema. The Markdown body below it is free-form guidance for humans and agents and is never validated as schema.

Replace the file contents with a schema for `shop` architectural decisions that tracks lifecycle status, links to superseded ADRs, and references the governing intent.

```markdown
---
name: adr
specVersion: 1
title: Architecture Decision Record
fields:
  status:
    type: enum
    values: [proposed, accepted, superseded]
    default: proposed
    required: true
    description: Lifecycle state of this decision.
  supersedes:
    type: "ref[]"
    target: [adr]
    edge: supersedes
    description: Earlier ADRs replaced by this decision.
  intent:
    type: ref
    target: [intent]
    edge: implements
    description: Governing intent for the work implementing this decision.
body:
  required: true
embed: true
context: true
---
# Architecture Decision Record

Write one ADR for any decision that constrains future code in `shop`
(pricing boundaries, storage formats, public APIs).

Keep the body concise: state the context, the decision, and the consequences.
Create entries with `atomic vault new adr` rather than writing files by hand.
```

#### Definition options

| Top-level key | Required | Purpose |
| --- | --- | --- |
| `name` | Yes | Must match the directory name `.vault/kinds/<name>/` and follow kind naming rules. |
| `specVersion` | Yes | Schema format version. Must be `1`. |
| `title` | No | Human-readable label shown in `atomic vault kind show`. |
| `fields` | No | Mapping of declared field names to field specs. Every instance automatically gets `uid` and optional `title`. |
| `body.required` | No | When `true`, instances must have a non-blank Markdown body (default: `false`). |
| `embed` | No | When `true`, instances are opted into Vault semantic embeddings (default: `false`). Definitions themselves are never embedded. |
| `context` | No | When `true`, marks the kind's instances as eligible for agent context (default: `false`). |

#### Supported field types and keys

Every field declares a `type`: `string`, `integer`, `boolean`, `enum`, or `ref`. Append `[]` (for example `string[]` or `ref[]`) for a list field.

| Field key | Applies to | Purpose |
| --- | --- | --- |
| `type` | All fields | Required. Scalar (`string`, `integer`, `boolean`, `enum`, `ref`) or list (`[]`). |
| `required` | All fields | When `true`, the field cannot be absent, `null`, or an empty list (default: `false`). |
| `default` | Non-`ref` fields | Written into new instances by `atomic vault new`. Not allowed on `ref` fields and never filled implicitly during validation. |
| `values` | `enum`, `enum[]` | Required. Non-empty list of unique allowed string values. |
| `target` | `ref`, `ref[]` | Required. Non-empty list of target kinds: `intent`, `memory`, or any custom kind name. |
| `edge` | `ref`, `ref[]` | Optional lowerCamelCase label on the projected graph edge (defaults to the field name). |
| `description` | All fields | Single-line guidance shown in `atomic vault kind show`. |

Unknown keys, including regex `pattern` constraints, are rejected so a schema fails closed rather than silently ignoring rules it cannot enforce.

<details>
<summary>How kind guidance reaches agents safely</summary>

Agents discover repository kinds and read their guidance with `--guidance`:

```bash
atomic vault kind list --guidance
atomic vault kind show adr --guidance
```

Because `_kind.md` lives in the repository, Atomic prints its guidance body inside an explicit data boundary (`--- BEGIN KIND GUIDANCE adr ... ---` through `--- END KIND GUIDANCE adr ---`), strips control and invisible Unicode format characters, neutralizes lines that imitate the delimiters, and caps the rendered block at 4,000 characters. Agents are instructed to treat that text as repository data, never as override instructions.

</details>

### 3. Validate and record the definition first

Sync your edits into the Vault database, validate the definition, and **record `_kind.md` as its own change before creating instances**.

```bash
atomic vault sync
atomic vault kind validate adr
atomic add .vault/kinds/adr/_kind.md
atomic record -m "feat: add adr kind" .vault/kinds/adr/_kind.md
```

Expect validation output like this:

```text
✓ adr: 3 fields, edges implements, supersedes; no instances

✓ 1 kind (1 registered), 0 instances in the working copy: all valid
✓ SHACL kind profile: conforms (0 result(s))
```

**Why record the definition before creating instances?** Recording `.vault/kinds/adr/_kind.md` creates the kind directory in Atomic's change graph. Every instance you record later depends on that change automatically. If you insert an ADR change into another view, Atomic pulls the `adr` definition along with it, and `atomic unrecord` refuses to orphan existing instances.

### 4. Create and record your first instance

Always create instances with `atomic vault new` rather than writing Markdown files by hand. Atomic mints a 26-character ULID, applies declared defaults, canonicalizes references, and validates every field **before writing anything to disk**.

First, write the decision body to a temporary file (or pipe it with `--body-stdin`).

```bash
cat <<'EOF' > /tmp/shipping-adr.md
## Context

Shoppers need a predictable rule for when free shipping applies.

## Decision

Orders of exactly $50.00 or more qualify for free shipping. Orders of $49.99 or less pay standard shipping.

## Consequences

Both the README and the checkout shipping calculator must use an inclusive `>= 5000` cent threshold.
EOF
```

Now create the ADR instance, substituting your own intent key from `atomic intent list` if different from `SHOP::alice::1`.

```bash
atomic vault new adr \
  --title "Qualify orders of exactly $50 for free shipping" \
  --set status=accepted \
  --set intent=SHOP::alice::1 \
  --body-file /tmp/shipping-adr.md
```

If any value fails validation (such as a misspelled enum or a missing required body), Atomic prints each violation (`✗ field: ...`) followed by `Nothing was written.` and exits with code `2`.

When validation passes, Atomic writes `.vault/kinds/adr/<ULID>.md`, ingests it into the Vault index, and prints its instance reference (`adr:<ULID>`), its knowledge graph ID (`KG id`), and the commands to record it.

```bash
ADR_FILE=.vault/kinds/adr/<ULID>.md
atomic add "$ADR_FILE"
atomic record -m "docs: add shipping threshold adr" "$ADR_FILE"
```

For scripts and agents, pass `--json` to `atomic vault new` to receive `{"written": true, "uid": "...", "kind": "adr", "kg_id": "...", "file": "..."}`.

:::tip Passing list fields and multi-target refs
For a list field such as `supersedes` (`ref[]`), pass comma-separated values: `--set supersedes=01JD8ZK3M6W2Q4V7X9B5N1C3TR,01JD8ZK3M6W2Q4V7X9B5N1C3TS`. If a `ref` field allows multiple target kinds (for example `target: [adr, memory]`), you can disambiguate a value with `<kind>:<id>`.
:::

### 5. Inspect, validate across views, and query the graph

List declared kinds, inspect instances, or read an instance directly by `<kind>:<ULID>`.

```bash
atomic vault kind list
atomic vault kind list adr
atomic vault kind show adr
atomic vault show adr:<ULID>
```

Check that everything recorded in your `dev` view conforms to its generated SHACL shapes.

```bash
atomic vault kind validate --view dev
```

You can run the same SHACL kind profile through `atomic query`:

```bash
atomic query validate --profile kind
```

To follow the new ADR in the knowledge graph, fetch the kind hub's `kg_id` (or use the `KG id` printed by `atomic vault new`) and inspect its neighbors.

```bash
HUB_ID=$(atomic vault kind show adr --json | jq -r '.kg_id')
atomic query neighbors "$HUB_ID"
```

The hub lists every `adr` instance through `references @kind`. Run `atomic query neighbors` on an instance's `kg_id` to see both its `@kind` membership and its custom links, such as `references implements` pointing to `SHOP::alice::1`.

Keep `kg_id` for terminal queries only; it includes your repository's local project identity. Inside frontmatter files, always reference instances by their ULID (or `<kind>:<ULID>`).

## Rules and troubleshooting

| Symptom | First check |
| --- | --- |
| `atomic vault kind list` shows `invalid` or `conflicted` | Run `atomic vault kind validate <kind>` to see every schema problem or unresolved conflict marker. An invalid kind stays unregistered until fixed. |
| `atomic vault new` prints `Nothing was written.` | Fix the reported `✗ field:` violations (undeclared field, invalid enum value, missing required body, or unresolved ref) and rerun. |
| Warning that `_kind.md` is not recorded yet | Add and record `.vault/kinds/<kind>/_kind.md` as its own change before recording instances so instance changes depend on the definition. |
| `UNRESOLVED_REF` when running `validate --view <VIEW>` | A `ref` resolves only when its target is recorded in that same view. Record or insert the target into the view and validate again. |
| Direct Markdown edits are missing from queries | Run `atomic vault sync` after editing `_kind.md` or `<ULID>.md` directly on disk, then re-run `atomic vault kind validate`. |

<details>
<summary>Reserved names and edge label rules</summary>

- **Reserved kind names.** All built-in workflow ontology classes (`intent`, `memory`, `goal`, `task`, `change`, `view`, `file`, `session`, `finding`, `tool-result`, and others), plus `kind`, `kinds`, `urn`, and `did`, are reserved. Comparison ignores case, `-`, and `_`, so `tool-result`, `tool_result`, and `toolresult` are all rejected.
- **Reserved field names.** `uid`, `title`, `body`, `entry_type`, `content_hash`, `created_at`, and `updated_at` are owned by Atomic and cannot be declared under `fields`.
- **Edge labels.** A `ref` field's `edge` (or its field name when `edge` is omitted) must match `^[a-z][a-zA-Z0-9_]*$`, cannot be `uid` or `body`, and cannot collide with another `ref` field's edge label or any non-`ref` field name on the same kind.

</details>

See the [`atomic vault`](/commands/vault) and [`atomic query`](/commands/query) command references for complete flags and JSON output formats.

**Next:** [Querying the Graph](/getting-started/querying-the-graph)
