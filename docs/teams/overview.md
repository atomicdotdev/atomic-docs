---
sidebar_position: 1
title: Team Collaboration
description: Create a private Atomic Storage project, grant a teammate access, and verify the first shared change from a second identity.
---

import {AccessWalkthrough} from '@site/src/components/PatchStory/Teams';

# Team Collaboration

In [Quick Start](/getting-started/quick-start), Alice created a personal project. Now she wants Bob to contribute to Acme’s private API. She’ll add him to the organization, grant access to the workspace, and ask him to verify the first shared change.

This walkthrough uses Atomic Storage. If your team needs to run the service on its own infrastructure, [self-hosting](/teams/self-hosting) is available in beta only to Founding Teams.

<AccessWalkthrough />

## How Acme organizes the work

| Decision | Acme's choice | What it controls |
| --- | --- | --- |
| Who is making the request? | Alice or Bob | The signing identity used to authenticate |
| Which organization owns the work? | `acme` | Membership and the namespace for teams and workspaces |
| Where should Bob have access? | `platform` | The workspace grant and its scope |
| What does Bob clone? | `platform/api` | One hosted repository and its views |
| Who else needs the same access? | `engineering` | An optional group that can receive a grant |

## 1. Check each person's identity

Alice and Bob each complete the [identity and registration steps](/getting-started/quick-start#2-create-your-identity) on their own machine. Each runs the following checks.

```bash
atomic identity whoami
atomic server show
atomic org list
```

Check the server URL and any identity bound to the [server profile](/commands/server). A profile binding takes precedence over the global default identity. The `--org` flag selects the organization for a command. It leaves the caller's identity unchanged.

## 2. Alice adds Bob to the organization

If the team already has an organization, use its slug and skip creation. Otherwise Alice creates one and checks the slug in the output. Substitute your own organization and registered email addresses throughout.

```bash
atomic org create acme --email team@acme.com
```

Alice adds Bob as an ordinary organization member. If the server requires email verification, Bob completes it first.

```bash
atomic org member add bob@acme.com --role member --org acme
atomic org member list --org acme --format json
```

Find Bob's entry and copy his **identity UUID** for the grant. An [organization membership](/commands/org) alone gives Bob no automatic access to every private workspace.

## 3. Alice creates the private project

```bash
atomic workspace create platform --visibility private --org acme
atomic project create api --workspace platform --visibility private --org acme
atomic project show platform/api --org acme
```

Copy the **VCS URL** ending in `/code`. Check the organization, workspace, and project before connecting a repository.

Follow [Your First Repository](/getting-started/first-repository) with the directory `api` and Acme's VCS URL. Record a README and push it to `dev`. Keep the change ID for Bob to check.
<details>
<summary>Already have a project or local repository?</summary>

**Existing hosted project.** Skip creation. Use `atomic project show` to get its VCS URL. Clone it or [add a remote](/commands/remote) to the matching local repository.

**Existing local repository with no hosted project.** From the repository, check `atomic remote -v` first. If `origin` is free, [atomic project init](/commands/project#initialize-a-local-repository) can create the hosted project and add `origin` in one step.

</details>

## 4. Alice grants access

**A workspace grant covers the workspace.** Alice chooses `write` because Bob will contribute to the projects in `platform`. If only one project should be in scope, put it in a separate workspace before granting access. Use `read` for workspace inspection and verify private project access separately.

Choose one of the following [grant methods](/commands/workspace#grants).

### One contributor

Replace `BOB_UUID` with the identity UUID from step 2.

```bash
atomic workspace grant add platform --user BOB_UUID --permission write --org acme
atomic workspace grant list platform --org acme
```

### An existing team

Check the roster first. Granting `write` to `engineering` extends that permission to the group.

```bash
atomic team member list engineering --org acme
```

If the roster matches the intended contributors, Alice grants access.

```bash
atomic workspace grant add platform --team engineering --permission write --org acme
atomic workspace grant list platform --org acme
```

To set up a new group, see [atomic team](/commands/team). Team visibility controls discovery. Workspace grants control access to the work.

## 5. Bob checks the shared change

Bob runs these commands with **his own identity**. Alice's administrator access could hide a missing grant.

```bash
atomic workspace show platform --org acme
atomic project show platform/api --org acme
```

Bob replaces `VCS_URL` with the address from his project output and clones into a new directory.

```bash
atomic clone VCS_URL api
cd api
atomic remote -v
atomic view list
atomic log --short
```

Bob should see the Acme remote and Alice's README change on `dev`. This checks read access. To verify writing, use the next planned contribution and confirm Alice can pull the resulting change.

## 6. Review an agent's contribution

Bob follows [AI Agent Workflows](/getting-started/ai-agent-workflows) to enable recording and ask an agent for one small edit. He finds the generated draft name in `atomic view list` and substitutes it for `DRAFT`.

```bash
atomic review --from DRAFT --to dev
atomic insert preview DRAFT --to dev
```

The review shows the proposed work. The preview shows which changes and dependencies would enter `dev`. Check the [intent and test results](/getting-started/atomic-vault), follow the team's [approval process](/guides/publish-evaluated-review), then [insert and push](/getting-started/ai-agent-workflows#4-review-the-draft). A workspace grant alone says nothing about who approved a particular change.

## Why can't Bob see the project?

| Symptom | Check |
| --- | --- |
| Bob appears in the organization but cannot see `platform` | Confirm the active profile and Bob's UUID. Check direct grants and any team roster. |
| The workspace opens but the project is missing | Verify the project slug and effective project access. A private resource can appear as “not found” to an unauthorized caller. |
| Clone works but push fails | Verify the remote URL and write permission for the identity doing the push. |
| Bob can still access a workspace after a grant is removed | Check for another direct grant, team membership, or an organization administrator role. |

Keep both the workspace and project private for this example. Changing visibility to public changes who can read the work and can expose it beyond the intended group.

To trigger CI builds automatically when pushes land on hosted views, see [Webhooks & CI](/teams/webhooks).
