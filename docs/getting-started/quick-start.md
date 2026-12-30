---
sidebar_position: 1
title: Quick Start
description: Install the Atomic CLI, create your identity and personal namespace on atomic.storage, then create a private workspace and your first hosted project.
---

import {ProjectAddress} from '@site/src/components/PatchStory/GettingStarted';

# Quick Start

By the end of this guide, you'll have a private project called **shop** in your own namespace on [Atomic Storage](https://atomic.storage). You'll use the project's **VCS URL** to connect your first local repository.

**Already have a Git repository?** Complete [installation](#1-install-atomic) and [identity setup](#2-create-your-identity). To keep Git pull requests and CI, follow [Using Git and Atomic together](/getting-started/using-git-shim). To preview history, select branches, or move to Atomic Storage, see [Git Fundamentals and Import](/getting-started/migrating-from-git).

## 1. Install Atomic

On macOS, Linux, or WSL2, run the installer in your terminal. If you already have Atomic, just check the version.

```bash
curl -sSf https://atomic.storage/install.sh | sh
atomic --version
```

Once the version prints, continue to [create your identity](#2-create-your-identity).

<details>
<summary>Choose a directory or pin a release</summary>

The hosted installer defaults to `/usr/local/bin`. To install in your home directory, choose a location you can write to and add it to your shell's search path.

```bash
curl -sSf https://atomic.storage/install.sh | ATOMIC_INSTALL="$HOME/.local/bin" sh
export PATH="$HOME/.local/bin:$PATH"
atomic --version
```

Add the `export` line to `~/.zshrc` or `~/.bashrc` to keep the setting in new terminals.

**Pin a release**

Replace `VERSION` with the version number from [Atomic releases](https://github.com/atomicdotdev/atomic/releases).

```bash
curl -sSf https://atomic.storage/install.sh | ATOMIC_VERSION=VERSION sh
atomic --version
```

</details>

<details>
<summary>Build from source</summary>

Install Git and [Rust with rustup](https://rustup.rs/). Use the stable toolchain and install the development libraries for your platform.

**On Debian/Ubuntu:**

```bash
sudo apt update
sudo apt install make libsodium-dev libclang-dev pkg-config \
                 libssl-dev libxxhash-dev libzstd-dev clang
```

**On macOS:**

```bash
brew install llvm libsodium openssl xxhash zstd
```

**On Arch Linux:**

```bash
sudo pacman -S clang libsodium gcc-libs rustup pkgconf \
               diffutils make xxhash zstd
```

**On openSUSE Tumbleweed:**

```bash
sudo zypper in clang-devel libopenssl-devel libsodium-devel \
               libzstd-devel pkgconfig xxhash-devel
```

**On Fedora:**

```bash
sudo dnf install clang-devel openssl-devel libsodium-devel \
                 libzstd-devel pkgconfig xxhash-devel
```

**On Void Linux:**

```bash
sudo xbps-install libgcc-devel libressl-devel libsodium-devel \
                  libzstd-devel xxHash-devel
```

```bash
rustup update stable
git clone https://github.com/atomicdotdev/atomic.git
cd atomic
cargo install --path atomic-cli
atomic --version
```

</details>

<details>
<summary>Troubleshoot or uninstall the CLI</summary>

- **Command not found.** Run `command -v atomic`. Check that your install directory is on `PATH`. Cargo normally installs binaries in `$HOME/.cargo/bin`.
- **Unexpected version.** Run `type -a atomic` to see which installation your shell finds first.
- **Permission denied.** Choose a directory you can write to, such as `$HOME/.local/bin`.
- **Missing headers or linker errors.** Check the system dependencies above. On macOS, install the command line tools with `xcode-select --install` if needed.

For tab completion, see [Shell Completions](/commands/completions). For an existing installation, see [Updating Atomic](/commands/update).

**Uninstalling**

For a Cargo installation, run `cargo uninstall atomic-cli`. For a hosted installation, use `command -v atomic` to locate the installed executable or link before removing it. Keep your identities and repository data separate from the installation.

</details>

## 2. Create your identity

Choose the username you'd like to use on Atomic Storage. Replace `alice` and `alice@example.com` with your own details before running this command.

```bash
atomic identity new alice --email alice@example.com --set-default
atomic identity whoami
```

Atomic creates a signing key on your computer. Check that `whoami` shows the identity you want to register. If you already have an [identity](/commands/identity), you can use it and skip creating a new one.

## 3. Register your personal namespace

```bash
atomic identity register https://atomic.storage
atomic org show
```

Registration creates your personal namespace, which the CLI calls a **personal organization**. It also saves the server connection. You can skip `atomic org create`, which creates a separate team organization.

Look for **Slug** and **URL** in the registration output. The slug is the name the server assigned to your namespace. For example, `alice` gets `https://alice.atomic.storage`. Use the returned slug if it differs from your username.

<details>
<summary>Already registered or working in a team organization?</summary>

Run `atomic identity whoami` and `atomic org show` to check your current defaults. If the active organization is a team, run `atomic org list` and select your personal namespace with `atomic org set YOUR_SLUG`. This changes the default organization for subsequent commands.

</details>

## 4. Create a workspace

A workspace groups related projects. Create a private workspace named `playground` and make it the default for your personal namespace.

```bash
atomic workspace create playground --visibility private
atomic workspace set playground
atomic workspace show playground
```

Check that the workspace is private. If you already have a `playground` workspace, skip the create command and select the existing one.

## 5. Create your first project

Create `shop` in the workspace you just selected. The default view is `dev`.

```bash
atomic project create shop --visibility private
atomic project show playground/shop
```

Copy the **VCS URL** from the output, including the final `/code`. Select each part of the example below to see how the server address maps to your project.

<ProjectAddress />

Your project now exists on Atomic Storage. You can run [`atomic project show playground/shop`](/commands/project) again whenever you need its address.

## What you’ll do in shop

Use the same local folder for the next six steps.

| Step | What you can verify |
| --- | --- |
| [Connect the repository](/getting-started/first-repository) | The first README appears on the shared `dev` view. |
| [Connect an agent](/getting-started/ai-agent-workflows) | You can inspect the agent’s draft before sharing the edit. |
| [Capture intent in Atomic Vault](/getting-started/atomic-vault) | The free shipping rule has an acceptance criterion and a task. |
| [Enable custom kinds](/getting-started/custom-kinds) | Repository-specific records like ADRs validate against a schema and link into the graph. |
| [Query the graph](/getting-started/querying-the-graph) | You can trace the README wording back to the rule. |
| [Inspect the evidence in Sherpa](/getting-started/sherpa-quickstart) | You can follow those same links in your editor. |
