# Trust and scopes: what Waffle can see and do

This page is the single reference for the boundaries Waffle enforces in code.
Each guarantee below names the component that enforces it, so you can check
it rather than take it on faith. Where something is deliberately *not*
scoped, this page says so.

## 1. Memory: an agent only reads what both it and the skill are allowed to read

Every agent manifest declares `memory.memory_read` and `memory.memory_write`.
Every skill declares its own `memory_read` and `memory_write`. A skill run
can read a scope only when **both** allow it:

| Agent `memory_read` | Skill `memory_read` | Readable in that run |
|---|---|---|
| `[projects, decision_log]` | `[projects]` | `projects` |
| `[projects]` | `[projects, hr_summaries]` | `projects` |
| `["*"]` | `[projects]` | `projects` |
| `[projects]` | `[]` | nothing |

The shipped public `@os` agent (`agents/os-public.md`) uses
`memory_read: ["*"]`, so for that agent the skill's own `memory_read` is the
limit. Specialists such as `hr_professional` and `project_manager` list
named scopes, so both lists apply.

That intersection applies everywhere a model can reach memory:

- **Prompt context.** The memory slices the coordinator puts into a prompt.
- **`vault_read`.** Reading a file outside the intersection is refused, and
  the skill run fails with an error. It does not carry on with partial data.
- **`knowledge_search`.** Results from scopes outside the intersection are
  filtered out before ranking, so they never appear, not even as snippets.

If the caller supplies no scopes, these tools get **none**. Nothing is
readable by default.

**Project channels apply to tools too.** In a shared channel bound to a
project (`config/memory.yaml` `projects`), `knowledge_search` and
`vault_read` follow the same project rules as recall: another project's
notes are left out of search results, and reading one is refused, unless
the two projects share a resource and the note names it. Direct messages
and the local CLI keep everything the scopes allow.

**Paths cannot sidestep scopes.** The vault resolves a path before it checks
the scope, so `projects/../decision_log/x.md` counts as a `decision_log`
read and is refused unless `decision_log` is allowed. Paths that resolve
outside the vault are refused for both reads and writes.

**Writes** follow the same rule against `memory_write`, and every write goes
through the hygiene scan (secrets blocked, PII redacted in shared scopes) and
the memory audit log.

Enforced in: `MemoryVault.read` / `write` (`src/waffle_os/memory/vault.py`),
`ToolRegistry.invoke` with scope-aware handlers
(`src/waffle_os/tools/registry.py`, `src/waffle_os/tools/builtin.py`), and
`effective_read_scopes` (`src/waffle_os/skills/engine.py`).

### What is not agent-scoped

Being clear about these is part of the trust model:

- **MCP tools in Claude Desktop** (`waffle mcp`, for example
  `search_knowledge`) act as **you, the vault owner**. They run as a local
  stdio server on your machine and can search the whole vault. They are not
  an agent and are not limited by an agent's scopes.
- **Fixed internal reads.** A few code paths read a known file directly, not
  at a model's request. For example, the startup briefing fallback reads
  `projects/project.summary.md` when the model is unavailable.
- **Read scopes for every other vault API** (`outline`, raw retention reads)
  are still opt-in per call site; see Phase 6 of
  [memory-v2-spec.md](plans/memory-v2-spec.md).
- **The FTS5 index file.** When search uses `fts5`,
  `tmp/index/knowledge.sqlite` (or `runtime.paths.index`) stores full note
  titles, headings and bodies. The directory is owner-only. Opening that
  file is not a search, so agent scopes and project boundaries do not apply.
  It is the same material as the vault.

## 2. Tools: three gates before a tool runs

1. The skill must list the tool in `tools_required`. A model asking for any
   other tool fails the run.
2. The agent must list the tool in `permissions.tools`.
3. The arguments must match the tool's input schema, and the output must
   match its output schema.

Memory-reading tools then apply the scope intersection from section 1.

## 3. Watchers: only known watchers can choose the plan

A watcher event can **pin** the skills and agents that handle it, skipping
the usual routing. That is powerful, so the coordinator accepts a pin only
when:

- the event names a watcher that was loaded from `watchers/` (or a plugin's
  `watchers/`) and is not `draft` or `disabled`, or is the built-in connector
  file watcher;
- the event's `watcher_id` agrees with its source; and
- the pinned skills and agents are a **subset** of what that watcher declares
  in `skills_suggested` and `agents_suggested`.

Anything else is treated as an ordinary event and goes through normal
routing, rules, skill authorisation and approvals. Labelling an event
`watcher:...` gives no extra power on its own.

Pinned skills are still checked against the agent's skill allowlist, the
skill lifecycle and the domain.

Enforced in: `Coordinator._is_trusted_watcher_event` and
`BusinessOS._register_trusted_watchers`.

## 4. Approvals: the right person, in the right place

High-impact actions stop at the approval gate. Resolving one requires:

- **An authorised approver.** The approver directory
  (`config/approvers.yaml`) must map the clicking user to a required role.
  Nobody else can approve, whatever channel they are in.
- **Binding is explicit, except the first Slack speaker.** A fresh install
  binds nobody in `config/approvers.yaml`. The first person to message
  Agent Waffle in Slack is written under `project_manager_human`, so a
  project-domain draft (a charter, a status note) can be approved without
  the founder role. Founder is not granted that way. The shipped rules
  route medium-risk actions (including `memory_write`) to
  `project_manager_human` and high-risk or external sends to `founder`.
  A low-risk project memory write that a skill still holds for a human
  (`suggest_only`) asks `project_manager_human`, not founder. Until you
  add a Slack identity under founder, those founder cards still park.
  (Agents don't approve: an MCP client or OpenClaw can list pending
  approvals but not resolve them, unless the admin sets
  `allow_approvals: true` in `config/cowork.yaml` or `config/openclaw.yaml`.
  A Cowork approval the admin allows resolves as the configured operator,
  `cowork.approver`, default `founder`.)
  Copy your Slack member ID (profile -> ... -> "Copy member ID") and write
  it INTO that role's existing list — replace the `[]`, or append to a
  populated list. Never add a second key for the same role: YAML keeps only
  the last one, so the duplicate either drops your edit or the existing
  approvers. A request naming several roles is satisfied by any one of
  them, so bind the role the person actually holds, not all of them. An
  unauthorised Slack click answers in-thread with the exact edit;
  `waffle doctor` lists the roles still unbound.
- **The right Slack channel.** Each approval records the channel its card
  was posted to. Approve and Reject buttons only work from that channel;
  clicks from anywhere else are ignored and logged. Approvals stored without
  a channel fall back to the home channel.
- **`@Waffle go` stays local.** It approves only the newest pending request
  posted in the home channel where you typed it. It never approves a request
  from another conversation.

Every request, decision and expiry is written to `logs/approvals.jsonl` and
the event log.

Enforced in: `ApprovalEngine.resolve` (`src/waffle_os/approvals/engine.py`)
and `SlackAdapter.handle_block_action` / `_approve_latest`
(`src/waffle_os/slack/adapter.py`).

## 5. Untrusted content stays data

Text from Slack, watched files and connectors is sanitised and wrapped as
untrusted content before it reaches a prompt, and scanned for prompt
injection. Instructions inside a document do not become instructions to
Waffle.

## 6. Runs nobody started in person keep the card

A standing grant (an approval rule that auto-commits, or an autonomy ladder
level) is written for a person at a Waffle surface. It does not carry over
to a run whose text came from somewhere else. Waffle classifies every run
by what started it, from the event type and source its own adapters stamp
(never from the caller's context or payload):

| Started by | Sources |
| --- | --- |
| A person | Slack, Teams, the local CLI (Slack drops every bot message first) |
| Another agent | OpenClaw, Paperclip, MCP clients (`waffle mcp`, Cowork) |
| A watcher or connector | `watcher:*` events |
| A schedule | `scheduler:*` events |
| Anything else | Treated as outside |

A run not started by a person commits a medium- or higher-risk action only
through the approval gate. The card says who started it ("Started by a file
watcher, not by a person."), and the decision receipt records it under
`trigger`. The rail adds no approval for low-risk work (summaries, memory
notes); such work commits or asks exactly as the skill's automation level
and the approval rules already say.
Text in a message that looks like an approval ("yes, go ahead") resolves
nothing: approvals resolve only on an approval surface, by an authorised
approver.

The only way to extend a grant to unattended runs is an admin edit to
`config/autonomy.yaml`:

```yaml
# A standing grant means outside text that reaches Waffle can make this
# change without asking. List only folders you would let a watcher change.
unattended_allow:
  - memory_write:status
```

Only vault file writes can be listed, because they have an undo. External
sends, decision-log entries and HR work can never be listed. The list is
empty by default and cannot be changed from chat.

Enforced in: `waffle_os.security.trigger_rails` and
`Coordinator._requires_approval` / `_ladder_waives`. Design brief:
`docs/plans/trigger-run-injection-rails.md`.

## 7. The daemon token stays off open networks

The daemon's API (`waffle serve`) is plain HTTP behind a bearer token.
Clients send that token only where nobody else can read it:

- to loopback (a daemon bound to `0.0.0.0` is reached on `127.0.0.1`, one
  bound to `::` on `[::1]`);
- over HTTPS;
- to another host only when an admin sets `send_token_over_http: true` in
  `config/daemon.yaml`, for a network that is already private (a VPN). The
  value must be an unquoted `true` or `false`; anything else is refused.

Otherwise `waffle ask`, `waffle approvals` and `waffle doctor` call the
remote daemon without the token and, when it asks for one, say why and
suggest an SSH tunnel to `127.0.0.1`. The MCP server (`waffle mcp`) always
talks to `127.0.0.1`. No client follows a redirect, and a loopback call
ignores proxy settings, so neither can carry the token elsewhere.

## Checking it yourself

```bash
waffle validate                 # warns about unbound approver roles, missing home channel, budget issues
python -m pytest tests/test_trust_boundaries.py tests/test_trigger_rails.py -q
```

`tests/test_trust_boundaries.py` covers each guarantee on this page: scoped
reads and search, path traversal, fail-closed tool scopes, watcher pin
checks and channel-scoped approval buttons.
