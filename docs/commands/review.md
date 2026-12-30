---
sidebar_position: 29
title: review
description: "Review recorded changes, intents, turns, and views with local audits, acceptance-criterion context, and semantic blast-radius evidence."
---

import {CommandReference} from '@site/src/components/PatchStory/CommandReference';

# atomic review

Review the recorded shape of a change or view: its audit findings, intent and
acceptance-criterion context, metrics, and statically resolved consumers.

<CommandReference name="review" />

## Synopsis

```bash
atomic review [OPTIONS]
atomic review --change <HASH> [--json | --html | --details]
atomic review --turn <SESSION:TURN> [OPTIONS]
atomic review --intent <ID> [OPTIONS]
atomic review --view <NAME> [OPTIONS]
atomic review --from <SOURCE_VIEW> --to <TARGET_VIEW> [OPTIONS]
atomic review publish --source <INTENT> [--change <CHANGE>] [--dry-run] [--json]
atomic review publish <REVIEW> --approve [--identity <IDENTITY>]
atomic review publish inspect
```

## Local review and signed publication are different operations

Use `atomic review` to inspect evidence for a change, turn, intent, or view comparison. Use `atomic review publish --source` to open a review for one source intent. Approval is explicit and separate from recording, insertion, and push.

See [the caller walkthrough](/guides/review-the-shape-not-the-diff) and [the approval scenario](/guides/publish-evaluated-review).

## Select the review scope

Choose one selector. With no selector, Atomic uses unambiguous current-session
governing-intent context when available, otherwise the latest recorded change.
The default never silently expands to a whole-view audit.

| Option | Recorded scope |
|---|---|
| `--change <HASH>` | One authored change, using a full hash or unambiguous Base32 prefix and its recorded before/after source |
| `--turn <SESSION:TURN>` | Exactly one ledger turn; pending or unrecorded work is reported as pending, not fabricated source |
| `--intent <ID>` | Changes with an actual recorded governing declaration for this intent; creating an intent or assigning its view is not itself such a declaration |
| `--view <NAME>` | The entire current recorded effective state of one exact named view, including inherited files; not every historical patch |
| `--from <VIEW>` | The proposed **source** view, usually a draft; requires `--to` |
| `--to <VIEW>` | The **destination/base** view, usually shared; requires `--from` |

`--change`, `--turn`, `--intent`, `--view`, and the `--from`/`--to` pair are mutually
exclusive. Unknown views fail rather than falling back to the active view. Empty
views and self-comparisons are valid.

For a draft proposed for a shared view, review in this direction:

```bash
# Source -> destination, matching a pull request and the insertion direction.
atomic review --from feature-shipping --to dev --html

# Inspect the actual promotion set separately.
atomic insert preview feature-shipping --to dev
```

The comparison measures **target before / source after**. The v5 JSON makes both
roles explicit with `from`/`to` and `before`/`after` pins. It pins both named effective states without switching the working
copy, reading dirty/staged/untracked code, or replaying intermediate patches.
It is a comparison of the supplied endpoints, not a simulated insertion result.
Inspect the insertion preview separately for the actual promotion set and dependencies.

## Local review options

| Option | Description |
|---|---|
| `--json` | Emit the complete canonical report as JSON. Conflicts with `--html` |
| `--html` | Generate a self-contained offline viewer and open it in the default browser unless `--no-open` is supplied. Conflicts with `--json` and `--details` |
| `--no-open` | Requires `--html`. Do not launch a browser; write HTML to standard output when no output file is specified |
| `-o, --output <FILE>` | Requires `--html`. Write the report to this file |
| `--details` | Expand the terminal report with the worklist, intent text, diffs, and detailed observations; not an HTML option |
| `--findings <FILE>` | Import exact-scope reviewer findings, explicit criterion judgments, and an optional risk assessment. The `atomic.review-findings.v1` envelope must match the report's `graph.scope`; stale, foreign, or unevidenced inputs are rejected. Input is bounded to 1 MiB / 500 supplied findings; oversize inputs are refused, not truncated |
| `--risk-profile <FILE>` | Override the versioned local risk thresholds with a valid JSON profile. The expanded profile and rule references remain inspectable; a profile cannot downgrade established findings. Input is bounded to 64 KiB |
| `-v, --verbose` | Emit additional diagnostics |
| `--no-color` | Disable ANSI color |
| `-h, --help` | Print help for this command or subcommand |
| `-V, --version` | Print the CLI version |

`--view` and `--from`/`--to` reject `--findings` and `--risk-profile`, which are
change-review inputs. Local review flags cannot be mixed with the `publish`
subcommand; place publication flags after `publish`.

### Examples

```bash
# Terminal review, then the same recorded change in the browser.
atomic review --change <HASH>
atomic review --change <HASH> --html

# Complete structured report or expanded terminal evidence.
atomic review --change <HASH> --json
atomic review --change <HASH> --details

# Select a recorded turn or governing intent explicitly.
atomic review --turn <SESSION>:<TURN> --json
atomic review --intent <INTENT_ID> --html

# A single recorded view has current values, not invented before values.
atomic review --view feature-shipping --html

# Compare two complete recorded states.
atomic review --from feature-shipping --to dev --json

# Headless file export; no browser is launched.
REPORT_DIR=$(mktemp -d "${TMPDIR:-/tmp}/atomic-review.XXXXXX")
atomic review --from feature-shipping --to dev \
  --html --no-open --output "$REPORT_DIR/shipping-review.html"

# Without --output, --no-open emits the HTML document to stdout.
atomic review --change <HASH> --html --no-open > "$REPORT_DIR/change-review.html"

# Change-review inputs authored against this exact report scope.
atomic review --change <HASH> --findings findings.json --html
atomic review --change <HASH> --risk-profile team-risk.json --json
```

Treat exported reports as source-bearing artifacts. Keep sensitive reports
private and outside tracked source, or add an appropriate ignore rule.

## Read the shape of the work

The HTML opens on **Summary**, which owns the report-wide counts, before/after
pins, file comparison, all-card coverage tables, conformance context, and risk
estimate. Detail tabs start with selected evidence instead of repeating that
overview above every file.

| Section | Inspect |
|---|---|
| **Anti-slop** | Local structural observations with rule definitions, source evidence, corrections, and metrics. Paired observations are `new`, `existing`, `resolved`, `changed`, or `unknown` |
| **Conformance** | Intents explicitly assigned to the reviewed view—**From/source** for comparisons—with acceptance criteria grouped under intent keys/titles. View assignment does not require a change-plan link and is not proof of governing ownership or acceptance |
| **Blast radius** | Changed functions, statically bound callers/callees, supported declaration/access/argument-count checks, and the rule-based review-risk estimate |

Conformance retains intents without criteria and supports intent-title, ID,
criterion, and related F-number search. Recorded definitions are preferred;
unrecorded vault definitions are labelled current context and source-hashed.
Actual change-linked context outside the source's assignment is labelled
separately. Author completion claims do not become independent acceptance verdicts.

Renames use recorded file identity, not filename similarity. Numeric deltas
require comparable measurements; unavailable values are not zeroes. Static
call-contract checks do not prove compiler-resolved types, runtime behavior,
security, or executed-test coverage. Run the appropriate tests yourself.

Every detected numbered finding in JSON is available in HTML, including beyond
F100. Source-text export has separate explicit budgets; an unavailable source
pane never removes its finding or evidence. The viewer loads no remote assets,
fonts, analytics, or model calls. Downloaded JSON preserves the original numeric
precision. Existing exported HTML is immutable: regenerate it after a CLI update
or a change to the reviewed scope.

### JSON entry points

- `graph.findings`: numbered findings and their evidence; paired findings may include lifecycle metadata.
- `graph.criteria`: report-local criterion assessments, including explicit unknowns.
- `graph.risk`: risk model, static impact, findings, and coverage limitations.
- `view_snapshot.analysis`: a single view's local audit/metric results, with no historical before baseline.
- `view_snapshot.conformance`: that view's explicit intent catalogue and criterion context.
- `view_comparison.files`: identity-paired files, states, source references, local audits, and before/after measurements.
- `view_comparison.conformance`: source-view intent scope, declarations, and separately retained membership/governance context.

## `review publish` — intent review and approval {#publication}

Run the preview on the view containing the work. Use the source intent key to open the review and the returned review key for approval.

| Option | Purpose |
| --- | --- |
| `--source INTENT` | Select the source criteria. The review uses a single unambiguous governing change on the active view when available, otherwise the recorded view snapshot. |
| `--change CHANGE` | Select one recorded change with unambiguous governance for the source intent. |
| `--findings FILE` | Supply observations prepared for the exact subject. |
| `--dry-run --json` | Inspect the proposed scope and criterion judgments before storing the review. |
| `--approve` | Sign the judgments and complete the named review and its source intent. |
| `--identity IDENTITY` | Select an existing local signing identity. |
| `--accept-finding FINDING=RATIONALE` | Explicitly accept one high or critical finding with a reason. Repeat for each authorized exception. |
| `--fresh` | Start a new review for a signed, completed source after recorded content changes invalidate the earlier coverage. |
| `--reopen INTENT` | Reopen an unsigned completed review or source. Verified signed approvals are protected. |
| `--cancel JOB` | Clean up a retained job from the former agent publisher. |

### Inspect retained approvals

```bash
atomic review publish inspect
```

Check signatures and applicability against the current recorded work. Earlier artifacts remain available for inspection. The [approval walkthrough](/guides/publish-evaluated-review) covers the handoff from inspection to recording.

## See also

- [Review the shape, not the diff](/guides/review-the-shape-not-the-diff) — make, inspect, repair, and promote a sample change.
- [Evaluate and publish a review](/guides/publish-evaluated-review) — preview the source intent, inspect findings, and sign an approval.
- [view](view.md) — draft and shared perspectives.
- [insert](insert.md) — previewing and inserting the actual promotion set.
- [intent](intent.md) — scope assignments, acceptance evidence, and signatures.
- [provenance](provenance.md) — signed provenance projections, distinct from review approval.
