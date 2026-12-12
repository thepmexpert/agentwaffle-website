# Portable Agent Packs — user guide

*Note: this guide documents an agreed architecture. The `waffle pack …`
commands and the `pack/` modules shipped in `src/waffle_os/cli.py`
(`validate | import | export | diff`); if command flags differ slightly from
what is described here, the implementation is authoritative.*

A **Portable Pack** is a single folder that bundles one agent — a whole domain
specialist — including its skills, tools, policies, routines, identity, and
tests.

Packs are **pack-manifest-first**: `pack.yaml` is the canonical root of the
bundle. Everything else is discovered from it.

Standards positioning:

| Concern | Format | Status in a pack |
|---|---|---|
| Capabilities | Agent Skills (`SKILL.md`) | Canonical |
| Tools / data connectivity | MCP | Canonical |
| Agent descriptor | OA (`agent.oa.yaml`) | Generated projection |
| Agent-to-agent | A2A / ACP (`a2a.card.json`) | Generated projection |

Waffle-specific behaviour (routing, approvals, routines, handoffs) is carried in
a single reserved `x-waffle` extension namespace — the same lossless-extension
pattern used by the [OKF adapter](okf-adapter.md).

---

## Commands

```bash
waffle pack validate <path>                     # check a pack without touching anything
waffle pack import   <path>                     # install a pack into this waffle-os
waffle pack export   --agent <id> [--output DIR]  # build a pack from a local agent
waffle pack diff     <path>                     # compare a pack against what is installed
```

| Command | Writes? | Notes |
|---|---|---|
| `validate` | No | Read-only. Schema, checksums, and standards conformance. |
| `diff` | No | Read-only. Shows what an import *would* change. |
| `import` | Yes | Writes **only** to `plugins/<pack-id>/` and `config/routing.d/<pack-id>.yaml`. |
| `export` | Yes (output dir) | Deterministic and byte-stable: same agent in, byte-identical pack out. |

---

## Pack folder layout

```
legal-secretary/
  pack.yaml                       # canonical manifest (pack id, version, contents)
  pack.lock                       # checksum lockfile for every shipped file
  agents/
    legal-secretary.md            # agent identity, persona, scope
  skills/
    contract-review/SKILL.md
    filing-deadlines/SKILL.md
  tools/
    mcp.servers.json              # MCP server declarations
    local.tools.json              # local tool definitions
  handoffs/
    handoffs.yaml                 # HandoffEnvelope contracts to other specialists
  judgments/
    <agent-id>.judgments.yaml     # typed decision questions (routing, urgency, escalation)
  policies/
    routing.yaml                  # when this agent should receive work
    approvals.yaml                # deterministic human-in-the-loop gates
    permissions.yaml              # what the agent may read/write/call
    security.yaml                 # write roots, redaction, egress constraints
  routines/
    schedulers.yaml               # time-triggered work
    watchers.yaml                 # condition-triggered work
  assets/
    templates/                    # letter/contract templates the skills use
  tests/
    test_pack.yaml                # behavioural checks run by `waffle pack validate`
  secrets.schema.yaml             # names + descriptions of required secrets (never values)
  agent-associations.yaml         # optional: additively grant skills to host agents
  adapters/
    agent.oa.yaml                 # generated OA projection
    a2a.card.json                 # generated A2A/ACP card
```

## Purpose of each folder/file

| Path | Purpose | Standard | Authoritative |
|---|---|---|---|
| `pack.yaml` | Canonical manifest: id, version, contents, `x-waffle` overlays | waffle | Yes |
| `pack.lock` | Checksums for every shipped file; makes import verifiable | waffle | Yes |
| `agents/*.md` | Agent identity, persona, scope | waffle agent manifest | Yes |
| `skills/**/SKILL.md` | The specialist's capabilities | Agent Skills | Yes |
| `tools/mcp.servers.json` | Tool/data connectivity | MCP | Yes |
| `tools/local.tools.json` | In-process tool definitions | waffle | Yes |
| `handoffs/handoffs.yaml` | Cross-agent handoff contracts | waffle (`x-waffle`) | Yes |
| `judgments/*.judgments.yaml` | Typed decision questions (choice/score/noul) for routing, urgency, escalation | waffle (`x-waffle`) | Yes |
| `policies/routing.yaml` | Dynamic routing rules | waffle (`x-waffle`) | Yes |
| `policies/approvals.yaml` | Deterministic approval gates | waffle (`x-waffle`) | Yes |
| `policies/permissions.yaml` | Capability grants and limits | waffle (`x-waffle`) | Yes |
| `policies/security.yaml` | Write roots, redaction, egress | waffle (`x-waffle`) | Yes |
| `routines/schedulers.yaml` | Time-triggered proactive work | waffle (`x-waffle`) | Yes |
| `routines/watchers.yaml` | Condition-triggered proactive work | waffle (`x-waffle`) | Yes |
| `assets/**` | Templates and static files skills reference | — | Yes |
| `tests/test_pack.yaml` | Behavioural checks for the pack | waffle | Yes |
| `secrets.schema.yaml` | Required secret **names** and descriptions | waffle | Yes |
| `agent-associations.yaml` | Additive skill grants for agents the pack does **not** own | waffle | Yes |
| `adapters/agent.oa.yaml` | Interop descriptor | OA | No — generated |
| `adapters/a2a.card.json` | Interop card | A2A / ACP | No — generated |

Regenerating the two files under `adapters/` from the authoritative sources must
always reproduce them byte-for-byte.

---

## Extending a host agent — `agent-associations.yaml`

A pack can *add capabilities to an agent it does not own*. That is how the
optional `packs/human-resources/` pack keeps the extended HR skills attached to
the vault's own `hr_professional`: it ships the skills, and an
`agent-associations.yaml` block grants them to that existing agent.

```yaml
# packs/human-resources/agent-associations.yaml
associations:
  hr_professional:
    secondary:
      - offboarding_checklist
      - performance_review_drafting
```

Why this exists — and why neither obvious alternative works:

- **Shipping an `agents/<id>.agent.yaml` would replace the host agent.** A
  plugin agent with the same id overwrites the core manifest wholesale, so
  `hr_metrics_reporting` and the other core skills would silently disappear
  from the allowlist.
- **A pack agent cannot list host skills.** `waffle pack validate` rejects a
  pack agent that references a skill the pack does not ship
  (`_cross_check_skill_refs`), so the pack cannot restate the core allowlist
  either.
- **Editing the base manifest would break a default vault.** The base vault has
  no pack skills, so referencing them there fails `waffle validate`.

Behavior:

- Grants are **additive** and applied at load time, after both core and plugin
  agents are discovered. Nothing in the host manifest changes.
- Grants are **pack-scoped**: the importer writes them to
  `plugins/<pack-id>/associations/agents.yaml`, so they are pinned by
  `pack.lock` and disappear when the pack directory is deleted.
- `primary` and `secondary` are the only allowed buckets — a pack may add
  reach, never take a skill away (`excluded` is rejected).
- Every granted id must resolve to a skill in the pack **or** the host vault.
  An unknown id is skipped with a diagnostic while the agent's other valid
  grants still apply, so one stale id cannot take the vault down.
- A bucket that is present but not a list (`secondary: false`), or a list
  holding a non-string id (`[null, x]`), is a hard validation error. A repeated
  mapping key is rejected too, instead of silently keeping the last block.
- An agent with an empty `primary`+`secondary` already reaches every skill
  (that pair means "any" to the execution gate). Granting there would narrow
  its reach, so the loader skips it with a diagnostic.

---

## Judgments — typed decisions a pack declares

*Added 2026-09-27 (typed-decision seam, decision #3). The runtime consumption
seam is flag-gated and default-off — see [judgments-seam.md](judgments-seam.md).*

Policies declare what an agent **may** do. Judgments declare how inbound events
should be **classified**: which area a request belongs to, how urgent it is,
and whether acting needs a human. Packs that ship `judgments/` are
self-describing to any System One ("judgment model") backend; packs that omit
the folder keep working exactly as before.

One file per agent: `judgments/<agent-id>.judgments.yaml`, listed in
`pack.yaml` under `judgments:` (same pattern as `skills:`).

```yaml
version: 1
agent: legal-secretary          # must equal the agent manifest id
judgments:
  - id: route-area              # kebab-case, code-only identifier
    type: choice                # choice | score | noul
    description: >-             # full human meaning; becomes the question
      Which kind of legal work does this inbound event need?
    criteria:                   # choice only: option -> concrete description
      contract-review: "Reviewing or drafting contract/commercial documents"
      filing: "Statutory filings and deadline-driven submissions"
    none_option: true           # include whenever nothing may fit
  - id: urgency
    type: score
    description: >-
      How soon must this event be handled?
    levels:                     # 2-10, concrete, self-standing, ordered
      - "Routine: can wait three or more business days without harm"
      - "Same-day: expected response before end of the next business day"
      - "Escalation: statutory clock running; handle immediately"
  - id: requires-approval
    type: noul
    description: >-
      Would acting without human approval create a binding obligation,
      spend money, or disclose personal data?
thresholds:                     # optional hints; runtime policy owns final values
  urgency-route-now: 2
  requires-approval-escalate: 0.6
```

Authoring standards (validated):

- **One narrow judgment per question.** "Is this a good lead?" is many
  judgments pretending to be one — decompose it.
- Criteria and levels must **describe concrete situations that stand on their
  own**. The validator's banned-marketing-words rule applies.
- Every choice that can legitimately match nothing gets `none_option: true`.
- Always include `urgency`; include `requires-approval` whenever the agent can
  take consequential actions.
- Judgment ids are code-only identifiers — all meaning lives in
  `description`, `criteria`, and `levels`.

Companions shipped with the judgments:

- `tests/fixtures/judgments/cases.yaml` — 10–20 labeled cases pinning intended
  classifications (every choice option covered, both score ends covered,
  synthetic personal data only).
- `tests/fixtures/judgments/qa.yaml` — semantic QA check definitions
  (scaffold detection, section distinctness, description quality, keyword
  collisions) executed by the consumer's pipeline. Definitions are artifacts;
  running them against an external provider requires explicit configuration.

Runtime behavior when the seam is enabled: judgments only **re-rank candidates
the deterministic engines already shortlisted** — routing scores, rules, and
approval gates stay in code, and any judgment failure leaves the outcome
untouched.

---

## Importing a pack

1. **Validate first.** `waffle pack validate ./legal-secretary` — read-only;
   checks the manifest schema, `pack.lock` checksums, skill frontmatter, MCP
   declarations, and the pack's own `tests/`.
2. **Preview.** `waffle pack diff ./legal-secretary` shows exactly what the
   import would add or change.
3. **Import.** `waffle pack import ./legal-secretary` materialises the pack into
   `plugins/<pack-id>/`, mirroring the native vault layout (`skills/`, `agents/`,
   `tools/`, `policies/`, `routines/`, `assets/`). Nothing is sprayed into the
   global vault — a pack is always inspectable as one directory.
4. **Routing.** Routing rules land in `config/routing.d/<pack-id>.yaml`, a
   dedicated drop-in file. Your hand-written `config/routing.yaml` is never
   rewritten.
5. **Provenance.** `plugins/<pack-id>/plugin.json` records source, pack version,
   and import time; `pack.lock` is copied alongside so every installed file
   remains checksum-verifiable.
6. **Secrets.** Import writes **commented placeholders only** into `.env.local`
   from `secrets.schema.yaml`. No secret value is ever contained in, or written
   by, a pack.

## Exporting a pack

```bash
waffle pack export --agent legal-secretary --output ./dist
```

Collects the agent manifest, its skills, tool declarations, policies, routines,
and assets; regenerates the OA and A2A projections under `adapters/`; and writes
`pack.lock`. Export is pure and deterministic: identical input produces
byte-identical output, so packs diff cleanly in version control.

## Diffing a pack

```bash
waffle pack diff ./legal-secretary
```

Read-only comparison of a pack folder against what is currently installed under
`plugins/<pack-id>/`. Use it to preview an upgrade, or to audit whether an
installed pack has drifted from the folder it came from.

---

## Using the agent once imported

1. **Reach it where you work.** The specialist is addressable from Slack,
   Microsoft Teams, Paperclip, and Claude Cowork, like any native agent.
2. **Routing sends it work.** Requests matching `config/routing.d/<pack-id>.yaml`
   are dispatched to the specialist automatically — you don't name it every time.
3. **Skills run on demand.** The agent selects the right `SKILL.md` for the task.
4. **Approvals and permissions apply.** The pack's gates are enforced
   deterministically by the runtime, not left to model discretion.
5. **Routines make it proactive.** Schedulers and watchers from the pack run on
   their own once imported.
6. **Handoffs coordinate specialists.** Work passes between agents as a
   `HandoffEnvelope` using the shared status vocabulary, so a pack's agent can
   hand off to — and receive from — agents it has never met.

## Fill in required secrets

`secrets.schema.yaml` lists the secret **names** a pack needs (for example an
MCP server's API token) with a description of each. After import:

1. Open `.env.local` and find the commented placeholders written by the import.
2. Uncomment each one and supply the value.
3. Re-run `waffle pack validate ./legal-secretary` (or `waffle validate`) to
   confirm nothing required is still missing.

Never commit `.env.local`, and never put a secret value inside a pack.

## Removing a pack

Because an import touches exactly two locations, removal is two deletions:

```bash
rm -rf plugins/<pack-id>/
rm -f  config/routing.d/<pack-id>.yaml
```

Both are what `waffle pack diff` already treats as the pack's footprint, and
additive grants (`associations/`) live inside `plugins/<pack-id>/` — so deleting
the plugin directory is enough to fully revoke them.

A dedicated pack-uninstall command is a planned follow-up. Note that the
existing `waffle uninstall` removes an *installation target* and never touches
the vault, so it will not remove an imported pack.
