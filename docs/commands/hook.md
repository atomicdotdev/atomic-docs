---
sidebar_position: 20
title: hook
description: Manage webhook subscriptions for the hosted Atomic Storage project bound to a repository.
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# atomic hook

Manage webhook subscriptions for the hosted Atomic Storage project this repository is bound to.

Alias: `hooks`.

<CommandReference name="hook" />

## Synopsis

```bash
atomic hook add <NAME> --url <URL> [--remote <REMOTE>] [--events <EVENTS>] [--scopes <SCOPES>]
atomic hook list [--remote <REMOTE>] [--format table|json]
atomic hook rm <NAME> [--remote <REMOTE>]
atomic hook enable <NAME> [--remote <REMOTE>]
atomic hook disable <NAME> [--remote <REMOTE>]
atomic hook rotate-secret <NAME> [--remote <REMOTE>]
```

## Description

A webhook subscription tells Atomic Storage to POST signed `views.landed` events — each carrying an immutable checkout pin — to your CI runner or automation endpoint whenever a push advances a matching hosted view.

For the full payload schema, HMAC signature verification, pinned checkout endpoints, and CI integration patterns, see [Webhooks & CI](/teams/webhooks).

### Remote and identity resolution

- **Target project:** Resolved from `--remote <REMOTE>` (a named remote in `.atomic/config.toml` or a raw project URL), falling back to the repository's default remote, else `origin`. The URL must match the hosted project shape `…/workspaces/<workspace>/projects/<project>[/code]`. Passing a raw URL via `--remote` works even outside a local repository.
- **Authentication:** Uses the management identity bound to the matching [server profile](./server.md), else the global default identity. Every subcommand requires project `admin` permission server-side.
- **No agent identities:** Delegated and coding-agent identities are rejected for webhook management — use a registered user or service-account identity.

## Subcommands

### `add` — Register a webhook subscription

```bash
atomic hook add <NAME> --url <URL> [OPTIONS]
```

Creates a subscription on the hosted project. The server generates a 64-character hex HMAC-SHA256 signing secret and returns it **once** in this command's output.

**Arguments:**

| Argument | Description |
| --- | --- |
| `<NAME>` | URL-safe subscription name, unique within the project (1–63 lowercase letters, digits, or hyphens, starting and ending with a letter or digit) |

**Options:**

| Option | Description |
| --- | --- |
| `--url <URL>` | Required. Absolute `http` or `https` URL that receives event POSTs |
| `--remote <REMOTE>` | Remote name (e.g. `origin`) or project URL (default: repo's default remote, else `origin`) |
| `--events <EVENTS>` | Comma-separated event types to subscribe to (default: `views.landed`) |
| `--scopes <SCOPES>` | Comma-separated view scopes: `draft`, `shared`, or `draft,shared` (default: `shared`) |

**Examples:**

```bash
# Subscribe to landings on shared views (default)
atomic hook add ci --url https://ci.example.com/hooks/atomic

# Subscribe to both draft and shared views on a specific remote
atomic hook add preview --remote origin \
  --url https://ci.example.com/hooks/preview \
  --events views.landed \
  --scopes draft,shared

# Target a hosted project directly by URL without a local checkout
atomic hook add ci \
  --remote https://acme.atomic.storage/workspaces/platform/projects/engine/code \
  --url https://ci.example.com/hooks/atomic
```

**Example output:**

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

:::warning Save the secret immediately
The signing secret is printed only once. Store it in your CI secret manager now and verify deliveries against `X-Atomic-Signature: sha256=<hmac-sha256>`.
:::

### `list` — List webhook subscriptions

```bash
atomic hook list [OPTIONS]
```

Lists all webhook subscriptions configured on the bound project. Signing secrets are never included in list output.

**Options:**

| Option | Description |
| --- | --- |
| `--remote <REMOTE>` | Remote name or project URL (default: repo's default remote, else `origin`) |
| `--format <FORMAT>` | Output format: `table` (default) or `json` |

**Examples:**

```bash
atomic hook list
atomic hook list --remote origin --format json
```

**Example output:**

```text
NAME  URL                                 EVENTS        SCOPES  ENABLED  CREATED
────────────────────────────────────────────────────────────────────────────────────────────
ci    https://ci.example.com/hooks/atomic views.landed  shared  true     2026-12-30 10:00:00
```

### `disable` — Pause event delivery

```bash
atomic hook disable <NAME> [--remote <REMOTE>]
```

Pauses delivery for the named subscription while keeping its configuration and secret intact.

**Example:**

```bash
atomic hook disable ci
# ✓ Webhook 'ci' disabled in project 'engine'
```

### `enable` — Resume event delivery

```bash
atomic hook enable <NAME> [--remote <REMOTE>]
```

Resumes event delivery for a previously disabled subscription.

**Example:**

```bash
atomic hook enable ci
# ✓ Webhook 'ci' enabled in project 'engine'
```

### `rotate-secret` — Replace a signing secret

```bash
atomic hook rotate-secret <NAME> [--remote <REMOTE>]
```

Generates a new HMAC-SHA256 signing secret for the subscription and prints it **once**. The previous secret stops being valid immediately (deliveries already in flight may still carry signatures from the previous secret).

**Example:**

```bash
atomic hook rotate-secret ci
```

### `rm` — Remove a webhook subscription

Alias: `remove`.

```bash
atomic hook rm <NAME> [--remote <REMOTE>]
```

Deletes the named webhook subscription from the hosted project.

**Examples:**

```bash
atomic hook rm ci
atomic hook remove ci --remote origin
```

## See Also

- [Webhooks & CI](/teams/webhooks) — `views.landed` payload, signature verification, pinned checkouts, and CI patterns
- [`atomic server`](./server.md) — Manage server profiles and bound management identities
- [`atomic remote`](./remote.md) — Configure repository remote URLs
- [`atomic project`](./project.md) — Manage hosted projects
- [`atomic identity`](./identity.md) — Register identities and check active credentials
