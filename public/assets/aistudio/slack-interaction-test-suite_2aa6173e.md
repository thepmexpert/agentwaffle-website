# Slack interaction test suite

The manual battery to run against every release tag before it ships,
paired with the automated tests that pin each defect class. Written from
the v0.1.21 verification pass (2026-11-22); expected results below assume
all four follow-up fixes merged (#223-#226). Each case names the automated
test that keeps it green between releases.

## Running it

`scripts/release_battery.py` runs A5 and stages B-D against a frozen build with one
fresh vault, prints PASS/FAIL/SKIP per row (same ids as this document) and exits
non-zero on any failure:

    python3 scripts/release_battery.py --tag v0.1.26            # stub brain, no Slack
    python3 scripts/release_battery.py --tag v0.1.26 --llm-env ~/.waffle/.env.local \
        --slack-env ~/.waffle/.env.local --home-channel C0123456789 --slack-watch 600

The vault, `serve.log` and `summary.json` stay in a work directory (path printed
last). C2.3-C2.5 still need a human in Slack: with `--slack-watch` the battery
proves C2.0-C2.2 (token, bridge, briefing) and checks every mention you send while
it watches. A1-A4 stay in `gh`; `tests/test_release_battery.py` pins the parsers.

The watch identifies a real mention by the markers the mention path actually
persists: the Slack adapter never writes its inbound event (it hands it straight
to the coordinator), so every stored event for a mention is coordinator-sourced
under a bare uuid correlation id — no `req-` prefix — and delivered entries carry
your channel plus the `slack` surface. A mention that pauses for approval emits
nothing visible (an empty `output_ready` with your channel in its context) and is
counted as a pause for you to confirm, not a failure. Scheduler and watcher runs
keep their own source on their trigger event and post surface-less output to the
home channel, which is how the watch tells them apart.

## A. Pipeline pre-flight (~2 min)

| # | Check | Expected |
|---|---|---|
| A1 | Tag SHA equals `main` SHA (`gh api repos/<org>/<repo>/git/refs/tags/<tag>` vs `.../commits/main`) | identical |
| A2 | `build-release.yml` run on the tag push | all jobs success |
| A3 | mac leg runner (`gh api .../actions/runs/<id>/jobs`, raw API — `gh run view` hides it) | `runner_name: mac-mini-m4`, not a hosted image |
| A4 | Release assets on the private repo and the public mirror | tarball + SHA256SUMS + win assets, no draft |
| A5 | Download from the PUBLIC mirror (the user path) and `shasum -a 256 -c SHA256SUMS --ignore-missing` | checksum OK |

## B. Install battery (fresh vault, ~5 min)

Work in a scratch dir; never reuse an old vault. Reset a restrictive shell
`umask` first: the onefile binary's PyInstaller extraction FAILS under
`umask 177` (v0.1.21 finding; `Failed to extract libpython: Permission
denied` on every command). Do NOT write the daemon token before B3 — B3
runs on a bare vault and its "daemon token missing" FAIL is required; the
token step is battery row B4.

| # | Command | Expected |
|---|---|---|
| B1 | `./waffle --version` | stamps the tag |
| B2 | `./waffle --root <vault> init-root` | exits 0, 86 files, 0 kept |
| B3 | `./waffle --root <vault> doctor` (bare vault, no tokens, daemon not running) | exactly 4 applicable FAILs by design: daemon token missing, runtime /healthz unreachable, approval roles unbound, LLM stub; Slack NA ("did not choose Slack" — the shipped `config/slack.yaml` template is NOT a choice; pinned by `tests/test_doctor.py::test_slack_na_on_bare_vault_with_shipped_template`) |
| B4 | Write the daemon token to `.env.local` with `chmod 600` (only now — after B3's bare-vault FAIL) | token file exists, mode 600 |
| B4a | `./waffle --root <vault> serve` on the token-only vault, then a listener check: `lsof -nP -iTCP:23166 -sTCP:LISTEN` (mac/linux) or `netstat -ano \| findstr :23166` (Windows cmd; `Get-NetTCPConnection -LocalPort 23166 -State Listen` in PowerShell) | Activation gate: prints `serve deferred: configure an LLM base URL before starting the daemon (…)`, exits 0, nothing listens. Pre-gate tags (before v0.1.23) skip this row (the rig reports SKIPPED) |
| B4b | Activation values in `.env.local`: a brain, which is either a real `WAFFLE_LLM_BASE_URL` / `WAFFLE_LLM_API_KEY` / `WAFFLE_LLM_MODEL`, or the stub opt-in `WAFFLE_ALLOW_STUB_BRAIN=1` (what the wizard writes when the LLM step is declined). The release battery's stub recipe adds `WAFFLE_LLM_BASE_URL=stub://battery`; the `stub://` scheme degrades to the stub brain and logs one rejection warning (D5). A channel is optional: the local surface (`ask` / `chat` / MCP) counts, so a CLI-only battery needs no channel; use real Slack tokens for C2 | the gate accepts the stub opt-in on its own (#278); earlier builds read only the base URL. A vault with 0 agents and 0 skills is refused with `serve failed: vault is hollow` (exit 1) even when activated |
| B5 | `./waffle --root <vault> status` (queries the daemon — run after B8's `serve` is up) | counts: 28 skills / 5 agents / 7 rules / 2 watchers / 9 schedulers; version stamp |
| B6 | `./waffle --root <vault> demo` then `search "roadmap milestone"` | stub brain: `1.091 projects/northstar-roadmap.md` then `0.0 projects/project.summary.md`; real brain pins the same name order only (the demo doc's text, and its score, come from the model) |
| B7 | `./waffle --root <vault> tick` twice | first fires the 3 baseline jobs (`daily_inclusive_language_scan`, `hourly_project_health`, `startup_briefing`; `batch_candidate_screening` now ships in `packs/human-resources`); second returns `[]` (persisted state) |
| B8 | `./waffle --root <vault> serve` + `curl /healthz` | `{"ok":true,...}`; then `status` shows brain, bridge state, vault counts |
| B9 | `./waffle --root <vault> ask "What is the current status of the Northstar project?"` | ONE answer (post-#223); pre-fix this printed two identical "Stub analysis complete." blocks |

## C. Interaction battery

### C1. CLI conversation (stub or real brain)

| # | Action | Expected |
|---|---|---|
| C1.1 | greeting ("hello", "hey") via `./waffle --root <vault> ask` and the `waffle chat` REPL — the same text as C2.3 sends to Slack | one deterministic conversational reply ("Hi! I'm ..."), no task skill, `llm_calls` 0, no approval raised (pinned: `tests/test_conversational_requests.py`, Slack + local surface). v0.1.25 finding: every CLI greeting planned `project_health_review` + `status_update_draft` — two LLM calls and two pending approvals per "hello" |
| C1.2 | task request ("draft the weekly status update") | single answering agent, real skill runs, one delivered message per distinct output |
| C1.3 | repeat C1.2 | same delivered set, no duplicate identical lines (pinned: `tests/test_duplicate_delivery.py`) |
| C1.4 | capability question ("list all of your skills", "what can you do?") | "Here's what I can do:" + the agent's primary-skill list, no task skill, `llm_calls` 0 (pinned: `tests/test_conversational_requests.py`) |

### C2. Slack-visible (real tokens, requires the bundled bridge deps — #226)

Setup: real `SLACK_BOT_TOKEN` + `SLACK_APP_TOKEN` in `<vault>/.env.local`
(no quotes, no spaces), `config/slack.yaml home_channel` set, bot `/invite`d
to the channel. Run `serve`. Check the tokens first — a stale app answers
`auth.test` with `account_inactive` and the bridge can never connect (v0.1.25
macOS battery: the Mac's stored tokens were dead, so C2 could not run there);
mint a fresh app with `waffle slack-manifest --socket` and a workspace owner
before the sitting.

| # | Action | Expected |
|---|---|---|
| C2.1 | serve log at startup | `connected as @<bot>` — `status.slack_bridge.state == "connected"` |
| C2.2 | first daemon tick (~60s) with empty scheduler state | startup briefing posts ONE message to `home_channel` via the real brain |
| C2.3 | human mention "@<bot> hello" (a real user — app-authored messages are dropped by the bridge's `bot_id` filter) | one threaded conversational reply |
| C2.4 | human mention "@<bot> what is the status of <project>?" | one threaded answer; with a real brain each DISTINCT skill output is its own message, no byte-identical duplicates |
| C2.5 | Approve/Reject on an approval card, as an identity bound in `config/approvers.yaml` | resolution message; unbound identities must not silently no-op (watch this class: v0.1.16 finding) |
| C2.6 | restart serve, mention again | replies continue; no re-delivery of old messages (delivery dedupe by `channel:ts`) |

### C3. Scheduler coexistence (the CLI tick vs daemon tick class)

| # | Action | Expected |
|---|---|---|
| C3.1 | boot `serve` on a vault with NO `tmp/scheduler-state.json`, then run `waffle tick` once, then wait 2 tick cycles | each job fired exactly once per interval — the daemon's first loop tick must NOT re-fire the CLI's jobs (pinned: `tests/test_scheduler_state_reload.py`) |
| C3.2 | `waffle tick` twice more | `[]` both times |
| C3.3 | `status` | `ticks_completed` advancing ~1/min; `last_tick_error` null |

## D. Debug / event-store verification (the ground truth)

Visible output lies; `logs/events.jsonl` does not.

| # | Check | Expected |
|---|---|---|
| D1 | group events by `correlation_id`; count `outputs[]` per `output_ready` | one output per distinct skill result; byte-identical pairs collapsed (pre-#223 this showed `outputs=2, unique_texts=1`) |
| D2 | `scheduler_job_triggered` timestamps per job | never twice within one interval without a user `tick` between them (cross-check `tmp/scheduler-state.json` and `status.ticks_completed`) |
| D3 | suppressed-delivery telemetry | an `info` line "suppressed duplicate delivery from skill ..." explains any missing message |
| D4 | `waffle replay --limit 20` | clean trail: request → skill started/completed → output_ready; no unhandled errors |
| D5 | `logs/traces.jsonl` / `logs/logs.jsonl` | no stack traces, no repeated warn spam (uvicorn /healthz access lines are cosmetic noise). With the B4b stub recipe, exactly one `rejecting LLM provider config` warning line is expected (the stub opt-in downgrades it from error); any other error-level line fails |

## Known defect classes to watch on new packs/configs

- Approval rules referencing roles with no bound identity (`unbound_roles`
  diagnostics) — every gated action stays pending and clicks die silently.
- Scheduler jobs pinning skills outside the routed agent's allowlist
  (`not in the allowlist of agent ...` warn) — the job fires, produces no
  output, and only the warn line explains it. The baseline pack shipped
  one such dead job until the fix (v0.1.22 battery finding; pinned by
  `tests/test_scheduler_skill_allowlist.py`, which asserts the invariant
  for every active job via the same `authorize()` gate).
- Set-but-empty env var overriding `.env.local` — run serve from a fresh shell.
- `.env.local` quoting: `KEY="value"` fails the token prefix check and counts
  as "no tokens" by design.
- Dead Slack tokens (`auth.test` → `account_inactive`): the bridge logs the
  refusal and nothing reaches Slack; check tokens before blaming the build.
- `serve` exits 0 without binding: that is the activation gate deferring,
  not a crash. Give the vault a brain: an LLM base URL or the stub opt-in
  (B4b).

## Sign-off

Ship the tag only when: A1-A5 pass, B1-B9 pass (B4a/B4b included), C1 all pass, C2 passes on at
least one OS with the bundled deps (Windows today; mac/linux from the build
that carries #226), C3 passes, and D1-D5 show a clean trail. File any
deviation as a defect with the event-store evidence attached before tagging.
