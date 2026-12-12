# Portable Agent Packs — ship a whole specialist, not just a prompt

*Shipped CLI:* `waffle pack validate|import|export|diff`. Skills may only
require platform tools (`knowledge_search`, `vault_read`, `evm_metrics`,
`critical_path`, `work_item_create`) or tools declared under the pack's
`tools/` tree — unbound `tools_required` fails validation. The memory tools
(`vault_read`, `knowledge_search`) only see scopes that both the skill and
the agent declare ([trust and scopes](../trust-and-scopes.md)).

A prompt gives you a paragraph. A pack gives you a colleague.

One folder bundles an **entire domain specialist** — its skills, its tools, its
approval gates, its routines, and its identity — versioned, shareable, and
importable into any waffle-os in a single command.

| You share | They get |
|---|---|
| One folder | A working specialist, not a starting point |
| One version number | The exact behaviour you tested |
| One import | Skills, tools, approvals, routines, identity — wired up |

## Why it matters

| Benefit | What it means |
|---|---|
| **Package once, run anywhere** | Build the specialist in your waffle-os, hand the folder to anyone else's. No re-authoring, no copy-paste drift. |
| **Governed by design** | Approvals, permissions, and routing travel *with* the pack. A specialist can't arrive powerful and ungoverned. |
| **Sees only what it's given** | A pack's memory scopes are enforced at run time. A specialist that declares only `hr_summaries` can't read your board decisions, even by asking a tool for them. |
| **Reversible** | Isolated install, checksum lockfile, and diff/audit/remove. You can always see what a pack changed — and undo it. |

## Built on open standards

We didn't invent a format to trap you in one.

| Layer | Standard | Role in a pack |
|---|---|---|
| Capabilities | **Agent Skills** (`SKILL.md`) | **Canonical.** The same files Hermes, Paperclip, and Claude Desktop already read. |
| Tools & data | **MCP** | **Canonical.** The same protocol that powers our Claude Cowork connectivity. |
| Agent descriptors | **OA**, **A2A / ACP** | **Generated export projections only** — emitted for interop, never the source of truth. |

Your skills stay readable by any skill host. Your tools stay speakable by any
MCP client. Nothing about a pack requires waffle-os to be useful. And that MCP
path is documented end-to-end: packs plus `waffle mcp` give you full waffle
capability inside Claude Desktop or any other MCP host that supports local
stdio servers — no Hermes/Paperclip install required
([Claude Desktop setup guide](../mcp-claude-desktop.md)).

## Where standards stopped, and we went beyond

Open standards describe **what an agent can do**. They stop short of **how it
operates under governance**:

| Missing from the standards | What a pack adds |
|---|---|
| No dynamic routing | Routing overlay — work reaches the right specialist automatically |
| No deterministic approval gates | Approval policy that fires the same way every time, not at model discretion |
| No schedulers or watchers | Routines that make a specialist proactive, not just responsive |
| No cross-agent handoff semantics | Handoff contracts with a shared status vocabulary |

Packs wrap the standard parts in **waffle-native sidecar overlays** for routing,
approvals, routines, and handoff semantics. The standard files stay standard.
The overlays sit beside them.

Everything waffle-specific lives under a **single reserved `x-waffle`
namespace** — the same lossless extension pattern already proven by the [OKF
adapter](../okf-adapter.md). No forked specs. No private dialect. No lock-in:
strip `x-waffle` and you still have a valid, useful, standards-compliant bundle.

## Bottom line

**The interoperability of open standards, plus the governance of waffle-os.**
Ship the whole specialist.

→ Technical guide: [docs/portable-packs-guide.md](../portable-packs-guide.md)
