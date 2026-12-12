# Usage modes: Guide, Assist, Delegate

The Settings **Mode** screen saves `usage_mode` (and, for Delegate,
`usage_cadence`) to `config/runtime.yaml`. The runtime reads it through
`waffle_os.tray.settings_model.load_usage_mode` on every request, so a
change applies to the next message without restarting the daemon.

A vault that has never saved a mode starts in **Assist**, and Assist is
the card selected in Settings. `waffle serve`, the tray bootstrap, and
opening Settings write `usage_mode: assist` when the key is absent. An
explicit empty value is left unset.

The mode changes who does the work and how the answer is shaped. It does not
change the agent, the skill list, or a skill's `automation_level`, and it is
the same for every agent (Project Manager, Founder Assistant, HR, Delivery
Manager, Risk Analyst, or any pack). Agent markdown files carry no mode field.

A mode narrows authority; it never widens it. Approval rules, automation
levels, and destination restrictions apply unchanged on top. The guarantees
below are enforced server-side by `waffle_os.mode_policy` and the
coordinator, not by prompt wording alone.

## Guardrails

- **Guide — artefact writes are gated, not just discouraged.** A proposed
  `memory_write` / `decision_log_append` without an explicit update request
  in the user's message becomes an inert "Preview (not applied)"
  recommendation. The preview is not consent: the only way it can enter
  the commit pipeline is a separate, authenticated **Apply Proposed
  Changes** approval that is version-bound to the exact artefact the
  preview was made from. If the artefact changed since the preview, the
  click is refused with a stale-preview reason — never an overwrite.
  Background (watcher/scheduler/connector) side effects are denied
  outright. An unrequested `external_message` becomes a private "For you
  to follow up (not sent)" note, exactly as in Assist.
- **Guide coaching is private, bounded, and dismissible.** Replies on
  conversational surfaces get at most three next actions from a curated
  best-practice playbook, matched to the request, with a "say *dismiss
  <topic> tips* to stop these" hint in the header. The `dismiss <topic>
  tips` chat command stores a permanent `(user, playbook entry, artefact)`
  record in `config/coaching-dismissals.json`; the tip never resurfaces
  for that user on that artefact. On a shared Slack channel coaching
  arrives as a DM with a pointer in the channel; Teams, OpenClaw, and any
  surface without a verified private route show the pointer only — the
  body is never inlined into a shared conversation. Background triggers
  never produce coaching.
- **Every gate decision leaves a receipt.** Each `ModePolicy.evaluate()`
  call — in every mode — appends a decision receipt to
  `logs/decision-journal.jsonl` before the action it governs may execute:
  actor, origin, mode, action type, target, decision, and a reason code
  from the reason catalog, never content bodies. The tray's **Decision
  Log** settings screen renders the journal newest-first with a
  plain-language explanation and next step per row; `/v1/decisions` serves
  the same receipts, requester-scoped like `/v1/events`.
- **Delegate unattended writes require an explicit scope.**
  `delegate_scope` in `config/runtime.yaml` lists the vault-relative
  artefact prefixes Waffle may maintain without being asked (plus an
  optional owner/recipient). With no scope, background writes are held back
  with a reason. Interactive requests are unaffected — scope gates
  unattended maintenance, not the user's own instructions.
- **A switch to Guide invalidates pending side-effect approvals.**
  Approval requests are tagged with the mode they were created under. When
  the mode becomes Guide, pending Assist/Delegate write/send approvals are
  cancelled on the next tick (and at startup); a stale or replayed approval
  click is revalidated at resume time and can never commit. Switching back
  does not revive them.
- **Private outputs are requester-scoped in the daemon API.** `/v1/events`
  withholds outputs flagged private (coaching, follow-ups) unless the caller
  passes the matching `?requester=`. Unauthenticated public webhook calls
  (Paperclip, OpenClaw) trigger no run and receive an empty `401` body.
- **A vault admin can manage the mode.** Setting `usage_mode_managed_by:
  "Vault Admin"` (any display name) in `config/runtime.yaml` makes the
  Settings Mode screen read-only — active mode shown with a "Managed by …"
  badge — and rejects direct `save_usage_mode` writes. The mode stays
  vault-wide; there are no per-user overrides.

## Where the mode applies

| Path | Unset mode | Guide / Assist / Delegate |
| --- | --- | --- |
| Skill prompts (`SkillsEngine._fixed_sections`) | No extra section; prompt is unchanged | One shared `## Usage mode` section right after `## Agent` (text in `src/waffle_os/usage_mode.py`) |
| Greetings and capability answers | Unchanged reply | One stance sentence added; no LLM call |
| Assist: model-proposed `external_message` the user did not ask to send | Approval request, as today | Shown to the requester as a "For you to follow up (not sent)" note; no approval request, nothing sent. In a shared Slack channel the note is a direct message, not a channel post |
| Delegate: `external_message` | Approval request | Approval request (the gate is never bypassed) |
| Watchers and connector file changes | Watcher nudges use the available proactive slot; connector changes are polled each tick | Same, except Delegate with **Daily** or **Weekly** cadence holds both back |


## Delegate cadence

`As it happens` runs watcher-driven artefact updates (roadmap, decision
log, connector files) when a nudge slot is free. A scheduler that already
posted uses that tick's slot, so the update waits. `Daily` and `Weekly`
hold them back and release one batch per window. A batch reports the net
change since the last processed baseline, so a file created and deleted
between polls is not reported. While the window
is closed, watchers keep a baseline so no change is lost; when it opens, the
accumulated changes drain (one nudge per tick) and the window is stamped in
`tmp/usage-cadence-state.json`, which survives restarts. Markdown watchers
persist their last-processed hashes in `tmp/watcher-state.json`, including
changes still waiting behind the one-nudge cap. Connector providers are not
polled while the cadence window is closed, so their pending changes are not
drained into a process-local queue during the wait. Scheduler jobs keep their
own schedules. Cadence never changes the wording of a chat reply.

## Prompt budgets

`waffle validate` sizes each agent/skill pair against the saved mode. A pair
that fits today but whose required sections would exceed the budget once the longest mode section is added

gets a warning, so a tight custom budget is visible before someone picks a
mode in Settings.
