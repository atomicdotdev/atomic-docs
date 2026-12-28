---
sidebar_position: 6
title: AI Attribution
description: Identify the author, agent, model, session, and turn behind a recorded change, and recognize when attribution is incomplete.
---

import {AttributionInspector} from '@site/src/components/PatchStory/Attribution';

# AI Attribution

**Did an agent introduce the 60-second timeout?**

[The Graph Model](/concepts/graph-model-explained) traced that line to B. C later raised the timeout to 90. If you inspect C alone, you'll be investigating the wrong edit.

Attribution starts with the [identifier of the change](/concepts/change-identity) you care about. The author field names the identity that recorded it. A [supported agent integration](/agents/overview) can also link that change to the session and turn that produced it.

## Compare two change records

Select **Timeout** to inspect B. Then open **Hint button**, a change from a word puzzle recorded with Cursor. The two examples come from different repositories.

<AttributionInspector />

The timeout change has a recorded author. Its JSON reports `"has_provenance": false`, and the trace finds no provenance graph. **Agent involvement is unknown.** The absence of a session doesn't establish that someone worked alone.

For the Hint button, the attestation and Change Ledger refer to the same Cursor session. Turn 2 narrows the investigation to the exchange that produced the change. The model name and usage figures come from the integration.

## Follow the identifiers

1. **Change.** Find the relevant hash with [`atomic log`](/commands/log) or [`atomic blame`](/commands/blame). If the line has been replaced, [trace the earlier edit](/concepts/graph-model-explained#trace-the-line-back-to-its-change).
2. **Session.** Run `atomic change HASH` and compare the session identifier in the embedded **Attestation** with the one in the **Change Ledger**, when both are present.
3. **Turn.** Use the session ID to inspect the surrounding turns. Find the turn number reported for the change and check which files it affected.

```bash
atomic change HASH
atomic session show SESSION_ID
```

The author, tool, and model answer different questions. A record naming Cursor and a model tells you what the integration reported. It doesn't establish who approved the feature or which individual keystrokes came from a person.

## What did the agent decide?

The user asked for a button that reveals one green letter. Cursor also arranged for that letter to stay visible on the next guess. [Provenance & Evidence](/concepts/provenance-and-evidence) opens the same change to investigate where that rule came from and whether it was tested.
