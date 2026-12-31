---
sidebar_position: 2
title: Self-Hosting
description: Self-hosting is available in Beta only to Founding Teams. Learn what runs locally and how to plan a deployment on your own infrastructure.
---

import {StorageWalkthrough} from '@site/src/components/PatchStory/Teams';

# Self-Hosting

You can record changes locally and share them through [Atomic Storage](https://atomic.storage/). Self-hosting is available in Beta only to [Founding Teams](https://atomic.dev/founding/).

<StorageWalkthrough />

## 1. Work locally

Installing the CLI gives you a local repository. You can record changes, inspect history, and work in draft views without provisioning a shared server. Try this in a new directory.

```bash
atomic init local-demo
cd local-demo
atomic status
atomic remote -v
```

Look for the shared view and the remote status in the output.

```text
On view dev
```

```text
No remotes configured. Use 'atomic remote add <name> <url>' to add one.
```

An empty remote list is expected. To record changes, [create a signing identity](/getting-started/quick-start#2-create-your-identity). When you want others to pull your work, [connect the repository to a hosted project](/teams/overview).

## 2. Check the server and remote

A [server profile](/commands/server) tells the CLI which existing service to contact and which identity to use. You can inspect the active profile and the current repository's remotes separately.

```bash
atomic server show
atomic remote -v
```

The profile selects the service for management commands. A remote identifies the repository used for push and pull. Adding a profile neither provisions a server nor moves an existing repository.

## 3. Review your deployment requirements

Before connecting a remote or enabling an agent integration, document the boundaries your team needs to enforce.

| Question | Include in your deployment request |
| --- | --- |
| What must stay inside your environment? | Source, prompts, agent session records, memories, and review evidence |
| Which services can the client reach? | Approved networks, identity providers, and model endpoints |
| Who operates the service? | Responsibility for upgrades, backups, recovery, and access reviews |

An agent can communicate with its model provider independently of the repository remote. Review that connection separately.

[Contact the Founding Teams program](https://atomic.dev/founding/) to discuss your requirements and confirm available deployment options before planning a rollout.

To connect Atomic Storage to CI runners with signed `views.landed` webhooks (including self-hosted environment configuration), see [Webhooks & CI](/teams/webhooks).
