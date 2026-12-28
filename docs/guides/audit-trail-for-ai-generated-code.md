---
title: "How do I build an audit trail for AI-generated code?"
description: "How to connect intent, AI session evidence, provenance, changes, and signed review decisions into a verifiable audit trail."
keywords:
  - AI-generated code audit trail
  - AI code provenance
  - signed attestation
  - software supply chain
  - Atomic Vault
sidebar_position: 6
---

import {Scenario} from '@site/src/components/PatchStory/Scenarios';

# How do I build an audit trail for AI-generated code?

Build the audit trail by linking intent, content-addressed code, AI execution
evidence, and the promotion decision. Keep intent signatures, session attestations,
signed provenance, and native review decisions distinct: each proves a different claim.

<Scenario topic="audit-trail-for-ai-generated-code" />

[All scenarios](/scenarios) · [Software supply chain](/concepts/software-supply-chain) · [`atomic provenance show` reference](/commands/provenance)

## What are the four audit artifacts?

| Artifact | What it establishes | What it does not establish |
|---|---|---|
| Signed intent attestation | An identity signed a specific, validated statement of purpose, scope, criteria, and evidence | That an AI session followed the intent or that the code is correct |
| AI session attestation | A content-addressed summary of a session, its covered changes, model metadata, timing, and usage data when available | Independent approval or, by itself, an identity signature over requirements |
| Signed provenance projection | A signed presentation of selected provenance facts for a change | Hidden chain-of-thought, complete private transcripts, or code approval |
| Attested native review decision | An identity evaluated exact source/target evidence and explicitly accepted named degradation or refused insertion | Clean code, independent approval, test execution, or approval of later changes |

A separate signed review intent can capture the reviewer's acceptance criteria and judgment. Do not collapse all of these records into a single “AI approved” label.

## How do you sign the requirement and acceptance record?

Synchronize the completed work intent, attest it with the responsible identity, validate the signed form, and verify the resulting proof:

```bash
atomic vault sync
atomic intent attest <INTENT> --identity <IDENTITY>
atomic intent validate <INTENT>
atomic intent verify <INTENT> --identity <IDENTITY>
```

The signature covers the canonical intent state. Attestation runs the authoring gate and refuses non-fillable violations; the post-attestation `validate` shown above should pass. If the intent changes later, sync and verify it again—a stale attestation is not approval of the current text. See [`atomic intent`](/commands/intent) and [Atomic Vault](/getting-started/atomic-vault).

## How do you connect the code to the AI session?

Start from the immutable change hash. Its default view binds the code summary, the first embedded provenance entry displayed as `=== Attestation ===`, and the Change Ledger in one inspection surface; export signed provenance only when the audit policy requires a retained W3C PROV artifact:

```bash
atomic change <HASH>
atomic provenance trace <HASH>
atomic provenance show <HASH> --sign > provenance.signed.json
```

`trace` follows the evidence chain associated with the change. `show --sign` writes the signed provenance projection to standard output, so redirect it to retained storage as shown above. Inspect and protect the exported file because the signature applies to the presented facts.

Inspect the session attestation separately:

```bash
atomic agent attest
atomic agent attest --hash <ATTESTATION_HASH> --verbose
```

List the repository's attestations, identify the one whose covered changes include the code change, and inspect it using the attestation's own hash. The session attestation answers operational questions—what session ran, which changes it covered, which model metadata was captured, and how much usage was reported—not whether the resulting behavior is acceptable. See [AI Agent Workflows](/getting-started/ai-agent-workflows), [How to See Why an AI Agent Changed Your Code](/agents/provenance), and [AI Agent Session Audit Trails](/agents/attestations).

## How do you document approval and delivery?

Keep the source intent, recorded change, reviewer identity, criterion judgments, and signature together. Follow the [approval workflow](/guides/publish-evaluated-review) if the change still needs a decision.

```bash
atomic review publish inspect
atomic log --view dev --short
```

Check whether the signature still applies. Verify separately that the destination received the intended change. Link the actual build artifact and deployment record when the question concerns production. Where an independent reviewer is required, verify the reviewer's authority and relationship to the work.

## Where do durable decisions and lessons belong?

Use memories for reusable knowledge, not for session telemetry. Validate, attest, and verify each durable memory independently:

```bash
atomic vault sync
atomic memory attest <MEMORY> --identity <IDENTITY>
atomic memory validate <MEMORY>
atomic memory verify <MEMORY> --identity <IDENTITY>
```

A memory can preserve a decision, lesson, constraint, preference, or context that future work should retrieve. It should link to the narrowest relevant source and should not duplicate an entire transcript. See [`atomic memory`](/commands/memory).

## What should the end-to-end chain contain?

A minimal audit chain is:

```text
signed intent
  → content-addressed change
  → provenance trace
  → AI session attestation
  → signed provenance projection
  → signed review and explicit finding decisions
  → inserted target state
```

Verify the joins, not just the existence of files:

| Join | Verification question |
|---|---|
| Intent → change | Does the linked task cover the exact modified path and behavior? |
| Change → provenance | Does the trace associate the recorded activity with this hash? |
| Provenance → session | Does the session attestation cover the change? |
| Change → review decision | Is the same hash in the signed insertion scope? |
| Review decision → target | Does insertion operation evidence link that exact evaluated report and its accepted risks? |

Use `atomic vault query neighbors` to inspect graph relationships and [`atomic change`](/commands/change) plus [`atomic diff`](/commands/diff) to inspect the code itself.

## How should privacy and token data be handled?

Auditability does not require publishing private chain-of-thought or retaining every prompt byte. Capture purpose, tool activity, selected evidence, and causal links at the minimum detail required by policy.

- **Never include secrets in signed artifacts.** Signatures make accidental disclosure durable and verifiable.
- **Treat transcripts as optional and redactable.** A condensed unhashed transcript can be redacted without redefining the content-addressed code change; verify what your integration stores before sharing artifacts.
- **Treat token and cost fields as optional telemetry.** Missing usage counts reduce accounting detail, not the integrity of change hashes, intent/provenance signatures, or native review signatures.
- **Use optional token or detail limits as privacy and size controls.** If an integration supports a limit, document the chosen limit; do not present a capped projection as a complete transcript.
- **Sign projections only after review.** A signature proves who endorsed that projection, not that omitted private data never existed.

:::warning Development signing keys
Atomic currently stores local signing keys unencrypted on disk. Treat intent,
memory, provenance, and review signatures as development signatures until
key-at-rest encryption is available; protect key files and do not treat this
setup as a hardware-backed production trust root.
:::

## Audit readiness checklist

- [ ] Work intent validates, is freshly attested, and verifies.
- [ ] Every promoted change has a stable hash and traceable provenance.
- [ ] Session attestations identify their covered changes.
- [ ] Signed provenance projections disclose only policy-approved detail.
- [ ] Token, cost, transcript, and retention policies are documented.
- [ ] The signed review covers the recorded subject. Required independent review evidence is retained.
- [ ] Durable lessons are stored as separate verified memories.
- [ ] A third party can traverse the chain without treating captured AI attribution as independently authenticated authorship.
