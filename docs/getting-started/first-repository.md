---
sidebar_position: 2
title: Your First Repository
description: Connect a local Atomic repository to the private playground/shop project created in Quick Start, record a README, and push to dev.
---

import {RepositoryMap} from '@site/src/components/PatchStory/GettingStarted';

# Your First Repository

In [Quick Start](/getting-started/quick-start#5-create-your-first-project), you created `playground/shop` on Atomic Storage. Now you'll connect a local folder to that project, record a README, and push it to the server.

<RepositoryMap />

## 1. Find the project address

```bash
atomic project show playground/shop
```

Copy the **VCS URL** ending in `/code`. Check that it points to your personal namespace and the project you created. You'll use this exact address in step 3.

## 2. Create a local repository

Start in the directory where you keep your projects. Choose a location where `shop` doesn't already exist.

```bash
atomic init shop
cd shop
atomic status
```

[Initialization](/commands/init) creates the local repository and its `dev` view. You may see initialization and Vault records in the history before adding your own files.

<details>
<summary>Already have a repository or a project with files?</summary>

For an existing local Atomic repository and a new empty hosted project, open your local repository and continue with step 3. Check `atomic remote -v` first. If `origin` already points to this project, skip adding it again. If it points elsewhere, check your [remote configuration](/commands/remote) before pushing.

If the hosted project already contains work, [clone it](/commands/clone) into a new directory instead of initializing a separate history. Replace `VCS_URL` with the address from step 1.

```bash
atomic clone VCS_URL shop
cd shop
atomic remote -v
```

Cloning configures `origin`. Continue with a new file that doesn't already exist. For an existing Git repository, follow [Git Fundamentals and Import](/getting-started/migrating-from-git).

</details>

## 3. Connect the folder to Atomic Storage

A **remote** is a local name for a server address. Replace `VCS_URL` with the complete address you copied in step 1.

```bash
atomic remote add origin VCS_URL --default
atomic remote -v
```

For the example namespace `alice`, the result looks like this.

```text
origin  https://alice.atomic.storage/workspaces/playground/projects/shop/code (default)
```

Compare the URL with the one from `atomic project show`. This step saves the address locally. Your files stay on your computer until you push.

## 4. Record a README

Create a file in the new `shop` folder and tell Atomic to track it.

```bash
printf '# Shop\n' > README.md
atomic add README.md
atomic status --short
```

Look for `A  README.md`. The `A` means Atomic has added the file for tracking. Now record the change and check the log.

```bash
atomic record -m "Add the shop README" README.md
atomic log --short
```

The newest entry should show a change identifier and `Add the shop README`.

## 5. Push to your project

```bash
atomic push origin
```

Check the push result for a successful transfer. Open your `playground/shop` project on [Atomic Storage](https://atomic.storage) and look for `README.md` in the `dev` view.

If the push fails, compare `atomic remote -v` with `atomic project show playground/shop` and check the registered identity with `atomic identity whoami`. See [Push](/commands/push) for more options.

**Next:** [Connect your coding agent](/getting-started/ai-agent-workflows)
