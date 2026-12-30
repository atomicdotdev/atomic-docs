---
description: Walk through code intelligence, agent development, and change provenance in Atomic using the Tokio repository imported from Git.
---

# Atomic Demo Walkthrough

> **Repo:** tokio — imported from Git  
> **Theme:** Code intelligence → Agent-powered development → Provenance & attribution

---

## Part 1: Code Intelligence from the CLI

### Build the knowledge graph

After importing a project from Git, project the knowledge graph. This classifies
changes, views, files, and identities using the Atomic workflow ontology:

```
$ atomic query reindex --full

Projecting workflow graph... ✓
Views: 2
Changes: 4511
Identities: 1

KG generation: 2
```

One command. The entire project is now queryable.

---

### Search the knowledge graph

Search returns a diverse mix of files, modules, entities, and changes.
Use `-p` (pool) for broader diversity, `-k` for more results.

```
$ atomic query search "sync" -p 5000

  [file] file:tokio/src/sync/broadcast.rs
  [file] file:tokio/src/sync/mpsc/bounded.rs
  [file] file:tokio/src/io/async_fd.rs
  [file] file:tokio/src/fs/file.rs
  [module] module:tokio/src/sync/tests  tokio/src/sync/tests
  [module] module:tokio-util/src/sync/cancellation_token  tokio-util/src/sync/cancellation_token
  [entity] entity:tokio-util/src/sync/cancellation_token/tree_node.rs:is_cancelled:82  ...
  [entity] entity:tokio/src/sync/broadcast.rs:Receiver<T>:1695  impl fmt::Debug for Receiver<T>
  [change] change:4U2YL4HU3EY3  sync: notify receivers in mpsc `OwnedPermit::release()` m...
  [change] change:2SCURCPZQW5B  sync: fix typos in `OnceCell` docs (#7047)

10 result(s).
```

Files, modules, entities, **and changes** — all from one query. Filter by kind:

```
$ atomic query search "sync" -t Change -k 5

  [change] change:2OJECPXPLQHL  doc: sync interval.rs and time/mod.rs docs (#3533)
  [change] change:44XWBJBZRONM  sync: fix warnings in benches and tests (#912)
  [change] change:54OZTYACCEP4  sync: add `spin_loop_hint` to atomic waker (#1608)
  [change] change:GGJPZ2MX5IM6  sync: add same_channel method to mpsc Senders (#3532)
  [change] change:6C7MCMDCC62Q  sync: add back RwLockWriteGuard::map and RwLockWriteGuard...

5 result(s).
```

---

### Search source code

`code` is the grep replacement — it searches the recorded source in your current
view, rendered straight from the graph. Supports regex, path filtering (`-g`),
and file type filtering (`-t`).

```
$ atomic query code "Semaphore" -t rs -n 10

tokio/src/sync/semaphore.rs:398: pub struct Semaphore {
tokio/src/sync/semaphore.rs:456: pub fn new(permits: usize) -> Self {
tokio/src/sync/semaphore.rs:504: pub fn const_new(permits: usize) -> Self {
tokio/src/sync/batch_semaphore.rs:35: pub(crate) struct Semaphore {
tokio/src/sync/batch_semaphore.rs:79: impl Semaphore {
tokio/src/sync/mod.rs:488: pub use semaphore::Semaphore;
benches/sync_semaphore.rs:3: use tokio::{sync::Semaphore, task};
benches/sync_semaphore.rs:24: let s = Arc::new(Semaphore::new(10));
benches/sync_semaphore.rs:38: async fn task(s: Arc<Semaphore>) {
benches/sync_semaphore.rs:46: let s = Arc::new(Semaphore::new(10));

10 match(es) in 4 file(s).
  (50 total matches — showing top 10. Narrow with -g or -t.)

  Top directories:
    -g "tokio/src"                           43 matches
    -g "benches/sync_semaphore.rs"           7 matches
```

Faceted results tell you exactly how to narrow down.

---

### Explore relationships

Pick a node from the search results and follow its edges. This shows every
entity defined in a file AND every change that touched it:

```
$ atomic query neighbors "file:tokio/src/sync/semaphore.rs"

Nodes (6):
  [change] change:6VJNKUDTWHYX  sync: add Semaphore (#1973)
  [change] change:G4SXCOK523DV  sync: add `Semaphore::close` (#3065)
  [change] change:XOSH4M7UXO2W  sync: add `merge()` to semaphore permits (#4948)
  [change] change:KCJ3DZW7VLGR  sync: add `Semaphore::MAX_PERMITS` (#5144)
  [view] view:main  Shared view
  [file] file:tokio/src/sync/semaphore.rs

Edges (5):
  change:6VJNKUDTWHYX →[https://atomic.dev/ns/workflow#modifiesFile]→ file:tokio/src/sync/semaphore.rs
  change:G4SXCOK523DV →[https://atomic.dev/ns/workflow#modifiesFile]→ file:tokio/src/sync/semaphore.rs
  change:XOSH4M7UXO2W →[https://atomic.dev/ns/workflow#modifiesFile]→ file:tokio/src/sync/semaphore.rs
  change:KCJ3DZW7VLGR →[https://atomic.dev/ns/workflow#modifiesFile]→ file:tokio/src/sync/semaphore.rs
  change:6VJNKUDTWHYX →[https://atomic.dev/ns/workflow#directlyOnView]→ view:main
```

98 edges — the full provenance of this file: who created it, what was added,
which module it belongs to, every function it defines.

---

### Get a file outline

`entities` parses a file with tree-sitter and shows every function, struct,
trait, and constant with line ranges and signatures:

```
$ atomic query entities tokio/src/sync/semaphore.rs

  class        Semaphore                      L398-403  [exported]  pub struct Semaphore
  class        SemaphorePermit                L413-416  [exported]  pub struct SemaphorePermit<'a>
  class        OwnedSemaphorePermit           L426-429  [exported]  pub struct OwnedSemaphorePermit
  const        MAX_PERMITS                    L450-450  [exported]  pub const MAX_PERMITS: usize = ...
  function     new                            L456-484  [exported]  pub fn new(permits: usize) -> Self
  function     const_new                      L504-510  [exported]  pub fn const_new(permits: usize) -> Self
  method       acquire                        L585-602  [exported]  pub fn acquire(&self) -> Result<...>
  method       acquire_many                   L632-650  [exported]  pub fn acquire_many(&self, n: u32) -> ...
  method       try_acquire                    L680-688  [exported]  pub fn try_acquire(&self) -> Result<...>
  method       close                          L963-965  [exported]  pub fn close(&self)
  method       is_closed                      L968-970  [exported]  pub fn is_closed(&self) -> bool
  ...

45 entity(ies) in tokio/src/sync/semaphore.rs
```

This is how agents understand a file without reading all 1,200 lines.

---

### Ask a question (RAG)

Natural language over the knowledge graph. The LLM queries the KG, reads
source, and synthesizes an answer:

```
$ atomic query ask "how does the Semaphore handle permit acquisition?"

The Semaphore uses a two-layer implementation:

1. The public `Semaphore` in `tokio/src/sync/semaphore.rs` (L398) wraps a
   low-level `batch_semaphore::Semaphore` in `tokio/src/sync/batch_semaphore.rs`.

2. `acquire()` (L585) calls `ll::Semaphore::acquire(1)` which uses an
   intrusive linked list of waiters. When permits are available, it returns
   immediately. Otherwise, the current task is added to the wait queue.

3. `add_permits()` (L539) wakes waiters in FIFO order, maintaining fairness.

4. The `SemaphorePermit` destructor (L1197) returns permits on drop via
   `ll.release()`, which then wakes the next waiter.

  — claude-sonnet-4-5 (3 turns, 6.1s, 2140 in + 489 out tokens)
```

---

### Visualize the graph

Generate an interactive HTML graph from any search query:

```
$ atomic query graph "sync" -o sync-graph.html

Opening graph (156 nodes, 243 edges) in browser...
```

Or produce Graphviz DOT for static renders:

```
$ atomic query graph "Semaphore" --dot -k 5 | dot -Tsvg -o semaphore.svg
```

---

## Part 2: Agent-Powered Development

### Open Claude Code with the Atomic integration

The `atomic-claude` package installs:
- **Hooks** — fire on session start, tool calls, turn end
- **Skills** — `/atomic-vault` and `/code-intelligence`
- **CLAUDE.md** — project instructions for the intent workflow

```
$ cd ~/Runnables/tokio
$ claude
```

### The agent creates an intent

> **User prompt:** "The Semaphore should support a try_acquire_many_owned
> that returns an error instead of panicking when requesting more than
> MAX_PERMITS"

The intent agent:

1. Creates an intent: `atomic intent new "Semaphore: non-panicking try_acquire_many_owned"`
2. **Uses code intelligence to search** — not grep, not find:

```
atomic query search "Semaphore" -t Change
atomic query entities tokio/src/sync/semaphore.rs
atomic query code "try_acquire_many_owned" -t rs
atomic query neighbors "file:tokio/src/sync/semaphore.rs"
```

3. Asks clarifying questions based on what it found
4. Writes the intent file with problem statement, acceptance criteria, and TODOs
5. Each TODO names **specific files and line ranges** found via the KG

The agent never uses `Grep` or `Glob` — those tools are not in its tool list.
It has `Bash` (for `atomic query` commands) and `Read` (for intent files).
The `code-intelligence` skill teaches it the query patterns.

### The build agent executes

A build agent picks up the TODOs, makes edits, runs tests. Each turn is
automatically recorded as an Atomic change with full provenance:

- Session ID and turn number
- Model name and token usage
- Causal decision graph (goal → exploration → commitment → verification)

---

## Part 3: Provenance & Attribution

### View the project state

```
$ atomic view list -a

  dev     [shared]    (0 changes)  state: AAAAAAAAAAAA
* master  [shared]    (4511 changes)  state: KJRM7HJVZNX2
```

When an agent session runs, it creates a draft view:

```
$ atomic view list -a

  dev                            [shared]  (0 changes)  state: AAAAAAAAAAAA
  agent-ses_a7f3bc12...          [draft]   (3 changes)  parent: master
* master                         [shared]  (4511 changes)  state: KJRM7HJVZNX2
```

### Inspect a change with AI attestation

For agent-recorded changes, the default output renders the AI provenance
baked into the change:

```
$ atomic change <hash>

change XMJZ3IPF (#4512)
Author: claude+60f5 <lee@atomic.dev>
Date:   2026-06-14 15:23:41

    feat: add non-panicking try_acquire_many_owned to Semaphore

Dependencies: 1
  JET66XFVS5TR...

Graph: +3 vertices, ~5 edges, 2,341 bytes
Files changed: 2
  ± tokio/src/sync/semaphore.rs (+1 span, ~2 edges: insert, replace)
  ± tokio/src/sync/batch_semaphore.rs (+1 span, ~1 edge: insert)

AI Provenance:
  Vendor:  Anthropic
  Model:   claude-sonnet-4-5
  Tool:    ClaudeCode
  Type:    Completion
  Tokens:
    Input:  3,412
    Output: 891
    Total:  4,303
  Cost:    $0.018 USD
  Session: ses_a7f3bc12...
```

This is in the **hashed section** — it's part of the change's cryptographic
identity. Tamper with the attribution, and the hash changes.

### Inspect the provenance decision graph

The provenance graph renders in the same default output — not just what changed, but **why**:

```
$ atomic change <hash>

change XMJZ3IPF (#4512)
Author: claude+60f5 <lee@atomic.dev>
Date:   2026-06-14 15:23:41

    feat: add non-panicking try_acquire_many_owned to Semaphore

Provenance Graph:
  Session: ses_a7f3bc12...
  Agent:   Claude Code (anthropic)
  Nodes:   7  Edges: 6  Changes: 1

  Goal         » Fix Semaphore try_acquire_many_owned to return error instead of panicking
  Exploration  » atomic query entities tokio/src/sync/semaphore.rs  [Bash] (120ms)
  Exploration  » atomic query code "try_acquire_many_owned" -t rs  [Bash] (85ms)
  Exploration  » Read tokio/src/sync/batch_semaphore.rs L79-120  [Read] (12ms)
  Commitment   » Edit tokio/src/sync/semaphore.rs L921-932  [Edit] (45ms)
  Commitment   » Edit tokio/src/sync/batch_semaphore.rs L95-98  [Edit] (32ms)
  Verification » cargo test --lib sync::semaphore  [Bash] (3,200ms)
```

Every tool call classified: exploration (read-only), commitment (file edit),
verification (test run). Causal edges connect them — the exploration informed
the commitment, the commitment was verified by the test.

This graph is content-addressed and pushes to remotes alongside the change.
Your team reviews not just the code, but the agent's reasoning.

---

## The Full Loop

```
atomic query reindex --full  # Build the knowledge graph
atomic query search "X"      # Find structure
atomic query code "X"        # Find source text
atomic query neighbors N     # Follow relationships
atomic query entities F      # Get file outline
atomic query ask "Q"         # Ask a question (RAG + LLM)
atomic query graph "X"       # Visualize

claude                             # Agent uses code-intelligence skill
                                   # → queries the KG instead of grep/find
                                   # → creates intents with real file paths
                                   # → changes recorded with full provenance

atomic view list -a                # See agent views
atomic change <hash>               # AI attestation (model, tokens, cost)
atomic provenance trace <hash>     # Provenance graph (why it changed)
```

One system. From code intelligence to agent development to cryptographic
attribution. No wrappers, no plugins, no separate tools.
