---
sidebar_position: 24
title: query
description: Search the knowledge graph and follow links between files, changes, intents, and agent sessions.
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# atomic query

Query the knowledge graph.

<CommandReference name="query" />

## Synopsis

```bash
atomic query <SUBCOMMAND>
atomic query validate [--profile <PROFILE>] [--format text|json]
atomic query search <QUERY> [-k <LIMIT>] [-t <KIND>] [--json]
atomic query neighbors <NODE_ID> [-d <DEPTH>] [--json]
atomic query callers <ENTITY_ID> [--json]
atomic query entities <PATH> [--json]
atomic query code <PATTERN> [-g <PATH_FILTER>] [-t <FILE_TYPE>] [-n <MAX>] [-i] [--json]
atomic query graph <QUERY> [--depth <DEPTH>] [-o <FILE>] [--json | --dot]
atomic query index [--rebuild] [--stats]
atomic query embed [-p <PATH>]
atomic query enrich [--change <FULL_HASH>] [--rebuild]
atomic query reindex [--full]
atomic query plan [--json]
atomic query ask <QUESTION> [-t <MAX_TURNS>] [--json]
```

## Description

`atomic query` is the read surface of Atomic's **knowledge graph (KG)**, a graph that connects code entities, files, changes, views, and vault content (memories, intents, goals) into one searchable structure. The graph is fed from three directions:

- **VCS data** — recorded changes, files, and views (via [`enrich`](#query-enrich--enrich-the-graph-from-vcs-data))
- **Code structure** — tree-sitter entities (functions, classes, types), parsed on demand
- **Vault content** — memories, intents, and goals ([`atomic vault`](vault.md))

### Identifier Requirements

Choose the identifier for the command you want to run.

| Input | Format | Where to find it |
| --- | --- | --- |
| Graph node for `neighbors` | Full resource IRI, such as `urn:atomic:project:…:file:README.md` | Copy the entire `id` from `atomic query search README.md --json`. The ellipsis here abbreviates the project ID. |
| Symbol for `callers` | `shipping.js#shipsFree` or a bare symbol name | Use the path and function name from `atomic query entities shipping.js`. |
| Change hash | full hash only for `enrich --change` | `atomic log --full-hash` |

## Subcommands

### Validate a workflow snapshot

Evaluate built-in and local SHACL shapes. Use `--profile` to select `projection`, `publication`, `review`, or `kind`. The default is `projection`.

```bash
atomic query validate --profile projection --format json
```

Use [atomic intent validate](intent.md) to check an individual intent.

### Search & Exploration

### `query search` — Search the Graph

Keyword search over node IDs, labels, and summaries.

#### Synopsis

```bash
atomic query search <QUERY> [OPTIONS]
```

#### Arguments

**`<QUERY>`** — Search query text.

#### Options

| Option | Description |
|--------|-------------|
| `-k, --limit <LIMIT>` | Maximum results (default: 10) |
| `-t, --kind <KIND>` | Filter by full class IRI, such as `https://atomic.dev/ns/workflow#File` |
| `-p, --pool <POOL>` | Candidate pool size |
| `--json` | Output as JSON |

#### Examples

```bash
# Find nodes related to authentication
atomic query search "authentication tokens"

# Find file nodes only, as JSON
atomic query search README.md --kind 'https://atomic.dev/ns/workflow#File' --json
```

### `query neighbors` — Get a Node's Neighborhood

#### Synopsis

```bash
atomic query neighbors <NODE_ID> [OPTIONS]
```

#### Arguments

**`<NODE_ID>`** is the full resource IRI from [query search](#query-search--search-the-graph) or graph JSON.

#### Options

| Option | Description |
|--------|-------------|
| `-d, --depth <DEPTH>` | Traversal depth (1 or 2) (default: 1) |
| `--json` | Output as JSON |

#### Examples

Copy the full resource ID from the search results. Run `read`, paste the ID, and press Enter.

```bash
read -r NODE_ID
```

```bash
atomic query neighbors "$NODE_ID"
atomic query neighbors "$NODE_ID" --depth 2 --json
```

### `query callers` — Find Callers of an Entity

#### Synopsis

```bash
atomic query callers <ENTITY_ID> [OPTIONS]
```

#### Arguments

**`<ENTITY_ID>`** — Use `<path>#<name>` or a bare symbol name. Include the path when multiple files define the same name.

#### Options

| Option | Description |
|--------|-------------|
| `--json` | Output as JSON |

#### Examples

```bash
atomic query entities shipping.js
atomic query callers 'shipping.js#shipsFree'
```

### `query entities` — List Entities in a File

List tree-sitter entities (functions, classes, types) in a source file.

#### Synopsis

```bash
atomic query entities <PATH> [OPTIONS]
```

#### Arguments

**`<PATH>`** — File path, relative to the repository root.

#### Options

| Option | Description |
|--------|-------------|
| `--json` | Output as JSON |

`--json` is strict about the path: a file Atomic cannot parse (anything that is
not a supported source file) exits non-zero with `Unsupported file type: <path>`
on stderr and prints nothing on stdout, so a caller never mistakes a bad path for
an empty result. Without `--json` the same message is printed and the command
exits 0.

#### Examples

```bash
atomic query entities src/auth.rs
```

### `query code` — Search Source Code Content

Search the recorded source in your current view (regex supported). Atomic renders file bytes straight from the graph, so no index build or checkout is required.

Only files the current view contains are searched. **Ignored files and folders are intentionally excluded** — anything matching `.gitignore`, `.ignore`, `.atomicignore`, the global ignore file, or an Atomic-internal path (`.atomic/`, `.git/`, `.vault/`, `.atomic-sandbox*`), plus files over 10 MiB and binary files, produces no results here. See [Which files source search skips](/getting-started/querying-the-graph#whats-indexed--and-whats-intentionally-excluded) for the full policy.

#### Synopsis

```bash
atomic query code <PATTERN> [OPTIONS]
```

#### Arguments

**`<PATTERN>`** — Search pattern (regex supported).

#### Options

| Option | Description |
|--------|-------------|
| `-g, --path-filter <PATH_FILTER>` | Restrict to files matching this path pattern |
| `-t, --file-type <FILE_TYPE>` | Restrict to a file type (e.g. `rs`, `cpp`, `py`) |
| `-n, --max-results <MAX_RESULTS>` | Maximum results (default: 30) |
| `-i, --case-insensitive` | Case-insensitive search |
| `--json` | Output as JSON |

#### Examples

```bash
# Find token-issuing code in Rust files
atomic query code "issue_token" -t rs -g "src/"

# Case-insensitive, first 5 hits
atomic query code "BearerAuth" -i -n 5
```

### `query graph` — Visualize a Query

Build a visual graph seeded by a search query.

#### Synopsis

```bash
atomic query graph <QUERY> [OPTIONS]
```

#### Arguments

**`<QUERY>`** — Search query to seed the graph.

#### Options

| Option | Description |
|--------|-------------|
| `-k, --limit <LIMIT>` | Maximum seed nodes from search (default: 10) |
| `--depth <DEPTH>` | Neighbor expansion depth (1 or 2) (default: 1) |
| `-o, --output <FILE>` | Write output to a file. For HTML output (default), use an `.html` extension. If omitted, writes to stdout (DOT or JSON) or a temp file (HTML) and opens it |
| `--json` | Output as JSON (`nodes` + `edges` arrays). Always exactly one document: a query that matches nothing still emits `{"nodes":[],"edges":[]}` — to stdout, or to `--output` when given — with no diagnostic on stderr |
| `--dot` | Output as DOT (Graphviz) format instead of HTML |
| `--max-nodes <MAX_NODES>` | Maximum nodes in the graph (default: 5000 for HTML, 200 for DOT) |
| `--kinds <KINDS>` | Node kinds to include, comma-separated (default: all). e.g. `module,file,entity` for structure only, `change,file` for history |
| `--changes-per-seed <N>` | Maximum change nodes per seed during expansion (default: 5; `0` for unlimited). Prevents change history from flooding the graph |

#### Examples

```bash
# Interactive HTML graph of everything around "auth"
atomic query graph "authentication"

# Structure-only DOT graph for Graphviz
atomic query graph "auth" --kinds module,file,entity --dot > auth.dot
```

### `query ask` — Ask the Knowledge Graph (RAG)

Ask a natural-language question. The command runs a small agentic loop over KG tools (default 5 turns) and answers using graph content.

#### Synopsis

```bash
atomic query ask <QUESTION> [OPTIONS]
```

#### Arguments

**`<QUESTION>`** — Natural language question.

#### Options

| Option | Description |
|--------|-------------|
| `-t, --max-turns <MAX_TURNS>` | Maximum agentic tool-use turns (default: 5) |
| `--json` | Output as JSON (includes tool trace) |
| `-v, --verbose` | Show live tool calls as they execute |

#### Examples

```bash
atomic query ask "which changes touched the token refresh flow?"
atomic query ask "what does intent SHOP::alice::1 cover?" --json
```

## Index Maintenance

### `query index` — Build the Content Search Index

Build or update the content search index used by [`query code`](#query-code--search-source-code-content).

Ignored files and folders are intentionally excluded from the index: anything matching `.gitignore`, `.ignore`, `.atomicignore`, or the global ignore file, plus Atomic-internal paths (`.atomic/`, `.git/`, `.vault/`, `.atomic-sandbox*`), plus files over 10 MiB and binary files. Use `--rebuild` after changing ignore patterns so the index re-applies them.

#### Synopsis

```bash
atomic query index [OPTIONS]
```

#### Options

| Option | Description |
|--------|-------------|
| `--rebuild` | Full rebuild instead of incremental update |
| `--stats` | Show index statistics after building |

### `query embed` — Rebuild Embeddings

Rebuild embeddings for vault content (used by semantic queries).

#### Synopsis

```bash
atomic query embed [OPTIONS]
```

#### Options

| Option | Description |
|--------|-------------|
| `-p, --path <PATH>` | Embed only this specific path |

### `query enrich` — Enrich the Graph from VCS Data

Derive KG nodes and edges from VCS data: changes, files, views. Run after recording work to make new changes searchable.

The graph is built from **recorded changes**, so ignored files and folders are not included: they are never tracked, so they are never recorded. Ignore rules (`.gitignore`, `.ignore`, `.atomicignore`, the global ignore file) plus Atomic-internal paths (`.atomic/`, `.git/`, `.vault/`, `.atomic-sandbox*`) also filter the file nodes this command derives. A file that was recorded before a pattern started matching it keeps its nodes — pass `--rebuild` to reconcile them.

#### Synopsis

```bash
atomic query enrich [OPTIONS]
```

#### Options

| Option | Description |
|--------|-------------|
| `--change <FULL_HASH>` | Enrich only this exact recorded change (repeat for multiple). Requires the **full hash** — no prefixes. Get it with `atomic log --full-hash`. Without this option, all VCS-derived KG data is rebuilt |
| `--rebuild` | Force a clean rebuild: drop all previously enriched VCS/AST-derived KG nodes (files, modules, views, changes, entities) before re-deriving them |

#### Examples

```bash
# Enrich everything new
atomic query enrich

# Enrich one change (full hash required — no prefixes)
atomic query enrich --change 3f9c2ab1d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1
```

### `query reindex` — Rebuild the KG Index

Rebuild the graph index from Vault entries. Add `--full` to rebuild the complete workflow graph from canonical objects.

#### Synopsis

```bash
atomic query reindex [--full]
```

## Advanced

### `query plan` — Execute a Query Plan

Execute a structured query plan as JSON on stdin. Intended for programmatic use — compose one from `query search --json` output or write by hand.

#### Synopsis

```bash
atomic query plan [--json]
```

#### Options

| Option | Description |
|--------|-------------|
| `--json` | Output as JSON |

#### Examples

```bash
echo '{"query": "..."}' | atomic query plan
```

## See Also

- [vault](vault.md) — The shared knowledge store feeding the graph
- [log](log.md) — Change history (source of change hashes)
- [querying-the-graph guide](/getting-started/querying-the-graph) — Getting-started walkthrough
