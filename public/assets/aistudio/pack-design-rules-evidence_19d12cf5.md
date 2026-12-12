# Pack design rules from measured harness evidence

Four rules for pack authors and runtime maintainers, each backed by a measured
result from an independent agent-harness benchmark
([g-harness-evals](https://github.com/garrytan/g-harness-evals): model held
fixed, harness swapped, pass rate / cost per solved task / time measured).
Caveat that applies to every number below: the benchmark publishes dev-stage
results (public tasks, single repetition at pinned versions, wide confidence
intervals). The direction of each result is what matters here, not the
decimals.

## The evidence, in one paragraph each

### 1. A skill nobody routes to does nothing
An installed-but-never-mentioned skill file was opened **0 times in 30 turns**
on two harnesses; naming the skill in the prompt took compliance to **30/30**
([finding](https://github.com/garrytan/g-harness-evals/tree/main/findings/rule-placement)).
Rules seen once fade (2/10 turns) against rules seen every turn (10/10).

### 2. Harness cost is re-sent bytes
With pass rates statistically indistinguishable, harnesses differed up to ~2x
in cost per solved task; **81% of the measured cost gap was cache writes**
from re-sending a bigger system prompt and bigger tool results
([finding](https://github.com/garrytan/g-harness-evals/tree/main/findings/harness-cost)).

### 3. A shared vault without per-person read scoping leaks
One bot-wide token with a shared, unscoped brain returned records the asker
was not allowed to see in **9 to 47.5% of trials**; binding each read to the
person asking took that to **0 of 51** and recovered pass rate
([finding](https://github.com/garrytan/g-harness-evals/tree/main/findings/shared-brain-access)).
The largest multi-user failure class overall (44% of labelled failures) was
answering from the wrong conversation: state or corrections that lived in a
different channel's session
([failure mining](https://github.com/garrytan/g-harness-evals/tree/main/findings/where-agents-fail)).

### 4. Prose skill steps are not behavior
Told to follow a workflow skill's steps, a frontier model read the skill text
every time and followed **0 of 46 sessions** of the steps, at about twice the
cost per try
([finding](https://github.com/garrytan/g-harness-evals/blob/main/findings/2026-11-02-opus-gstack-steps-not-followed.md)).

## The rules

### R1 — Every pack skill must be reachable through routing state
A skill file that no routing rule, trigger vocabulary, or judgment question
references is dead weight: the evidence says it will not be opened on its
own. When authoring a pack, check that each skill's subject matter appears in
the agent's routing state (rich descriptions, not bare ids). Follow-up for
the validator: warn when a shipped skill's vocabulary does not intersect the
agent's declared routing state.

Status note: an *extending* pack can now declare `agent-associations.yaml` to
attach its skills additively to a host agent, so "the pack ships the skill" and
"the agent can route to it" are no longer disconnected (see
`portable-packs-guide.md` §Extending a host agent). The follow-up validator
warning — vocabulary vs. declared routing state — is still open.

### R2 — Prompt-surface text must be small and byte-stable
Skill descriptions, agent descriptions, and anything else re-sent on every
request are paid for on every request. Keep them short, and keep them
byte-identical between runs: no timestamps, counters, or volatile ordering in
any text that lands in the prompt surface — byte changes break provider
prompt caching and re-bill the full prefix.

### R3 — Shared-memory reads must bind to the person asking, at the storage layer
When one bot serves several people over one vault, read authorization must
key on the asker's access — never on prompt instructions ("do not mention
X"), which the evidence shows do not hold. Status in this repo:
`MemoryVault` already enforces read scopes (`MemoryAccessDenied`), but the
scopes bind to the *agent and skill* executing the request, not to the human
who asked. The planned fix is the memory-v2 read-scope filter
(`docs/plans/memory-v2-spec.md`, Phase 6). The spec quotes company-brain's
invariant verbatim — "an agent may only read scopes its principal could
read directly" — and leaves "principal" undefined: it never equates the
principal with the human asker. What ships today (the spec's own status
note) keys model-reachable reads on the intersection of the skill's and
the agent's `memory_read` scopes, with no tie to the asker. If the asker
must BE the principal, that is a requirement to settle in the Phase 6
design — it is not what the spec says, and not what anything shipped
today enforces. Until asker-binding lands, multi-person deployments
should treat cross-person vault visibility as an open exposure, not a
guarded one.

### R4 — Where behavior must be guaranteed, use a decision layer, not prose
The 0/46 result is the argument for typed decisions over prose steps:
judgments classify, code decides. Packs should reserve skills for knowledge
and judgment context, and express must-follow behavior as deterministic
engine steps (routing rules, policies, schedulers) or judgment-gated code
paths.

### R5 — Task skills must degrade to a conversational reply when there is no task
Field evidence (v0.1.20 Slack runtime, 2026-11-22): a plain greeting routed to
the public + internal agents, and because the shipped task skills carry no
keywords, each agent's selection returned its top always-candidate skills —
two different skills, two scaffold-shaped replies ("Recommendations:",
"Draft:") to one "hello". The runtime now defends this twice: a
conversational short-circuit answers greeting-only chat requests without
planning any skill, and unpinned requests plan on exactly one agent so
divergent per-agent selections cannot post competing replies. Packs must
still do their part: give task skills keywords wherever the intent is
lexical, so selection stays deterministic, and never rely on prompt prose to
suppress skill selection — R4 applies.

## Verification notes (current state, 2026-11)

- **No per-conversation session store exists.** Slack events carry
  `channel_id` / `thread_ts` for delivery, but the brain composes context per
  event with no persisted conversation history. The 44%-of-failures
  "wrong conversation" class is therefore structurally absent today — and so
  is cross-turn continuity within a conversation. When memory v2 introduces
  session state, it must key state per conversation *and* scope any
  cross-conversation recall by the asker's access (R3), or both failure
  classes return at once.
- **Read scoping binds to agents, not askers.** `tools/builtin.py` binds
  `vault_read` / `knowledge_search` to "the scopes its skill and agent are
  both allowed to read"; the asker's identity is not part of the
  authorization. This is the exact unscoped-brain shape from the evidence,
  with the mechanism (scoped directories + read checks) already in place to
  carry the fix.

## Relationship to memory-v2

No design change is proposed here. The finding independently validates
Phase 6 (read-scope filter) and adds one design constraint for it: the
scope check belongs in the vault read path, evaluated against the asker's
access set — not in prompts, skill prose, or post-hoc output filtering.

*Sources: the four linked findings under
`findings/` in the g-harness-evals repository. This document describes
measured external evidence and its design implications; it proposes no code
change.*
