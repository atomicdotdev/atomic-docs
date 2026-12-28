---
sidebar_position: 2
title: init
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# atomic init

Initialize a new Atomic repository in the current or specified directory.

<CommandReference name="init" />

## Synopsis

```bash
atomic init [OPTIONS] [PATH]
```

## Description

Run `atomic init` in an existing directory or supply the name of a new one. If a hosted project already has history, use [atomic clone](clone.md).

## Options

| Option | Effect |
| --- | --- |
| `-s`, `--view <VIEW>` | Set the initial view. The default is `dev`. |
| `-k`, `--kind <KIND>` | Choose a template for `.atomicignore`, such as `rust`, `node`, or `python`. |
| `--vault` | Initialize the project knowledge store. This is the current default. |
| `--no-vault` | Skip Vault initialization. You can run [atomic vault init](vault.md) later. |
| `--adopt-git` | Bootstrap a Git checkout with a verified binding for HEAD. Requires `--binding-key-file`. |
| `--binding-key-file <PATH>` | Supply a signing key file for the bootstrap binding. Keep it outside the repository. |

For Git history without a verified binding, see [Git Fundamentals and Import](/getting-started/migrating-from-git).

## Examples

Start in a directory where `shop` does not exist.

```bash
atomic init shop
cd shop
atomic status
atomic view list
```

Look for `dev` as the current view. Vault initialization can record defaults before you add your first file.

For a separate Rust project with a custom starting view, run this from the parent directory.

```bash
atomic init --view develop --kind rust inventory
```

## Repository Structure

| Path | Purpose |
| --- | --- |
| `.atomic/atomic.redb` | Local repository database |
| `.atomic/config.toml` | Repository settings |
| `.atomicignore` | Ignore rules for the working copy |
| `.vault/` | Project knowledge files when Vault is enabled |

## Configuration

Use [atomic identity whoami](identity.md) to check the signing identity and [atomic remote](remote.md) to configure a remote. [Your First Repository](/getting-started/first-repository) walks through recording a README and pushing it to Atomic Storage.

## See Also

- [`atomic clone`](./clone.md) - Clone an existing repository
- [`atomic add`](./add.md) - Start tracking files
- [`atomic record`](./record.md) - Record your first change
- [`atomic view`](./view.md) - Manage views

## Related Concepts

- **Views** - Independent lines of development (similar to branches)
- **Pristine** - The database that stores repository state
- **Working Copy** - Your actual files on disk