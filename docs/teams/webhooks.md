---
sidebar_position: 3
title: Webhooks & CI
description: Subscribe CI runners and automation endpoints to hosted views.landed events, verify HMAC-signed payloads, and fetch immutable pinned checkouts from Atomic Storage.
---

# Webhooks & CI

Atomic Storage emits a signed `views.landed` webhook whenever a push advances a hosted view. Each event carries an immutable **checkout pin** (`checkout.pin`) so your CI runner builds the exact repository state that triggered the event — including inherited parent view state — even if the view advances again before the job starts.

<SequenceDiagram
  title="Hosted push to pinned CI build"
  subtitle="Click any step or use Next to trace the event from push to pinned checkout."
  actors={[
    { id: "dev", label: "Developer / Agent", role: "CLI" },
    { id: "storage", label: "Atomic Storage", role: "Server" },
    { id: "ci", label: "CI Receiver", role: "Runner" },
  ]}
  steps={[
    {
      from: "dev",
      to: "storage",
      label: "atomic push",
      detail: "Upload missing objects and advance the hosted view ref",
      badge: "SYNC",
    },
    {
      from: "storage",
      to: "storage",
      label: "Mint immutable checkout.pin",
      detail: "Freeze view snapshot, ancestor chain, change closure, and set_id",
      kind: "verify",
      badge: "PIN",
    },
    {
      from: "storage",
      to: "dev",
      label: "Push committed",
      detail: "Returns immediately without waiting on webhook delivery",
      kind: "response",
    },
    {
      from: "storage",
      to: "ci",
      label: "POST views.landed",
      detail: "Signed with X-Atomic-Signature + X-Atomic-Event-Id + checkout.pin",
      kind: "async",
      badge: "WEBHOOK",
    },
    {
      from: "ci",
      to: "ci",
      label: "Verify HMAC & queue job",
      detail: "Constant-time signature check, dedupe by event ID, persist job",
      kind: "verify",
    },
    {
      from: "ci",
      to: "storage",
      label: "200 OK (accepted)",
      detail: "Acknowledge before building so the 5 s delivery timeout never trips",
      kind: "response",
    },
    {
      from: "ci",
      to: "storage",
      label: "GET /checkouts/{pin}/archive",
      detail: "Fetch pinned worktree with a short-lived EdDSA runner JWT",
      badge: "READ",
    },
    {
      from: "storage",
      to: "ci",
      label: "Deterministic tar archive",
      detail: "Exact file tree at event time, verified against set_id",
      kind: "response",
    },
    {
      from: "ci",
      to: "ci",
      label: "Build & test pinned tree",
      detail: "Isolated from any subsequent pushes to the view",
      kind: "verify",
    },
  ]}
/>

## 1. Create a webhook subscription

Project administrators can register per-project webhooks with [`atomic hook`](/commands/hook) (requires Atomic CLI `0.25.0+` and a registered user or service-account identity with project `admin` permission — coding-agent and delegated identities cannot manage webhook subscriptions).

From a repository bound to a hosted project, run:

```bash
atomic hook add ci \
  --url https://ci.example.com/hooks/atomic \
  --events views.landed \
  --scopes shared
```

Atomic resolves the server, workspace, and project from the repository's default remote (`origin`), or from `--remote <NAME_OR_URL>`. Passing a full project URL works even outside a local repository.

```text
✓ Created webhook 'ci' in project 'engine'

Name:      ci
URL:       https://ci.example.com/hooks/atomic
Events:    views.landed
Scopes:    shared
Enabled:   true
Created:   2026-12-30 10:00:00
Secret:    9f1c...
```

:::warning Store the signing secret immediately
The server generates a 32-byte (64-character hex) HMAC-SHA256 signing secret per subscription and returns it **only once** in the `add` and `rotate-secret` responses. `atomic hook list` and `GET /hooks` never display secrets. If a secret is lost or exposed, replace it with `atomic hook rotate-secret <NAME>`.
:::

### Scope selection

By default, subscriptions receive landings on **`shared`** views only. To also trigger CI on pushed draft views, pass `--scopes draft,shared` (or `--scopes draft` for draft-only checks):

```bash
atomic hook add preview-ci \
  --url https://ci.example.com/hooks/preview \
  --scopes draft,shared
```

### Managing subscriptions

```bash
atomic hook list                  # Inspect configured subscriptions (no secrets)
atomic hook disable ci            # Pause delivery while keeping the subscription
atomic hook enable ci             # Resume delivery
atomic hook rotate-secret ci      # Mint a new secret (old secret invalidated immediately)
atomic hook rm ci                 # Delete the subscription
```

See [`atomic hook`](/commands/hook) for full CLI usage and flags.

## 2. Receive and verify `views.landed` events

### Request headers

Every delivery is an HTTP `POST` with `Content-Type: application/json` and three Atomic headers:

| Header | Description |
| --- | --- |
| `X-Atomic-Event` | Event type (`views.landed`). Route on this header before parsing JSON. |
| `X-Atomic-Event-Id` | Unique delivery identifier (`evt_<uuid>`), matching `id` in the body. Identical across retries — use as your deduplication key. |
| `X-Atomic-Signature` | `sha256=<hex>` HMAC-SHA256 computed over the exact raw request body bytes using the subscription's signing secret. |

### Payload schema

```json
{
  "id": "evt_8b764b47f74146128f04629649679d13",
  "type": "views.landed",
  "version": 1,
  "occurred_at": "2026-12-30T02:43:33.251725Z",
  "data": {
    "organization": { "id": "<tenant-uuid>", "slug": "acme" },
    "workspace": { "id": "<workspace-uuid>", "slug": "platform" },
    "project": { "id": "<project-uuid>", "slug": "engine" },
    "actor": {
      "identity_id": "<identity-uuid>",
      "acting_identity_id": null,
      "delegation_id": null
    },
    "view": {
      "name": "dev",
      "scope": "shared",
      "before": "ae5655464dd1461b016c474545367115494c7c0e25d24dc5ec2d24c5d70dd599",
      "after": "ea7a092df688add86fb1731e33fd5edbd8a6f205115b3b98dcb199454538afce"
    },
    "changes": [
      {
        "hash": "2F4OJRAHSHBRJYHTU7HXIPVWNPZ2WE5FKLMLEW62RINLGCHVHBYQ",
        "message": "Bump to 0.1.11"
      }
    ],
    "checkout": {
      "remote_url": "https://acme.atomic.storage/workspaces/platform/projects/engine",
      "pin": "a73711d3fd7207bc1e9a4840595a43687e397a73328fe677dc15233364c2f9c9"
    }
  }
}
```

Key payload details:

- **`data.view.before`** is the previous view snapshot key, or `null` when the push created the view (genesis landing).
- **`data.view.scope`** is `"shared"` or `"draft"`.
- **`data.changes`** lists the newly landed change hashes and best-effort header messages (`null` when undecodable or capped).
- **`data.checkout.remote_url`** is the project base URL; append `/checkouts/{pin}` to resolve the pinned state.

### Signature verification

Compute HMAC-SHA256 over the **raw request bytes** (before JSON parsing) with the subscription secret, prefix with `sha256=`, and compare in constant time against `X-Atomic-Signature`. Reject missing or mismatched signatures with `401`.

### Delivery semantics and accept-then-dispatch

- **Non-blocking:** Deliveries run asynchronously after the push commits. A slow or failing CI endpoint never blocks or fails `atomic push`.
- **Timeout and retries:** Each attempt uses a 5-second timeout by default with bounded in-process retries (default 2 retries after the first attempt, 1-second backoff). Each enabled subscription whose events and scopes match receives its own independent delivery signed with its own secret.
- **Accept quickly, build asynchronously:** Return `2xx` as soon as the webhook is verified, deduplicated on `X-Atomic-Event-Id`, and durably queued. Running a build inline inside the webhook handler will exceed the delivery timeout and trigger retries.

## 3. Fetch the immutable pinned checkout

A view snapshot alone pins a view's own history, not its inherited parent view refs. When a view lands, Atomic Storage resolves the view and its ancestor chain around the ref update and stores a content-addressed **checkout manifest** keyed by `checkout.pin`. That pin continues resolving to the exact same state even after the view or any parent view moves forward.

Resolve `checkout.pin` using three read-only endpoints under `{checkout.remote_url}`:

| Endpoint | Returns |
| --- | --- |
| `GET /checkouts/{pin}` | Checkout manifest JSON: `version`, `view`, `chain` (resolved ancestor snapshots), `changes` (effective root-first change closure), and `set_id` (order-invariant fold). |
| `GET /checkouts/{pin}/changes/{hash}` | Raw bytes of a single change object belonging to that manifest. |
| `GET /checkouts/{pin}/archive` | Deterministic tar archive of the pinned file-level working tree, verified against the manifest's `set_id`. |

### Authenticating CI runners on private projects

Checkout endpoints enforce the same `Read` permission as other project reads:

- **Public projects** allow anonymous reads.
- **Private projects** require an `Authorization: Bearer <token>` header carrying a short-lived **self-signed EdDSA JWT** minted by a server-registered runner identity granted `Read` access on the workspace or project:

| JWT part | Shape |
| --- | --- |
| Header | `{"alg":"EdDSA","typ":"JWT","kid":"<base32 Ed25519 public key>"}` |
| Claims | `{"sub":"<same base32 public key>","iat":<unix>,"exp":<unix>,"jti":"<random unique id>"}` |
| Signature | Ed25519 over `<header_b64url>.<claims_b64url>` signed with the runner identity's 32-byte seed |

The `jti` claim is required. Provision a dedicated read-only runner identity, keep its key material isolated from the build command environment, and mint short-lived tokens per fetch.

## 4. REST API and self-hosted configuration

### Project webhook subscriptions API

`atomic hook` calls project-scoped REST endpoints under `/workspaces/{workspace_slug}/projects/{project_slug}` (all require project `admin` permission):

| Method & path | Purpose |
| --- | --- |
| `POST /hooks` | Create a subscription; returns the signing secret once |
| `GET /hooks` | List project subscriptions (secret-free, paginated via `page` & `per_page`) |
| `GET /hooks/{id}` | Get one subscription (secret-free) |
| `PATCH /hooks/{id}` | Update `name`, `url`, `events`, `scopes`, or `enabled` |
| `DELETE /hooks/{id}` | Remove a subscription |
| `POST /hooks/{id}/rotate-secret` | Replace the signing secret; returns the new secret once |

Validation rules:

- **`name`**: 1–63 characters, lowercase ASCII letters, digits, and hyphens, starting and ending with a letter or digit, unique within the project.
- **`url`**: Absolute `http` or `https` URL with a host (up to 2,048 characters).
- **`events`**: Non-empty list from the supported set (`views.landed`).
- **`scopes`**: Non-empty list of `draft` and/or `shared` (defaults to `["shared"]`).

### Server-wide environment channel (self-hosting & local dev)

For [self-hosted](/teams/self-hosting) servers or local development, Atomic Storage also supports a server-wide `views.landed` webhook configured via environment variables:

| Environment variable | Default | Purpose |
| --- | --- | --- |
| `VIEWS_HOOK_URL` | — | Destination URL for server-wide `views.landed` events (unset disables the env channel) |
| `VIEWS_HOOK_SECRET` | — | HMAC-SHA256 signing secret for the env channel |
| `VIEWS_HOOK_SCOPES` | `shared` | Comma-separated view scopes (`shared`, `draft`, or `draft,shared`) |
| `VIEWS_HOOK_RETRIES` | `2` | Retries after the first delivery attempt |
| `VIEWS_HOOK_TIMEOUT_SECS` | `5` | Per-request HTTP timeout in seconds |
| `VIEWS_HOOK_REMOTE_BASE` | — | Override base URL embedded in `checkout.remote_url` (useful behind reverse proxies or in Docker networks) |

The environment endpoint and per-project API subscriptions coexist additively: when both match a landing, both receive identical body bytes and the same `X-Atomic-Event-Id`, each signed with its own secret.

## 5. CI integration patterns

Different CI systems integrate with `views.landed` using the same pin contract:

| CI system | Integration pattern | Notes |
| --- | --- | --- |
| **Dagger** | Accept-then-dispatch receiver verifies HMAC, fetches `/checkouts/{pin}/archive`, and passes the extracted tree to a Dagger module. | Keeps the runner token inside the receiver; the build container only sees the pinned source tree. |
| **Bazel** | Receiver extracts the pinned archive to a per-event worktree and runs `bazel build //...` with an isolated output root. | Deterministic tar archives ensure repeatable builds for any historical pin. |
| **Jenkins** | Generic Webhook Trigger plugin receives the POST directly; the job fetches and extracts `/checkouts/{pin}/archive` before running the build step. | The plugin does not verify `X-Atomic-Signature`, so protect the endpoint with a secret URL token or front it with a verifying receiver. |
| **GitHub Actions** | Receiver verifies HMAC, deduplicates on `X-Atomic-Event-Id`, and sends a `repository_dispatch` carrying the change hashes, view, and `checkout.pin`. | The dispatched workflow uses a runner credential to fetch `/checkouts/{pin}/archive` if it needs the source tree. |

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `Webhook management cannot use an agent identity` | Switch to a registered user or service-account identity (`atomic server show`, `atomic identity list`). Coding-agent and delegated identities are blocked from managing hooks. |
| `403` / permission denied when running `atomic hook` | Confirm your identity has project `admin` permission on the target workspace/project. |
| Push succeeds, but no webhook fires | Check `atomic hook list` to confirm the hook is `enabled` and its `scopes` include the pushed view's scope (`shared` vs `draft`). |
| `Remote URL ... does not address a hosted project` | Ensure the remote uses `/workspaces/<ws>/projects/<project>/code` (`atomic remote -v`) or pass `--remote <URL>` explicitly. |
| Receiver gets `401` or `403` fetching `/checkouts/{pin}/archive` | For private projects, mint a fresh EdDSA JWT (including `jti`) for a registered runner identity that has at least `Read` access on the workspace/project. |

## See Also

- [`atomic hook`](/commands/hook) — CLI command reference for webhook subscriptions
- [Agent RPC, async sync, and server intents](/guides/agent-rpc-async-coordination) — How agents pick work from server intents, check conflicts over RPC, and validate via `views.landed`
- [`atomic server`](/commands/server) — Manage server profiles and bound identities
- [Team Collaboration](/teams/overview) — Organizations, workspaces, projects, and access grants
- [Self-Hosting](/teams/self-hosting) — Running Atomic Storage on your own infrastructure
