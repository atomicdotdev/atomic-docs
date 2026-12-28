---
title: move
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# atomic move

Move or rename files in the repository.

<CommandReference name="move" />

## Preview a rename

From the repository root, check what will move. Replace `old-name.rs` with a tracked file in your project.

```bash
atomic move --dry-run old-name.rs new-name.rs
```

If the destination is an existing untracked file, choose another name or back it up first. The `--force` option overwrites that file on disk.

## Rename and verify

```bash
atomic move old-name.rs new-name.rs
atomic status
```

Check both paths in [status](/commands/status). If the rename is the only pending edit you want to share, [record the change](/commands/record).

```bash
atomic record -m "Rename old-name.rs to new-name.rs"
```

To move a tracked file into an existing directory, include the filename in the destination path.

```bash
atomic move file.txt src/file.txt
```
