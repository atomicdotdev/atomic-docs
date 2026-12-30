---
title: Software Supply Chain
description: Trace a reviewed change to a release. Check agent grants, signed records, build provenance, and download checksums, and learn what each can establish.
keywords: [software supply chain, AI agent provenance, signed changes, DSSE, in-toto, SLSA]
sidebar_position: 9
---

import {SupplyChainChecks} from '@site/src/components/PatchStory/SupplyChain';

# Software Supply Chain

You reviewed the [Hint button](/concepts/provenance-and-evidence). A teammate sends you a release candidate. **How do you know the download contains the change you reviewed?**

Start with the change identifier. The [Change Ledger](/commands/change#what-the-default-output-contains) can take you back to the agent's request, decisions, and checks. To follow the change forward into a download, you also need a record from the build system connecting its source inputs to the package it produced.

## Follow the change into a release

The Hint button record identifies change `UL4BRU2YUOSZ` and Cursor's second turn. It contains no build record or release digest. Explore the four checks below to see what else a release reviewer would need.

<SupplyChainChecks />

If the source review and download checksum both check out, but the build record is missing, you still have an open question. **Which source did the builder use?** Ask for the build inputs and output digest before claiming the downloaded package contains the reviewed change.

## What each record establishes

| Record | What you can check |
| --- | --- |
| Agent grant | Who authorized an agent key, for which actions, and until when |
| Signed change | Whether a trusted key signed this exact [change hash](/concepts/change-identity) |
| Signed intent or memory | Which version of a requirement or decision the signer attested to |
| Signed review | What the reviewer evaluated, the outcome, and any risks they accepted |
| Provenance export | Which captured events and inferred connections the export includes |
| Build provenance | Which inputs a builder reports using to produce a specific artifact |
| Release checksum | Whether the downloaded bytes match the published digest |

For a signature check, choose the trusted key independently of the record you're inspecting. Then check whether that signer had authority to make the claim. A valid signature can cover a rejection just as easily as an approval.

## Verify it yourself

Replace the uppercase identifiers with values from your own project. Open the checks that apply to your review.

<details>
<summary>Check an agent grant and a signed intent</summary>

Use the grant ID or a path to its certificate. Check the grant's proof, expiry, and revocation, then compare its scope with the action under review. The `--offline` option skips the revocation check.

```bash
atomic identity grant verify GRANT_ID
atomic intent verify INTENT_ID --identity IDENTITY
```

Select the expected signer for the intent. If the requirement changed after signing, inspect the current record and its proof again. See [Identity](/commands/identity) and [Intent](/commands/intent).

</details>

<details>
<summary>Inspect a change and export its provenance</summary>

```bash
atomic change HASH --full-hash
atomic provenance trace HASH
atomic provenance show HASH --identity IDENTITY --sign
```

Compare the full identifier with the [review decision](/guides/publish-evaluated-review). The trace follows recorded activity. The last command signs a [W3C PROV](https://www.w3.org/TR/prov-o/) JSON-LD projection using the selected identity. Without `--sign`, the projection is unsigned.

The exporter's signature covers the projection. Check the original change and its review separately. Review prompts, paths, and tool output for sensitive information before sharing an export.

</details>

<details>
<summary>Replay evidence for an acceptance criterion</summary>

Suppose a reviewer wants to check whether a retained report mentions the Hint button test. Choose a checker you trust and a manifest that identifies the claim and the evidence.

```bash
atomic intent validate INTENT_ID --json \
  --replay-evidence manifest.json --evidence-checker ./checker
```

Finding a passage establishes that the report contains it. A passing test requires evidence of the actual result. Replay can reject unsupported claims but never marks a criterion met on its own.

The [evidence replay example](https://github.com/atomicdotdev/atomic/tree/dev/docs/examples/evidence-replay) includes the manifest format, checker contract, and supported claim types.

</details>

<details>
<summary>Verify a portable DSSE export with the optional CLI feature</summary>

Check `atomic provenance --help` for `verify-dsse`. If it is absent, build the optional feature from the Atomic source repository.

```bash
cargo build -p atomic-cli --features dsse-export
```

In the repository containing the change, set `ATOMIC` to the absolute path of the newly built `target/debug/atomic` binary. Obtain the exporter's public key through a trusted channel.

```bash
"$ATOMIC" provenance show HASH --identity IDENTITY --dsse > export.dsse.json
"$ATOMIC" provenance verify-dsse export.dsse.json \
  --public-key PINNED_BASE32_KEY > verified.json
```

The verifier can run offline without a repository or local identity store. Check that it exits successfully before using the verified payload. The envelope authenticates the exporter's payload and its type. It doesn't verify every referenced change.

</details>

<details>
<summary>Check a downloaded Atomic release</summary>

Download the archive and `checksums-sha256.txt` from the same [Atomic release](https://github.com/atomicdotdev/atomic/releases). In their directory, run the following with GNU Coreutils.

```bash
sha256sum --check --ignore-missing checksums-sha256.txt
```

Confirm that the exact archive you downloaded appears with `OK`. This checks the archive against the published checksum. To connect it to the reviewed source, compare it with the output digest in trusted build provenance.

</details>

:::warning Development signing keys
Atomic can store local signing keys unencrypted on disk. Protect the key files and treat signatures from those keys as development signatures. Publishing a review records the signer's evaluation. It does not run a second reviewer or establish independent approval.
:::

## Where in-toto and SLSA fit

Atomic describes activity around a source change. [SLSA build provenance](https://slsa.dev/spec/v1.2/provenance) describes how a builder produced an artifact. Keep both records and the identifier that connects them.

Atomic's optional [DSSE](https://github.com/dsse-lf/dsse) envelope carries the payload type `application/vnd.atomic.provenance-export.v1+json`. The payload follows Atomic's export schema. It is neither an [in-toto Statement](https://in-toto.io/) nor a SLSA build provenance attestation.

<details>
<summary>Standards and implementation references</summary>

| Mechanism | How Atomic uses it |
| --- | --- |
| [RFC 8785](https://www.rfc-editor.org/rfc/rfc8785) and [RFC 7493](https://www.rfc-editor.org/rfc/rfc7493) | [Canonical JSON and input checks](https://github.com/atomicdotdev/atomic/blob/dev/atomic-canonical/src/jcs.rs) give structured records a consistent representation. Atomic's input profile adds integer and depth limits. |
| BLAKE3 and Ed25519 | [Content hashes](https://github.com/atomicdotdev/atomic/blob/dev/atomic-canonical/src/hash.rs) identify records. [Change signatures](https://github.com/atomicdotdev/atomic/blob/dev/atomic-core/src/change/signing.rs) cover the change hash in a change-specific signing context. |
| [W3C Data Integrity](https://www.w3.org/TR/vc-data-integrity/) | [Structured proofs](https://github.com/atomicdotdev/atomic/blob/dev/atomic-canonical/src/proof.rs) use `eddsa-jcs-2022` for signed records such as intents and reviews. |
| [Decentralized identifiers](https://www.w3.org/TR/did-core/) | [Signer identifiers](https://github.com/atomicdotdev/atomic/blob/dev/atomic-canonical/src/did.rs) can represent the same key as `did:atomic` or `did:key`. [Delegations](https://github.com/atomicdotdev/atomic/blob/dev/atomic-canonical/src/delegation.rs) associate agent keys with grants. |

</details>

<details>
<summary>Conformance tests and CI references</summary>

The [CI workflow](https://github.com/atomicdotdev/atomic/blob/dev/.github/workflows/ci.yml) includes canonicalization tests and a conformance job that replays the [agent evidence vectors](https://github.com/probityai/agent-evidence-vectors). The replay checks JSON admission and canonical bytes. It doesn't evaluate whether an agent's claims are true.

To replay the published fixture from the Atomic source repository, use an unused destination for the suite.

```bash
git clone --depth 1 --branch v0.25.0 https://github.com/probityai/agent-evidence-vectors /tmp/aev
AEV_SUITE=/tmp/aev/vectors-ai-agent-action \
  cargo test -p atomic-canonical --test conformance_corpus -- --ignored
```

The [test harness](https://github.com/atomicdotdev/atomic/blob/dev/atomic-canonical/tests/conformance_corpus.rs) documents a depth-counting difference for one accepting vector. Additional implementation work covers [evidence replay](https://github.com/atomicdotdev/atomic/pull/234), [checker installation](https://github.com/atomicdotdev/atomic/pull/284), [DSSE export](https://github.com/atomicdotdev/atomic/pull/235), and [delegation verification](https://github.com/atomicdotdev/atomic/pull/236).

</details>

## Keep the review trail

Retain the full change identifier, the [review decision](/guides/publish-evaluated-review), the build's source reference, and the output digest together. For the Hint button, that gives the next reviewer a way to trace the downloaded package back to the exact version they evaluated.

See [How to Build an Audit Trail for AI-Generated Code](/guides/audit-trail-for-ai-generated-code) for a team workflow.
