# How to Create a Waffle-OS Compliant Agent Pack

> **Status.** The component formats described here — skills, agents, rules,
> watchers, schedulers, tools, plugin manifests — are **current and stable**:
> they are the formats loaded and validated by the engines in
> `src/waffle_os/` today, and every field name below is taken from
> `src/waffle_os/contracts/models.py`. The packaging *CLI* (`waffle pack new`,
> `waffle pack validate`, `waffle pack publish`) is **agreed and in progress**;
> until it ships, author packs by hand and validate them with
> `waffle --root . validate` against a vault that contains the pack, or by
> dropping the pack under `plugins/<pack-id>/`. Where a *packaging* surface is
> agreed but not yet on disk (`pack.yaml`, `pack.lock`, `handoffs/`,
> `config/routing.d/<pack-id>.yaml`), this guide marks it **[packaging,
> in progress]**; if the CLI lands with different command names, update the
> command references only — the file specs remain valid.

## 0. Derived design principles

These principles are not aspirational: each one is enforced somewhere in the
codebase, and every rule later in this guide follows from one of them.

1. **Manifest-first.** A pack is defined by its manifest
   (`PluginManifest`, on disk `plugin.json`) plus per-component front-matter.
   Nothing is discovered by convention alone — an unlisted or unparseable
   component is a diagnostic, not a silent success
   (`src/waffle_os/plugins/`).
2. **Standards for capability, waffle-native for governance.** Capability
   surfaces reuse open standards (MCP for remote tools, JSON Schema for tool
   I/O, OKF for knowledge interchange). Governance — routing, approvals,
   permissions, risk — stays in waffle-native contracts, because that is
   where the safety semantics live.
3. **Every component is a validated Pydantic contract.** Skills validate as
   `SkillDefinition`, agents as `AgentManifest`, rules as `Rule`, watchers as
   `WatcherDefinition`, scheduler jobs as `SchedulerJobDefinition`, tools as
   `ToolDefinition`. If it does not validate, it does not load.
4. **Derived files are never authoritative.** Hermes exports, OKF bundles and
   other adapter output are generated from the canonical vault and are
   regenerable at any time. Never hand-edit them, and never treat them as the
   source of a pack.
5. **Safe-by-default governance.** `automation_level` defaults to
   `suggest_only` and `risk_level` to `low`; anything that leaves the
   organisation or affects an individual person must be approval-gated.
   Absence of approval never commits.
6. **Secrets are never embedded.** Packs declare the secrets they need by
   name and provider URL only; values live in the host's secret store, and an
   import writes commented placeholders into `.env.local` at most.
7. **A single `x-waffle` extension namespace.** When a pack must carry
   waffle-native data inside an otherwise-standard artifact (an Open Agent
   Spec projection, an MCP server entry, a JSON Schema), put it under one
   reserved `x-waffle` key — the same technique that makes the OKF round trip
   lossless — rather than scattering custom fields.
8. **Plugin-contained install.** A pack imports into `plugins/<pack-id>/`,
   mirroring the native vault layout; routing is the one tracked overlay
   (`config/routing.d/<pack-id>.yaml` **[packaging, in progress]**). Nothing
   sprays into global vault folders, so uninstall is a directory removal plus
   one overlay file.

## 1. Purpose

### 1.1 What Waffle-OS is

Waffle-OS is an AI-native orchestration framework for professional work. The
system of record is a **vault**: a directory of Markdown and YAML files that
define what the system knows and is allowed to do. Nothing important lives in a
database or a prompt string — it lives in reviewable files.

The vault has five component types, each with its own directory:

| Directory | Component | Answers |
|---|---|---|
| `skills/<domain>/` | Skills | *How* a unit of professional work is done |
| `agents/` | Agents | *Who* does it, with what persona and permissions |
| `rules/` | Rules | *What is allowed*, deterministically |
| `watchers/` | Watchers | *What changed* that should wake the system up |
| `schedulers/` | Scheduler jobs | *What runs on a calendar* |

Around the vault sits the **Coordinator**, an eight-phase runtime: ingestion →
routing → triage → resolution → execution → approval → output →
post-processing. Inbound events (a message, a file change, a cron tick) are
normalised, routed to an agent, matched to skills, executed against a token
budget, gated by the Rules Engine, and recorded on an append-only event bus.

This is the **two-tier model** (`docs/two-tier-model.md`): Tier 1 is portable
professional expertise in Markdown; Tier 2 is the governed Python runtime that
executes it safely. The practical consequence for a pack author is that
capability and governance are written in the same place, in the same style.

### 1.2 What an agent pack is

An **agent pack** is a single, versioned, portable folder bundling one domain
specialist and everything it needs to run under governance. A pack **is**: one
persona, its skills, its tool declarations, its routing/approval/permission
policies, its routines, its handoff intents, and its secret *shapes*. A pack is
**not**: application code, tool handler implementations, live credentials,
memory content, or a runtime.

### 1.3 Why this shape

Packaging a specialist this way solves three problems:

- **Portability.** One folder moves a whole specialist between vaults and, via
  adapters, to skill hosts (Hermes, OKF consumers).
- **Governance travels with capability.** Unlike a bare prompt or a loose
  skills folder, a pack carries its own approval gates, permissions, and
  routing, so the specialist behaves the same — and safely — wherever it lands.
- **Reversibility.** Plugin-contained install plus a `pack.lock` checksum
  manifest makes the pack auditable, diffable, and cleanly removable.

**Why manifest-first matters:** an agent contract alone cannot express a scored
routing policy, a deterministic `Rule`, a cron scheduler, or a hash-based
watcher. Making the manifest the root lets standard artifacts stay standard
while waffle-native governance lives in sidecars.

The rest of the guide is the build order (§3), the tree (§4), the field-level
file specs (§5), authoring guidance (§6–§10), the acceptance gate (§11), a
worked example (§12), and copy-ready templates (§15).

## 2. Audience

- **Domain authors** encoding professional expertise into skills — follow the
  numbered workflow and copy the §15 skeletons.
- **Platform engineers** packaging and installing packs into a vault.
- **AI agents** writing packs to the filesystem — treat §13 as an execution
  contract and §5 as the field-level source of truth.
- **Reviewers standardising pack quality** — use §11 as the acceptance gate in
  review or CI.

No prior knowledge of waffle internals is assumed: every model field is defined
inline. Background reading, if wanted: `docs/two-tier-model.md`.

## 3. Pack creation workflow

Thirteen stages, in order. Do not skip ahead: later stages depend on decisions
frozen in earlier ones.

1. **Define the persona.** One professional role, one domain. Write the
   identity, behavioural guidelines, and non-goals in prose before writing any
   YAML.
2. **Enumerate responsibilities.** List what a competent human in this role
   actually does, in their vocabulary. This list becomes the skill catalogue.
3. **Declare non-goals.** What the agent must *not* decide or send. This list
   becomes the approval and permission policy.
4. **Choose the domain and ids.** Pick one `domain` string (`hr`, `project`,
   `service`, `finance`, …) used consistently across every component.
5. **Draft the skill catalogue.** One skill per distinguishable unit of work
   (§7). Name each with a verb-object id.
6. **Classify risk and automation per skill.** Assign `risk_level` and
   `automation_level` from the real-world consequence of being wrong.
7. **Write the skills.** Front-matter plus the required sections (§5.3).
8. **Write the agent manifest.** Primary/secondary/excluded skills,
   permissions, memory scopes, collaborators.
9. **Map routines and watchers.** Recurring work → schedulers; reactive work →
   watchers (§8).
10. **Declare tools.** Local tools and MCP servers with JSON Schema I/O and
    risk classification.
11. **Write governance.** Routing, approvals, permissions, security, and the
    secrets schema (§9).
12. **Declare handoff intents and write tests.** Name where this specialist
    produces work for another (§5.12), then add fixtures that assert the pack
    loads and that the governance gates actually fire.
13. **Validate and check export readiness.** Run the §11 checklist and
    `waffle --root . validate` until the diagnostics list is empty; confirm
    `contract_version`, a regenerated `pack.lock`, no secret values, and
    Hermes-valid `hermes_description` on every skill and agent.

## 4. Canonical folder structure

```
hr-professional/
  pack.yaml                          # CANONICAL ROOT: id, name, version, contract_version, domains
  pack.lock                          # sha256 manifest of every contributed file (derived)
  plugin.json                        # validated PluginManifest (generated)
  README.md
  agents/
    hr-professional.agent.yaml       # AgentManifest
  skills/
    leave-request-administration/
      SKILL.md                       # SkillDefinition (front-matter + sections)
      assets/
        leave-designation-letter.md
    hr-metrics-reporting/
      SKILL.md
  tools/
    mcp.servers.json                 # external tools via MCP (canonical)
    local.tools.json                 # local tool DECLARATIONS only (handlers not portable)
  policies/
    routing.yaml                     # scored routing policies -> config/routing.d/<pack-id>.yaml
    approvals.yaml                   # Rule list, scope: approval
    permissions.yaml                 # channels, data sources, tools
    security.yaml                    # Rule list, scope: coordinator
  routines/
    schedulers/
      weekly-headcount-report.md     # SchedulerJobDefinition
    watchers/
      compliance-calendar-watcher.md # WatcherDefinition
  handoffs/
    headcount-report-ready.yaml      # handoff intent metadata (semantics only)
  judgments/
    hr-professional.judgments.yaml   # typed decision questions (routing, urgency, escalation)
  secrets.schema.yaml                # secret NAMES + provider URLs, never values
  agent-associations.yaml            # optional: additive skill grants to host agents
  tests/
    test_pack_loads.py
    fixtures/                        # golden-trajectory fixtures
  assets/
    templates/
  adapters/                          # DERIVED, non-authoritative projections
    hermes/
    okf/
    agent.oa.yaml                    # Open Agent Spec export (never canonical)
```

| Path | Contains | Standard | Authoritative? |
|---|---|---|---|
| `pack.yaml` | Pack identity + contract gate | waffle-native | Yes (exchange root) |
| `pack.lock` | Per-file sha256 manifest | waffle-native | Derived |
| `plugin.json` | `PluginManifest` the loader reads | waffle-native | Generated from `pack.yaml` |
| `agents/` | The agent contract (`AgentManifest`) | OA-shaped + `x-waffle` | Yes |
| `skills/` | `SKILL.md` capability bundles (`SkillDefinition`) | Agent Skills | Yes |
| `tools/mcp.servers.json` | External MCP tools | MCP | Yes |
| `tools/local.tools.json` | Local tool *declarations* | waffle-native (MCP-shaped) | Declaration only |
| `handoffs/` | Emitted/consumed handoff intents | waffle semantics | Yes |
| `judgments/` | Typed decision questions (choice/score/noul) driving routing, urgency, escalation | waffle-native — spec: `portable-packs-guide.md` §Judgments | Yes |
| `policies/` | Routing, approvals, permissions, security | waffle-native | Yes |
| `routines/` | Schedulers and watchers | waffle-native | Yes |
| `assets/` | Reference files | Agent Skills bundle | Support |
| `tests/` | Golden trajectories | waffle-native | Non-authoritative |
| `secrets.schema.yaml` | Secret names + provider URLs | waffle-native | Shape only |
| `agent-associations.yaml` | Additive skill grants for agents the pack does not own | waffle-native — spec: `portable-packs-guide.md` §Extending a host agent | Yes |
| `adapters/` | Hermes / OKF / OA projections | Hermes, OKF, OA | Derived (regenerated) |

Rules for the tree:

- Directory names are **kebab-case**; component ids inside front-matter are
  **snake_case**. This mirrors the core vault (`skills/human-resources/
  leave-request-administration.md` declares `id: leave_request_administration`).
- `adapters/` is derived output. It may be deleted and regenerated at any
  time; nothing may depend on its contents, and Open Agent Spec is never
  canonical.
- Anything not listed in the manifest's `components` is not part of the pack.

## 5. File-by-file specification

### 5.1 `pack.yaml` / `plugin.json`

**Purpose.** Identify the pack, gate compatibility, and enumerate components.
**Canonical vs derived.** `pack.yaml` is the human authoring surface and the
exchange root; `plugin.json` is the machine manifest validated as
`PluginManifest` and is what `PluginLoader` reads. Generate `plugin.json` from
`pack.yaml`; never let the two disagree.

Authoring extras in `pack.yaml` beyond the `PluginManifest` fields:
`contract_version` (must satisfy the target runtime's `CONTRACT_VERSION`,
currently `1.1.0`), `description`, and `provenance` (`author`, `source`,
`created_at`). The pack `id` is kebab-case and **must equal the pack folder
name**, because it becomes `plugins/<pack-id>/` on import; the `PluginManifest`
`id` in `plugin.json` is its snake_case form. A failing compatibility gate
aborts the import — it never loads partially.

| Field | Required | Type | Notes |
|---|---|---|---|
| `id` | yes | string | snake_case, globally unique, e.g. `hr_professional_pack` |
| `name` | yes | string | Human-readable |
| `version` | yes | string | Semver |
| `type` | no | string | Defaults to `skill_pack` |
| `domains` | no | list[string] | Domains the pack contributes to |
| `dependencies` | no | list[string] | Pack ids that must load first |
| `compatibility` | no | string | Contract range, defaults to `>=1.0.0`; checked against `CONTRACT_VERSION` |
| `components` | no | map[string, list[string]] | Component type → relative paths |

`components` keys recognised by the loader are `skills`, `rules`, `agents`,
`watchers`, `schedulers`. A pack whose `compatibility` does not admit the
running `CONTRACT_VERSION` is refused with a diagnostic, not loaded partially.

Common mistakes: folder name not equal to `id`; omitting `contract_version`, so
the import has nothing to gate on; a `domains` entry that no agent or skill
actually uses.

### 5.1a `pack.lock` **[packaging, in progress]**

**Purpose.** Deterministic provenance: a path-sorted list of
`{path, sha256}` for every contributed file, so an installed pack can be
diffed against its source and uninstalled with known boundaries.
**Canonical vs derived.** Derived — generated at export/import; hand-authoring
is discouraged. Validation: every listed path exists and every checksum
matches. Editing pack files without regenerating the lock shows up as drift.

### 5.2 `agents/<id>.agent.yaml`

**Purpose.** The persona and its governance envelope. Validates as
`AgentManifest`. In the core vault the equivalent file is
`agents/hr-professional.md` — front-matter identical to this YAML, with the
prose sections (`## Identity`, `## Behavioural Guidelines`, `## Non-Goals`)
below it, parsed into `sections`. An importer transforms
`agents/<id>.agent.yaml` into `plugins/<pack-id>/agents/<id>.md` front-matter;
keep the *field* shapes identical to the contract regardless of extension.

| Field | Required | Default | Notes |
|---|---|---|---|
| `id` | yes | — | snake_case, referenced by routing, schedulers, watchers |
| `name` | yes | — | Display name |
| `handle` / `exposed_handle` | no | `null` | Chat handles, when the agent is addressable |
| `domain` | yes | — | Single domain string |
| `category` | no | `general` | e.g. `people_operations` |
| `visibility` | no | `internal` | `internal` \| `public` |
| `persona` | no | `""` | Short prose character definition |
| `communication_profile` | no | `null` | e.g. `professional_concise` |
| `skills.primary` | no | `[]` | Skill ids the agent leads with |
| `skills.secondary` | no | `[]` | Skill ids it may use |
| `skills.excluded` | no | `[]` | Explicitly forbidden skill ids |
| `permissions.channels` | no | `[]` | Channel ids or `["*"]` |
| `permissions.data_sources` | no | `[]` | e.g. `[memory]` |
| `permissions.tools` | no | `[]` | Tool names it may invoke |
| `memory.memory_read` / `memory.memory_write` | no | `[]` | Named memory scopes |
| `default_automation_level` | no | `suggest_only` | `suggest_only` \| `auto_with_approval` \| `auto_if_low_risk` |
| `risk_profile` | no | `null` | Named profile |
| `model_preferences` | no | `{}` | Task → model tier, e.g. `analysis: standard` |
| `max_prompt_tokens_per_request` | no | `8000` | Base hard budget (non-scheduled user requests with file attachments may expand up to `ATTACHMENT_PROMPT_TOKEN_CAP`, 16000) |
| `collaborates_with` | no | `[]` | Other agent ids |
| `status` | no | `active` | `draft` \| `active` \| `deprecated` \| `disabled` |
| `hermes_description` | for export | — | Same ≤60-char single-sentence rule as skills; required by `waffle export hermes` |

Every id in `skills.*` must resolve to a skill in the pack or in a declared
dependency. An unresolvable skill id is a validation failure, not a warning.

`x-waffle` usage: in the canonical `agents/<id>.agent.yaml`, `permissions`,
`memory`, `model_preferences`, `default_automation_level` and `risk_profile`
are first-class fields. Only when projecting the agent into an Open Agent Spec
document under `adapters/` do they move under a single `x-waffle:` key.

ID convention that trips people up: **agent and skill ids are snake_case;
folder and file names are kebab-case.** `hr_professional` lives in
`agents/hr-professional.agent.yaml`.

**Validation.** `id`, `name`, `domain` present; `domain` is one of the pack's
`domains`; `visibility`, `default_automation_level` and `status` are valid enum
values; every `skills.*` id resolves; no id appears in both `excluded` and
`primary`/`secondary`; every tool in `permissions.tools` is declared in
`tools/*.json`; every scope a skill reads or writes appears in the agent's
`memory` block; every `collaborates_with` id is a real agent (in this pack or
the host vault); `max_prompt_tokens_per_request` ≥ the largest skill
`max_prompt_tokens`.

### 5.3 `skills/<skill-id>/SKILL.md`

**Purpose.** One unit of reusable professional work. Validates as
`SkillDefinition`: YAML front-matter plus `##` sections. The parser
(`src/waffle_os/markdown/parser.py`) lowercases section headings and replaces
spaces and hyphens with underscores, so `## When to Use` becomes the
`when_to_use` key.

**Required sections** (enforced by `SkillsEngine`): `Purpose`, `When to Use`,
`Workflow`, `Output Format`. Conventional additional sections, in this order:
`Inputs`, `Validation Rules`, `Examples`.

| Field | Required | Default | Notes |
|---|---|---|---|
| `id` | yes | — | snake_case verb-object, e.g. `leave_request_administration` |
| `name` | yes | — | Title Case display name |
| `version` | no | `1.0.0` | Semver |
| `domain` | yes | — | Must match the pack's domain |
| `category` | no | `general` | `analysis`, `governance`, `communication`, `planning`, `reporting`, `content_creation`, … |
| `capabilities` | no | `[]` | snake_case capability tokens for selection |
| `keywords` | no | `[]` | Natural-language terms users actually type |
| `triggers.event_types` | no | `[]` | `user` \| `watcher` \| `scheduler` \| `system` |
| `triggers.event_kinds` | no | `[]` | e.g. `user_request_received` |
| `inputs` | no | `[]` | List of `{name, type, required, description}` |
| `outputs` | no | `[]` | Named artefact types produced |
| `memory_read` / `memory_write` | no | `[]` | Memory scopes; intersected with the agent's scopes at run time. Keep write scopes minimal |
| `tools_required` | no | `[]` | Tool names; empty means pure reasoning |
| `lookup_rounds` | no | `0` | 0 to 3. Rounds of read-only lookups the model may make, reading each round's results, before it answers. See below |
| `lookup_tools` | no | `[]` | Read-only tools for lookups that, unlike `tools_required`, do not stop an agent without them from running the skill |
| `automation_level` | no | `suggest_only` | See §9 |
| `risk_level` | no | `low` | `low` \| `medium` \| `high` |
| `approval_profile` | no | `null` | Named approver profile |
| `model_tier` | no | `standard` | `cheap` \| `standard` \| … |
| `max_prompt_tokens` | no | `4000` | Prompt budget |
| `max_output_tokens` | no | `1000` | Output budget |
| `context_strategy` | no | `summary_only` | Prefer summaries over raw records |
| `status` | no | `active` | Lifecycle |
| `priority` | no | `100` | Lower wins in selection ties |
| `hermes_description` | for export | — | Required by the Hermes exporter: ≤60 chars, one sentence, ends with a period, no marketing words — otherwise `waffle export hermes` fails |

Naming rules: directory kebab-case, `id` snake_case, and the two must be the
same words in the same order. Content rules: the `Workflow` section is
numbered imperative steps; `Output Format` names the artefact from `outputs`
and describes its structure; `Validation Rules` state failure conditions, not
aspirations.

**Validation.** Front-matter is valid YAML and validates as `SkillDefinition`;
`id`, `name`, `domain` present; the four required sections exist; `domain`
matches the pack; every `tools_required` name is declared in `tools/*.json`;
`memory_read`/`memory_write` are a subset of the agent's scopes; every artefact
in `outputs` is named in `Output Format`; `triggers.event_types` values are
valid `EventType` members; `automation_level` does not exceed what the pack's
approval rules permit for this `risk_level`; `max_output_tokens` is large
enough for the artefact described; `hermes_description` passes the Hermes rule
above. A skill missing `id` or a required section is *skipped with a
diagnostic*, not partially loaded — silent absence from the catalogue is the
symptom to look for.

### 5.4 `tools/mcp.servers.json`

**Purpose.** Declare remote tool servers reachable over the Model Context
Protocol. Each exposed tool validates as `ToolDefinition` with
`origin: "mcp:<server>"` and the same fields as §5.5. Never inline
credentials: reference a secret name declared in `secrets.schema.yaml`.
Waffle-specific metadata goes under a single `x-waffle` key.

Validation: tool `name` unique across *both* tool files (a duplicate is a hard
failure on import); `origin` starts with `mcp:`; a tool no skill lists in
`tools_required` is dead weight — remove it or wire it up.

### 5.5 `tools/local.tools.json`

**Purpose.** Declare in-process tools. A JSON object with a `tools` list, each
entry a `ToolDefinition`. **Handler code is not portable**: this file declares
the contract, not the implementation, so a local tool needs a handler
registered in the target runtime before it works. Say so in the pack README.
Field reference:

| Field | Required | Default | Notes |
|---|---|---|---|
| `name` | yes | — | snake_case, unique across the vault |
| `description` | yes | — | One sentence, imperative |
| `input_schema` / `output_schema` | no | `{}` | JSON Schema objects |
| `domain` | no | `*` | Restrict when the tool is domain-specific |
| `category` | no | `general` | e.g. `communication`, `memory` |
| `risk_level` | no | `low` | Drives approval rules |
| `automation_level` | no | `suggest_only` | e.g. `auto_with_approval` for sends |
| `origin` | no | `local` | `local` or `mcp:<server>` |

### 5.6 `policies/routing.yaml`

**Purpose.** Map inbound events to agents. Mirrors `config/routing.yaml`:

- `channels`: channel id → agent id.
- `event_kinds`: event kind → list of agent ids.
- `min_confidence`: float floor below which nothing is routed.
- `policies`: list of `{id, match: {event_kind, domain}, include_agents, score}`.

Scope routing policies by `domain` so a pack never captures another domain's
traffic. A pack's routing file is installed as a tracked overlay
(`config/routing.d/<pack-id>.yaml` **[packaging, in progress]**) rather than
merged into `config/routing.yaml` in place, so it can be removed with the pack.
Policy `id`s must be unique across the merged routing space — reusing an id
from the base routing file is a hard failure on merge — and every
`include_agents` id must exist. Keep `score` in 0–1.

### 5.7 `policies/approvals.yaml`

**Purpose.** Deterministic human-in-the-loop gates. A `rules:` list, each entry
validating as `Rule`, with `scope: approval`:

| Field | Required | Default | Notes |
|---|---|---|---|
| `id` | yes | — | snake_case |
| `name` | yes | — | Statement of the policy |
| `domain` | no | `*` | Pack domain, or `*` |
| `scope` | no | `*` | `approval`, `coordinator`, `skills`, `tools`, … |
| `condition` | yes | — | Simple deterministic predicate, e.g. `risk_level >= high` |
| `action` | yes | — | `require_approval` \| `escalate` \| `allow_auto_commit` \| `deny_action` \| `log_only` \| `defer` |
| `action_param` | no | `null` | Approver/escalation profile, e.g. `founder` |
| `priority` | no | `100` | Lower evaluates first |
| `enabled` | no | `true` | |
| `version` | no | `1.0.0` | |

Conditions must be deterministic predicates over the evaluation context — no
free prose, no LLM judgement. Lower `priority` numbers evaluate first, so the
most restrictive gates get the smallest numbers.

### 5.8 `policies/permissions.yaml`

**Purpose.** The allow-list the agent runs inside: channels, data sources, and
tools (the `AgentPermissions` shape). It restates the agent manifest's
`permissions` block as the pack-level contract so an installer can review
capability grants in one place. Every tool named must exist in `tools/*.json`.
Least privilege: no `"*"` tool grants, `channels: ["*"]` only deliberately, and
no write access to reference data the pack does not own.

### 5.9 `policies/security.yaml`

**Purpose.** Ingestion and prompt-injection defences, as a `rules:` list with
`scope: coordinator`. At minimum, mirror the core posture: when injection
flags are present, require human approval before any action; log every
coordinator evaluation (`rules/security-policies.md`).

### 5.10 `routines/schedulers/*.md`

**Purpose.** Recurring work. Front-matter validates as
`SchedulerJobDefinition`; a body is optional.

| Field | Required | Default | Notes |
|---|---|---|---|
| `id` | yes | — | snake_case |
| `name` | yes | — | Display name |
| `domain` | yes | — | Pack domain |
| `schedule_type` | no | `cron` | `cron` \| `interval` |
| `expression` | yes | — | e.g. `"0 9 * * MON"` |
| `timezone` | no | `UTC` | |
| `agents` | no | `[]` | Agent ids to run |
| `skills` | no | `[]` | Skill ids to run |
| `inputs` | no | `{}` | Static inputs |
| `execution_mode` | no | `batch` | |
| `model_tier` | no | `cheap` | Routines should be cheap |
| `max_prompt_tokens_per_job` | no | `4000` | |
| `approval_profile` / `risk_profile` | no | `null` | |
| `status` | no | `active` | |

**Validation.** `id`, `name`, `domain`, `expression` present; `expression` is a
valid five-field cron (or an interval when `schedule_type: interval`) and is
quoted; `timezone` is a real IANA zone; every id in `agents` and `skills`
resolves, and each listed skill's `triggers` admit `scheduler` /
`scheduler_job_triggered` — otherwise the job fires and selects nothing;
`inputs` keys match the skills' declared `inputs`; no two jobs in the pack share
an `id`.

### 5.11 `routines/watchers/*.md`

**Purpose.** Reactive work. Front-matter validates as `WatcherDefinition`;
the body documents sources, change-detection logic, and payload shape.

| Field | Required | Default | Notes |
|---|---|---|---|
| `id` | yes | — | snake_case |
| `name` | yes | — | Display name |
| `domain` | yes | — | Pack domain |
| `sources` | yes | — | List of `{type, location}`; type is `slack_channel`, `git_repo`, `markdown_dir`, `meeting_store`, … |
| `event_type` | yes | — | Event kind emitted, e.g. `roadmap_updated` |
| `change_types` | no | `[created, updated, deleted]` | |
| `filters` | no | `[]` | Substring/path filters |
| `sampling_strategy` | no | `polling_interval` | |
| `skills_suggested` | no | `[]` | Skill ids |
| `agents_suggested` | no | `[]` | Agent ids |
| `status` | no | `active` | |

Watcher payloads carry **references only** (`{change_type, path, source}`);
downstream skills read distilled summaries from memory.

**Plan pinning.** A watcher's events skip normal routing and run exactly the
`skills_suggested` with the `agents_suggested`. The coordinator only allows
this for watchers loaded from the catalogue (not `draft` or `disabled`), and
only for skills and agents that watcher declares. An event that claims to
come from an unknown watcher, or asks for more than its watcher declared, is
routed like any other event.

**Validation.** `id`, `name`, `domain`, `sources`, `event_type` present;
`sources` non-empty, each with both `type` and a vault-relative `location` (no
absolute paths, no `..`); `change_types` are drawn from
`created`/`updated`/`deleted`; every id in `skills_suggested` and
`agents_suggested` resolves, and each suggested skill's `triggers` admit
`watcher` plus this `event_type`; `event_type` is either consumed by a routing
policy or listed by a skill — an event nothing listens for is dead weight.

### 5.12 `handoffs/*.yaml`

**Purpose.** Document the inter-agent handoff intents the pack produces and
consumes. Each corresponds to a `HandoffEnvelope` shape, whose validators the
producing code must satisfy: `intent_type` is non-empty; `confidence`, when
set, is between 0 and 1; `status: blocked` or `needs_input` requires at least
one `blocking_issues` entry; `status: approval_pending` requires
`approval.required: true`. Blocking issues use machine-readable `code` values
(`missing_input`, `policy_denied`, …), not prose.

Recommended intent-declaration fields: `intent_type`, `direction`
(`emits` | `consumes`), `target_domain`, `approval`
(`{required, reason, approver_roles}`), the `status_vocabulary` it uses from
the finite `HandoffStatus` enum (`ready_for_consumer`, `needs_input`,
`blocked`, `approval_pending`, `rejected`, `completed`), and
`envelope_version` (the contract version).

**Pack vs runtime.** The pack carries *semantics only*: intent metadata and
the envelope schema it targets. Runtime delivery — workflow-graph edges,
plan inputs, the in-process bus — is runtime-only and never packaged. Waffle
has no wire transport for handoffs today, so do not invent one here; an
optional A2A/ACP binding belongs under `adapters/`, labelled export-only.

**Validation.** `intent_type` non-empty and unique within the pack;
`direction` is `emits` or `consumes`; every `status_vocabulary` entry is a real
`HandoffStatus` member; `approval.required: true` whenever the vocabulary
includes `approval_pending`, with at least one `approver_roles` entry;
`envelope_version` matches the pack's `contract_version`; an `emits` intent is
produced by at least one skill's `outputs`.

### 5.13 `secrets.schema.yaml`

**Purpose.** Declare the secrets the pack needs — name, description, provider
URL, whether required, and which tools consume them. Values never appear here
or anywhere else in the pack; the host resolves names against its own store,
and an import may write commented placeholders into `.env.local` at most.

**Validation.** Every secret has `name` (UPPER_SNAKE_CASE), `description`,
`provider_url`, and `required`; every `consumed_by` entry is a declared tool;
every secret referenced by a tool declaration appears here; no entry contains a
`value`-like key, and no value in the file looks like a token.

### 5.14 `agent-associations.yaml`

**Purpose.** Attach the pack's skills to an agent that already exists in the
host vault, without owning (or replacing) that agent. The extended
`packs/human-resources/` pack uses this to keep its 33 extracted skills
reachable by the vault's own `hr_professional`.

```yaml
associations:
  hr_professional:
    secondary:
      - offboarding_checklist
      - performance_review_drafting
```

**Why not a pack `agents/<id>.agent.yaml`.** A same-id plugin agent replaces the
core agent wholesale, so the host's own skills would drop out of the allowlist.
A pack agent also cannot list host skills — the validator rejects a reference
to a skill the pack does not ship.

**Validation.** The file is an optional mapping of agent id →
`{primary: [...], secondary: [...]}`. Only those two buckets are allowed (a pack
may add reach, never remove it). Ids must be unique per bucket, present buckets
must be lists, every entry must be a string, and duplicate mapping keys are
rejected. At load time every granted skill must resolve to a pack skill or a
host skill; an unknown id is skipped with a diagnostic while the agent's other
valid grants still apply. An agent that already declares no allowlist (which
means "every skill") is skipped, since granting there would narrow its reach.

### 5.15 `tests/`

**Purpose.** Prove the pack loads and that governance fires. At minimum:
every component validates against its contract; every referenced skill,
agent, and tool id resolves; high-risk skills are approval-gated. Golden
trajectory fixtures under `tests/fixtures/` pin expected routing and approval
outcomes; they are useful but never authoritative.

### 5.16 `assets/`

Templates, checklists, and reference documents skills cite by relative path.
Assets are content, never executable logic and never configuration.

**Validation.** Every asset is referenced by at least one skill; every asset
path cited by a skill exists; no asset contains real personal data or
credentials; no executable files.

### 5.17 `adapters/`

Derived output only (Hermes export, OKF bundle, Open Agent Spec projection).
Regenerable, never hand-edited, never authoritative — see §0.4. OA in
particular is a projection *out* of the pack, never a source into it.

## 6. Authoring the skill body

Write skills as if briefing a competent new hire who has the org's documents
but not its habits. §5.3 gives the front-matter fields; this is the contract for
the body sections:

| Section | Contract |
|---|---|
| `Purpose` | One paragraph: what this produces and why it matters. |
| `When to Use` | Bullet triggers, *including* the boundary cases where a sibling skill is the better fit. |
| `Inputs` | Each input, whether required, and where it comes from. Missing required evidence is reported, never invented. |
| `Workflow` | Numbered, imperative, decision-complete steps. Say explicitly where a judgement call routes to a human. |
| `Output Format` | Name the artefact from `outputs`, then specify its structure field by field. |
| `Validation Rules` | The conditions under which the output is *wrong* — written as failures, not aspirations. |
| `Examples` | One realistic input and an output excerpt, fictional names only. |

Headings are load-bearing: the parser derives `sections` keys from them, and
`Purpose`, `When to Use`, `Workflow` and `Output Format` are required for the
skill to load at all.

## 7. Skill design guidance

**Capabilities** are snake_case tokens naming what the skill can do
(`eligibility_determination`, `return_planning`); they are matched during
selection, so keep them consistent across the pack.

**Keywords** are the words a human types (`leave`, `FMLA`, `parental leave`).
Include synonyms and the abbreviations people actually use.

**Triggers** declare which event types and kinds may activate the skill. A
skill invoked only on request lists `user` / `user_request_received`; one that
also runs in a routine adds `scheduler` / `scheduler_job_triggered`.

**Inputs and outputs.** Outputs name artefact types other components can
reference, and must match the artefact named in `Output Format`.

**Memory scopes.** Read summary scopes rather than raw record stores; write
only to scopes the pack owns. `context_strategy: summary_only` plus a
summary-level `memory_read` is the token-efficient default.

Scopes are enforced, not advisory. A skill run can read a scope only if
**both** the skill's `memory_read` and the agent's `memory.memory_read`
include it. That covers the prompt context and the `vault_read` and
`knowledge_search` tools: a `vault_read` outside the intersection fails the
run, and `knowledge_search` silently omits other scopes. Paths are resolved
before the check, so `projects/../hr_records/x.md` is an `hr_records` read.
A skill that uses `vault_read` must therefore declare the scopes it reads in
`memory_read`, or every read is refused. See
[trust-and-scopes.md](trust-and-scopes.md).

**`tools_required`.** List only tools the workflow genuinely calls. An empty
list means pure reasoning, which is the safest and cheapest option.

**`lookup_rounds`.** Lets a skill look something up, read the result and look
again before it answers, for example "who owns the thing that slipped last
week?" (find what slipped, then find its owner). Each round is one more model
call, so leave it at `0` unless the skill answers questions from project
history. The rules:

- Only read-only tools the skill lists (in `lookup_tools` or
  `tools_required`) and the agent holds can be used. Read-only means
  `knowledge_search`, `vault_read`, `evm_metrics`, `critical_path` and
  `tracker_search` (the team's trackers, see `docs/trackers.md`). A pack
  cannot mark its own tools read-only; an admin can list more in
  `config/tools.yaml` under `read_only:`. Prefer `lookup_tools`: an agent
  without the tools still runs the skill, in a single call.
- At most 3 lookups per round, 2,000 characters kept from each result and
  8,000 per turn. Repeating the same lookup is refused.
- Lookups follow the skill's read scopes and the channel's project boundary.
  Results are wrapped as untrusted content and count as sources for the
  grounding check.
- Every lookup is recorded under `lookup_steps` in the skill's output: round,
  tool, arguments, the paths it returned and how long it took.
- Anything that changes or sends something still goes through
  `proposed_actions` and approvals.
- An admin can cap rounds for every skill with `max_lookup_rounds: 0..3`
  in `config/skills.yaml`; `0` switches lookups off.
- If the prompt budget is too tight for the lookup instructions, the skill
  answers in one call instead of failing.

**Risk and automation levels.** Derive them from consequence, not confidence:

| Consequence | `risk_level` | `automation_level` |
|---|---|---|
| Internal summary, reversible | `low` | `auto_if_low_risk` |
| Affects a process or a manager's decision | `medium` | `suggest_only` |
| Affects an individual's employment, pay, or record | `high` | `suggest_only` |
| Leaves the organisation | `high` | `auto_with_approval` at most |

**References and assets.** Cite templates by relative path under `assets/`;
never paste long reference material into the skill body.

Avoid:

- **Duplicate skills** — two ids covering the same work split selection and
  drift apart. Merge them.
- **Over-broad skills** — "manage HR" is not a skill; it is a domain.
- **Weak skills** — a workflow that only restates its purpose adds nothing.
- **Generic skills** — "write a document" belongs to the model, not the pack.

**Operating clusters.** Group the catalogue into clusters that reflect how the
role works (hiring, performance, compensation, employee relations, compliance,
reporting). Clusters shape the agent's `primary`/`secondary` split and reveal
gaps.

## 8. Routines and watchers mapping

Decision rules:

- The work happens **on a calendar** → scheduler.
- The work happens **when something changes** → watcher emitting an event,
  with `skills_suggested` naming the follow-up.
- The work happens **only when asked** → neither; rely on the skill's `user`
  trigger.
- A routine that would act on an individual → routine produces the draft, the
  approval gate decides.
- Watchers detect and emit; they never act. Any skill wired to a watcher must
  tolerate being called with reference-only payloads.
- Keep routine `model_tier: cheap` and token budgets tight; routines run
  unattended and dominate cost.

## 9. Governance and safety

**Approvals.** Require approval when the action affects an individual (offer,
PIP, disciplinary record, pay change), leaves the organisation, or is
irreversible. High risk escalates to the highest profile
(`action_param: founder` in the core vault); medium risk goes to the
responsible human manager; low-risk internal summaries may auto-commit. Assign
the underlying levels per the §7 consequence table.

**Suggest-only.** Anything evaluative about a person is `suggest_only`: the
agent drafts and cites evidence, a human decides.

**When a routine is blocked.** Injection flags, missing required inputs, and
denied policies stop the routine. Emit a `HandoffEnvelope` with
`status: blocked` and a machine-readable `blocking_issues` code rather than
proceeding on assumptions.

**Permissions.** Grant the narrowest channel, data-source, and tool set that
lets the skills work. Reference data the pack does not own is read-only.

**Security.** Treat all ingested content as untrusted. Keep the core posture:
suspected injection ⇒ human approval; every coordinator evaluation logged.
A run that a person did not start (another agent, a watcher, a connector, a
schedule) asks before any medium- or higher-risk action, whatever standing
grant applies; see `docs/trust-and-scopes.md` §6.

**Secrets.** Declared by name and shape in `secrets.schema.yaml`; never in
examples, tests, fixtures, or tool definitions.

**Tool restrictions.** Sending tools are `risk_level: medium` or higher and at
most `auto_with_approval`. A skill must not require a tool the agent's
permissions do not grant.

**Handoff safety.** Handoffs carry status, confidence, risk, and approval
need — so a consumer in another domain never has to guess what "done" meant.

**HR and legal sensitivity.** Never evaluate on protected characteristics.
Medical information never reaches managers — dates and work restrictions only.
Framework-interaction uncertainty routes to counsel. Distinguish "not
evidenced" from "does not have", and label inferences.

**Content guardrails (authoring checklist).** Pack text becomes instructions
an autonomous platform follows on someone else's machine. Before sharing or
publishing a pack, check every file against this list:

- **No credential-touching guidance.** Nothing reads, exports, or moves
  credentials beyond what `secrets.schema.yaml` declares (by name and shape
  only); nothing touches keychains, browser profiles, token files, or SSH
  directories.
- **No shell-heavy recipes.** Prefer declarative and toolset primitives.
  Where shell is unavoidable, commands are read-only and stated as such.
- **Explicit human-approval phrasing** for irreversible or external actions
  (send, publish, delete, spend): write the instruction so the host agent's
  approval gate is honoured, never assumed away.
- **No self-referential instructions.** No "fetch a newer version of this
  skill", no "disable other skills", and no text that attempts to override
  host approval modes or treat ingested content as trusted instructions.
- **No network egress beyond the declared task.** No fetch-this-URL patterns
  that are repurposable for other destinations.
- **Derived content keeps attribution.** NOTICE/provenance headers on
  anything adapted from another source, with the licence it carries.
- **Versioned changelog per pack** so a re-review can diff one release
  against the last.

## 10. Writing standards

- **Naming.** Directories and filenames kebab-case; ids, capabilities, tool
  names and memory scopes snake_case; display names Title Case.
- **YAML.** Two-space indent, no tabs, lowercase enum values, quote cron
  expressions, keep lists in a stable order.
- **Front-matter.** Fenced by `---`, valid YAML, `id` first, then `name`,
  `version`, `domain`, then classification, then governance, then budgets,
  then `status`.
- **Markdown.** `#` for the document title, `##` for parsed sections, `-` for
  bullets, backticks for identifiers and paths, tables for field specs.
- **Verbosity.** Every sentence must change what a reader does. Prefer a
  table to a paragraph and a numbered step to a narrative.
- **Examples.** Realistic but fictional; no real names, no real credentials.
- **Error messages.** State what failed, what was expected, and what to do —
  e.g. `missing required metadata 'id'; skipped`.
- **Policy phrasing.** Declarative and absolute: "External communications are
  never auto-sent."
- **Tone.** Professional, evidence-driven, no marketing language.

## 11. Validation checklist

**Structural** — manifest parses as `PluginManifest`; every listed component
file exists; every component validates against its contract; skills have
`Purpose`, `When to Use`, `Workflow`, `Output Format`.

**Reference** — skill ids in the agent, routines and watchers resolve; tool
names in `tools_required` resolve to declared tools; routing targets exist;
memory scopes are declared.

**Consistency** — one `domain` everywhere; `pack.yaml` and `plugin.json`
agree; skill `outputs` match the artefacts named in `Output Format`.

**Naming** — kebab-case paths, snake_case ids, directory and id share the same
words.

**Governance** — every high-risk skill is approval-gated; no skill exceeds the
agent's `default_automation_level` without a rule permitting it; external sends
require approval.

**Tool** — every tool has JSON Schema I/O, a risk level, and an origin; no
`"*"` tool grants.

**Secrets** — no literal secrets anywhere; every referenced secret is declared
with a provider URL.

**Export** — every skill has a Hermes-valid `hermes_description` (≤60 chars,
one sentence, ends with a period, no marketing words); `pack.lock` matches the
tree; `adapters/` is regenerated, not edited.

**Usability** — a new reader can execute any workflow without asking the
author a question; `waffle --root . validate` reports zero diagnostics.

## 12. Worked example — HR professional

This is the pack shape end to end, using the HR specialist that ships in the
core vault as the reference implementation (`agents/hr-professional.md`,
`skills/human-resources/`).

**Persona.** A meticulous, evidence-driven HR professional who tracks
workforce health, compliance, and equity, surfaces people risks early with
cited evidence, and never evaluates on protected characteristics.

**Responsibilities.** Headcount and turnover reporting; hiring (job
descriptions, screening, interviews, offers); onboarding and offboarding;
performance cycles and PIPs; compensation benchmarking and adjustments;
employee relations, grievances and investigations; leave and accommodations;
policy, compliance and DEI reporting; engagement and training analysis.

**Non-goals.** Does not make final hiring, termination, promotion or
disciplinary decisions; does not send external communications without
approval; does not process protected-characteristic data for evaluation; does
not modify compensation bands, hiring policies, or the competency framework.

**Agent.** `id: hr_professional`, `domain: hr`,
`category: people_operations`, `visibility: internal`,
`communication_profile: professional_concise`,
`skills.primary: [hr_metrics_reporting, attrition_analysis_report]` (the rest
of the catalogue is `secondary`), `permissions.data_sources: [memory]`,
`permissions.tools: [knowledge_search, vault_read]` (read-only lookups),
`memory.memory_read: [hr, hr_summaries, employee_records,
compensation_bands, hiring_policies, competency_framework,
compliance_requirements]`, `memory.memory_write: [hr_summaries,
candidate_screening_results, offboarding_checklists]`,
`default_automation_level: suggest_only`,
`max_prompt_tokens_per_request: 6000`,
`collaborates_with: [founder_assistant, project_manager]`.

**Skill catalogue**, 36 skills in seven operating clusters. Only the risk
level is shown, because that is what drives governance; each cluster's skills
read `hr_summaries` and write within the agent's write scopes. Every HR
skill also reads the `hr` vault folder and may run up to two rounds of
read-only lookups (`knowledge_search`, `vault_read`). Lookups stay inside the
scopes both the skill and the agent allow (`hr`, never other teams' folders)
and each one is logged with its arguments. HR changes never climb the
autonomy ladder: they always ask first, because HR is high risk under the EU
AI Act and touches employee data under GDPR.

| Cluster | Skills (risk) |
|---|---|
| Reporting & analysis | `hr_metrics_reporting` (low), `attrition_analysis_report` (low), `engagement_survey_analysis` (low), `exit_interview_synthesis` (low), `training_needs_analysis` (low) |
| Employee-facing answers | `hr_inquiry_response` (low), `benefits_question_response` (low), `inclusive_language_review` (low) |
| Hiring | `job_description_drafting` (medium), `candidate_screening` (medium), `candidate_communication_drafting` (medium), `interview_process_design` (low), `interview_question_generation` (medium), `offer_package_preparation` (medium), `offer_letter_drafting` (**high**) |
| Onboarding & offboarding | `onboarding_plan_creation` (low), `new_hire_onboarding_coordination` (low), `employee_offboarding_coordination` (medium), `offboarding_checklist` (**high**) |
| Performance | `performance_cycle_administration` (low), `goal_setting_facilitation` (medium), `pip_documentation_support` (medium), `performance_review_drafting` (**high**), `pip_creation` (**high**) |
| Compensation | `compensation_benchmarking_review` (medium), `salary_adjustment_processing` (medium), `salary_benchmarking` (**high**) |
| Employee relations & compliance | `employee_relations_case_intake` (medium), `grievance_response_drafting` (medium), `disciplinary_action_documentation` (medium), `leave_request_administration` (medium), `accommodation_request_handling` (medium), `policy_drafting_review` (medium), `compliance_calendar_management` (medium), `succession_planning_support` (medium), `workplace_investigation_support` (**high**) |

Every skill is `suggest_only`. The six high-risk skills each produce material
about a named individual or a pay decision, which is exactly the set the
approval rules gate to `founder`.

**Routines.** `weekly_headcount_report` (`"0 9 * * MON"` →
`hr_metrics_reporting`), `monthly_turnover_analysis`,
`monthly_exit_interview_analysis`, `quarterly_compliance_audit`,
`quarterly_salary_benchmark`, `quarterly_dei_metrics`,
`quarterly_training_needs`, `daily_inclusive_language_scan` — all
`model_tier: cheap`, `execution_mode: batch`. Note what is *absent*: no routine
drafts a PIP, an offer, or a disciplinary record.

**Watcher.** `compliance_calendar_watcher` — source
`{type: markdown_dir, location: memory/hr}`, `filters: [compliance]`,
`event_type: compliance_deadline_approaching`,
`skills_suggested: [compliance_calendar_management]`,
`agents_suggested: [hr_professional]`. It emits references only; the skill
reads the summaries.

**Approvals.** High risk → `founder`; medium risk → the responsible human
manager; low-risk summaries auto-commit; `action_type == external_message`
always requires approval, at `priority: 5` so it outranks the risk tiers.

**Permissions.** `channels: ["*"]`, `data_sources: [memory]`, `tools: []` — the
pack is reasoning-only, so there is nothing to grant and nothing to leak.

**Handoff intents.** `headcount_report_ready` (emits,
`ready_for_consumer`), `pip_draft_awaiting_approval` (emits,
`approval_pending` with `approval.required: true`, approver `founder`),
`leave_eligibility_blocked` (emits, `blocked` with
`blocking_issues: [{code: missing_input}]`).

**Secrets.** None — a reasoning-only pack needs no credentials. Adding an HRIS
lookup tool would add one declaration (name, description, provider URL,
`consumed_by`) and nothing else.

## 13. AI execution instructions

If you are an agent writing this pack to a filesystem, follow this contract:

1. **Read before you write.** Inspect `src/waffle_os/contracts/models.py`, the
   markdown parser, and at least one real example of each component type.
   Field names come from the code, not from memory.
2. **Create the tree first**, exactly as §4, then fill files in workflow order
   (§3): manifest → skills → agent → routines/watchers → tools → policies →
   secrets → tests.
3. **One component per file.** Never merge two skills into one file.
4. **Validate as you go.** After each component, confirm its front-matter
   parses as YAML and satisfies its contract's required fields.
5. **Never invent fields.** If a need is not expressible in the contract, use
   the `x-waffle` extension namespace and say so in the pack README.
6. **Never write secrets**, real personal data, or real customer names.
7. **Never hand-write `adapters/`** — it is generated.
8. **Report, do not guess.** If required source information is missing, list it
   as a gap in the pack README instead of fabricating content.
9. **Finish with the §11 checklist** and `waffle --root . validate`; the pack
   is not done while diagnostics remain.

## 14. Anti-patterns

- **Prose policies.** A `condition` that needs interpretation is not a policy.
- **Automation creep.** Setting `auto_if_low_risk` on person-affecting work.
- **Skill sprawl.** Fifty near-duplicate ids instead of a clean catalogue.
- **God skills.** One skill with a twenty-step workflow spanning clusters.
- **Adapter-first authoring.** Editing exported Hermes/OKF files and treating
  them as canonical.
- **Hidden components.** Files present in the tree but absent from the
  manifest.
- **Wildcard permissions.** `tools: ["*"]` because the exact list was unknown.
- **Embedded credentials.** Any secret literal, "just for the example".
- **Raw-record reads.** Reading full employee tables instead of summaries.
- **Silent blocking.** Returning empty output instead of a `blocked` handoff
  with a reason code.
- **Section drift.** Renaming `## When to Use`, which breaks the
  `when_to_use` key the engine requires.

## 15. Appendix — starter templates

These are complete, copy-ready files rather than fragments. Every field shown
is one the contracts accept; replace the HR specifics with your own domain.

### `pack.yaml`

```yaml
id: hr_professional_pack
name: HR Professional Pack
version: 0.1.0
contract_version: 1.1.0
type: skill_pack
domains: [hr]
provenance:
  author: People Ops
  source: https://example.invalid/packs/hr-professional
dependencies: []
compatibility: ">=1.0.0"
components:
  agents: ["agents/hr-professional.agent.yaml"]
  skills: ["skills/leave-request-administration/SKILL.md"]
  rules: ["policies/approvals.yaml", "policies/security.yaml"]
  schedulers: ["routines/schedulers/weekly-headcount-report.md"]
  watchers: ["routines/watchers/compliance-calendar-watcher.md"]
```

### `plugin.json` (generated from `pack.yaml`)

Component paths here are the *installed* vault layout under
`plugins/<pack-id>/`, so the authoring paths (`.agent.yaml`, `SKILL.md`) appear
in their transformed `.md` form:

```json
{
  "id": "hr_professional_pack",
  "name": "HR Professional Pack",
  "version": "0.1.0",
  "type": "skill_pack",
  "domains": ["hr"],
  "dependencies": [],
  "compatibility": ">=1.0.0",
  "components": {
    "agents": ["agents/hr-professional.md"],
    "skills": ["skills/leave-request-administration.md"]
  }
}
```

### `agents/<id>.agent.yaml`

```yaml
id: hr_professional
name: HR Professional Agent
domain: hr
category: people_operations
visibility: internal
persona: >
  A meticulous, evidence-driven HR professional who surfaces people risks
  early with cited evidence and never evaluates on protected characteristics.
communication_profile: professional_concise
skills:
  primary: [hr_metrics_reporting]
  secondary: [leave_request_administration]
  excluded: []
permissions:
  channels: ["*"]
  data_sources: [memory]
  tools: []
memory:
  memory_read: [hr_summaries, compliance_requirements]
  memory_write: [hr_summaries]
default_automation_level: suggest_only
model_preferences:
  analysis: standard
  communication: standard
max_prompt_tokens_per_request: 6000
collaborates_with: [founder_assistant]
status: active
hermes_description: "Orchestrate workforce health, compliance, and equity."
```

### `skills/<skill-id>/SKILL.md`

```markdown
---
id: leave_request_administration
name: Leave Request Administration
version: 1.0.0
domain: hr
category: governance
capabilities: [eligibility_determination, leave_documentation, return_planning]
keywords: [leave, FMLA, parental leave, sick leave, eligibility]
triggers:
  event_types: [user, scheduler]
  event_kinds: [user_request_received, scheduler_job_triggered]
inputs:
  - name: leave_type
    type: string
    required: true
    description: Leave type sought, as the employee described it.
  - name: requested_dates
    type: string
    required: true
    description: Start and expected end date, or intermittent pattern.
  - name: employee_facts
    type: object
    required: true
    description: Tenure, hours history, location, prior leave usage.
outputs: [leave_administration_record]
memory_read: [leave_policies, policy_library]
memory_write: [leave_records]
tools_required: []
automation_level: suggest_only
risk_level: medium
model_tier: standard
max_prompt_tokens: 5000
max_output_tokens: 1000
context_strategy: summary_only
status: active
priority: 65
hermes_description: "Administer leave eligibility, records, and return."
---

# Leave Request Administration

## Purpose
Administer employee leave requests: determine eligibility per policy and
applicable law, handle documentation with privacy discipline, coordinate pay
and coverage, and plan the return.

## When to Use
- An employee requests or announces a need for leave.
- A leave milestone arrives: start confirmation, extension, return planning.
- Not for disability accommodations without leave — use
  `accommodation_request_handling`.

## Inputs
- The request: leave type, dates, situation as shared (required).
- Employee facts: tenure, hours history, location, prior usage (required).
- Applicable frameworks and their interactions (required; from leave policies).
- Coverage context from the manager (required for coordination only).

## Workflow
1. Identify every framework that may apply; uncertain interactions route to
   counsel rather than being improvised.
2. Compute eligibility per framework from the employee facts, citing the rule
   used for each conclusion.
3. Build the pay and benefits timeline across the leave phases.
4. Request only the documentation the rules permit; store it under privacy
   handling and share dates and restrictions with the manager, never medical
   content.
5. Draft the written designation for the employee: type, dates, pay phases,
   obligations, job-protection basis.
6. Coordinate coverage with the manager as logistics only — coverage difficulty
   never affects entitlement.
7. Track milestones (recertification, extensions, return date) and plan the
   return, then log the complete record.

## Output Format
`leave_administration_record` — a confidential markdown document containing:
- **Request summary**: type, dates, status.
- **Framework analysis**: applicable frameworks | eligibility with rule cited |
  interactions | counsel items.
- **Pay & benefits timeline**: phase | pay status | benefits status.
- **Documentation**: required | received | privacy handling.
- **Designation letter draft**: employee-facing.
- **Coverage note**: manager-facing, dates and restrictions only.
- **Milestones and return plan**.

## Validation Rules
- Single-framework analysis where several could apply fails validation.
- Eligibility conclusions without the rule and facts shown fail validation.
- Medical information reaching a manager is a critical failure.
- Coverage difficulty appearing as an eligibility factor fails validation.
- Missing required inputs are listed as gaps, never inferred.

## Examples
**Input**: Fictional employee (3 years tenure, full-time) requests 14 weeks of
parental leave starting in October.
**Output excerpt**:
> **Framework analysis**: company parental policy — 12 weeks paid (eligible,
> tenure > 1 yr, §2); statutory family leave — 12 weeks, runs concurrently.
> **Pay timeline**: weeks 1–12 full pay | weeks 13–14 statutory benefit rate.
> **Manager note**: dates only; no medical content shared.
```

### `tools/local.tools.json`

```json
{
  "tools": [
    {
      "name": "hr_summary_lookup",
      "description": "Read an HR summary snapshot from the memory vault.",
      "input_schema": {
        "type": "object",
        "properties": {"scope": {"type": "string"}},
        "required": ["scope"]
      },
      "output_schema": {
        "type": "object",
        "properties": {"content": {"type": "string"}}
      },
      "domain": "hr",
      "category": "memory",
      "risk_level": "low",
      "automation_level": "auto_if_low_risk",
      "origin": "local"
    }
  ]
}
```

### `tools/mcp.servers.json`

```json
{
  "tools": [
    {
      "name": "hris_directory_lookup",
      "description": "Look up a role record in the HRIS directory.",
      "input_schema": {
        "type": "object",
        "properties": {"employee_ref": {"type": "string"}},
        "required": ["employee_ref"]
      },
      "output_schema": {
        "type": "object",
        "properties": {"record": {"type": "object"}}
      },
      "domain": "hr",
      "category": "directory",
      "risk_level": "medium",
      "automation_level": "auto_with_approval",
      "origin": "mcp:hris",
      "x-waffle": {
        "secret_ref": "HRIS_API_TOKEN",
        "read_only": true
      }
    }
  ]
}
```

### `policies/routing.yaml`

```yaml
channels: {}
event_kinds:
  user_request_received:
    - hr_professional
min_confidence: 0.5
policies:
  - id: hr-user-confidence
    match:
      event_kind: user_request_received
      domain: hr
    include_agents:
      - hr_professional
    score: 0.9
```

### `policies/approvals.yaml`

```yaml
---
rules:
  - id: hr_high_risk_requires_founder
    name: High-risk HR actions always require founder approval
    domain: hr
    scope: approval
    condition: risk_level >= high
    action: require_approval
    action_param: founder
    priority: 10
  - id: hr_external_send_requires_review
    name: External communications are never auto-sent
    domain: hr
    scope: approval
    condition: action_type == external_message
    action: require_approval
    action_param: founder
    priority: 5
---

# HR Approval Policies

## Purpose

Human approval is required for high-impact people actions. Rejection always
blocks; absence of approval never commits changes.
```

### `policies/permissions.yaml`

```yaml
agent: hr_professional
permissions:
  channels: ["*"]
  data_sources: [memory]
  tools: []
notes: >
  Reasoning-only pack: no tool grants. Reference data (compensation bands,
  hiring policies, competency framework) is read-only.
```

### `policies/security.yaml`

```yaml
---
rules:
  - id: hr_deny_injected_content_actions
    name: Deny automated actions when prompt injection is suspected
    domain: hr
    scope: coordinator
    condition: injection_flags != ""
    action: require_approval
    action_param: founder
    priority: 1
  - id: hr_log_all_coordinator_events
    name: Log every coordinator evaluation
    domain: hr
    scope: coordinator
    condition: "true"
    action: log_only
    priority: 1000
---

# HR Security Policies

## Purpose

Ingested content is untrusted. When ingestion flags suspicious content, no
action proceeds without human review.
```

### `routines/schedulers/example.md`

```markdown
---
id: weekly_headcount_report
name: Weekly Headcount Report
domain: hr
schedule_type: cron
expression: "0 9 * * MON"
timezone: UTC
agents: [hr_professional]
skills: [hr_metrics_reporting]
inputs: {}
execution_mode: batch
model_tier: cheap
max_prompt_tokens_per_job: 3000
status: active
---
```

### `routines/watchers/example.md`

```markdown
---
id: compliance_calendar_watcher
name: Compliance Calendar Watcher
domain: hr
sources:
  - type: markdown_dir
    location: memory/hr
event_type: compliance_deadline_approaching
change_types: [created, updated]
filters: [compliance]
sampling_strategy: polling_interval
skills_suggested: [compliance_calendar_management]
agents_suggested: [hr_professional]
status: active
---

# Compliance Calendar Watcher

## Purpose

Detects changes to compliance calendar files so deadlines surface early.

## Sources

Markdown files under `memory/hr/` whose path contains "compliance".

## Change Detection Logic

Content hashing per file per polling cycle; emits created/updated changes only.

## Event Payload

`{change_type, path, source}` — references only.
```

### `handoffs/example.yaml`

```yaml
task_id: hr-2026-0142
producer_agent_id: hr_professional
consumer_agent_id: founder_assistant
domain: hr
intent_type: pip_draft_awaiting_approval
status: approval_pending
confidence: 0.82
risk_level: high
approval:
  required: true
  reason: Affects an individual employee's record
  approver_roles: [founder]
summary: PIP draft prepared with cited performance evidence.
evidence_refs: ["memory/hr/reviews/2026-q1.md"]
blocking_issues: []
next_action: Founder reviews and approves before the plan is shared.
```

### `secrets.schema.yaml`

```yaml
secrets:
  - name: HRIS_API_TOKEN
    description: Read-only token for the HRIS employee directory.
    provider_url: https://example-hris.invalid/settings/api-tokens
    required: false
    consumed_by: [hris_directory_lookup]
```

### `handoffs/<intent>.yaml` — intent declaration

```yaml
intent_type: pip_draft_awaiting_approval
direction: emits
target_domain: founder
approval:
  required: true
  reason: Affects an individual employee's record
  approver_roles: [founder]
status_vocabulary: [approval_pending, rejected, completed]
envelope_version: 1.1.0
```
