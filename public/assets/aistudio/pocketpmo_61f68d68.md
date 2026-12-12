# PocketPMO schedule verification

Waffle drafts a project plan in Slack. When the organization has PocketPMO
verification, Waffle sends the plan to PocketPMO over MCP and gets back a
probabilistic go-live forecast (P50, P80, P90, target-date probability, risk
drivers) worked out on the right country and project calendar. Without it, or
while PocketPMO can't be reached, Waffle still delivers the whole draft.

This page covers the Slack flow (`src/waffle_os/projectbuild/`) and the
connection under it (`src/waffle_os/pocketpmo/`).

## Setup

### From Agent Waffle Settings (recommended)
1. Open **Waffle Settings → PocketPMO**.
2. Either click **Connect PocketPMO in Browser** to authorize your organization at `https://app.pocketpmo.com`, or paste your PocketPMO API key (org-prefixed keys like `ppmo_live_<org_id>__…` fill in **Organization ID** automatically).
3. Click **Verify connection** to inspect your plan tier, remaining verifications, and governed project quota via `get_capabilities`, then click **Save changes**.

Waffle uses the Cloudflare Edge MCP endpoint (`https://mcp.pocketpmo.com/mcp`) by default, writes `PPMO_API_KEY` to `.env.local` (mode `600`), and saves non-secret organization metadata to `config/pocketpmo.yaml`.

### Headless / manual YAML setup
1. Copy `config/pocketpmo.yaml.example` to `config/pocketpmo.yaml` and set `organization_id` (and `endpoint`, defaulting to `https://mcp.pocketpmo.com/mcp`).
2. Put the API key of the organization's Waffle service account in `.env.local` as `PPMO_API_KEY` (or the variable `token_env` names).

One Waffle install serves every Slack channel (and local `waffle mcp` / Claude Cowork tools) through one PocketPMO organization. Each "build me a project" thread is its own project, so one channel can hold several.

## Building a plan from files in Slack

Drop Markdown (`.md`) or CSV files in a channel or DM and ask Waffle, for
example `@Waffle build me a project from these`. Up to 10 files, 1 MB each,
3 MB in total; other formats are named back as skipped. Waffle needs the
`files:read` bot scope: **reinstall the Slack app** after upgrading so the
workspace grants it.

Waffle reads, all in the request's thread:

- **Markdown**: the first `#` heading is the project name; `Start date:`,
  `Target go-live:`, `Country:` (two-letter code) and `Non-working days:`
  lines set the calendar; sections such as Objectives, Scope, Deliverables
  and Stakeholders become the PID; bullets under Risks, Assumptions, Issues
  and Dependencies become the RAID log (`(probability: 40%, impact: 15d,
  owner: X, related: Task or Workstream)`); bullets under a Workstreams,
  Tasks, Plan or WBS heading become work packages, one subheading per
  workstream (`- Build API (10d) after: Design`, or `(3/5/8)` for a range).
  A dependency is only `after:`, `depends on:` or `dependencies:`; words such as
  "needs" stay in the task name. A start date, country or holiday written as
  a bullet is the calendar, not a work package. `Non-working days:` keeps
  dates that contain a comma (`December 25, 2026, January 1, 2027`).
  With no plan section, the Deliverables become the work packages.
- **CSV**: a task sheet needs a Task (or Name) column, and may have ID or WBS,
  Workstream, Duration or Most likely, Optimistic, Pessimistic, Depends on,
  Owner and Description. A sheet with Probability, Impact or a Type column of
  risk/assumption/issue/dependency is read as the RAID log.

It posts a draft PID, the RAID log, the work breakdown with dependencies and a
Mermaid Gantt (most likely durations, weekends and listed days off excluded),
and names anything it could not use. The Gantt uses the most likely
durations verification would send, and labels a bar whose documents gave no
estimate. A dependency loop stops the build with the loop spelled out.

### Modes

Add `--mode guided`, `--mode delegate` (or "guided mode", "in delegate mode" / "use delegate mode") to
the request; Assist is the default.

- **Assist** suggests a three-point range per work package with a reason
  (from the configured model, else a fixed spread around the documented
  duration, else a low-confidence 10-day placeholder). Buttons: **Accept &
  Verify**, **Adjust** (reply with `wp-2: 15/25/45`, `country: IE`,
  `start: 2027-01-11`, `target: 2027-06-01`) and **Switch to Guided**.
- **Guided** opens one thread per workstream (at most five; the rest share an
  "Other workstreams" thread) asking what could go wrong and for estimates.
  Replies give estimates (`wp-1: 4/6/10`, or `optimistic 4, most likely 6,
  pessimistic 10` when the workstream has one work package), risks (one per
  line starting with `-`) and rationale. A risk is linked to the work packages
  the line names. "Thanks" does not count as an answer, and the same risk
  sent twice is recorded once. When every thread has an estimate or a risk the
  estimates come back to the main thread to accept; **Synthesize & Verify**
  goes with what is there.
- **Delegate** fills every gap itself, records each assumption, and verifies
  at once when the request carries `--mode delegate`: that flag is the consent
  for that one verification. The flag counts only on a plain command: at the
  start or end of one imperative clause that opens with build, draft, plan,
  make, create, run, verify, schedule or estimate ("build the plan --mode
  delegate"), unquoted, and not negated, asked about, explained or reported
  ("the syntax for --mode delegate" and "my colleague typed --mode delegate" do
  not count). A flag inside quotation marks does not count either, including
  when the quote opened on an earlier line. Asking for Delegate in words ("in
  delegate mode"), or any less clear mention, waits for one Accept & Verify click.

Ranges written in the documents are facts. Anything Waffle adds (an estimate,
the country, the start date, a risk's probability and impact) goes in the
assumptions ledger with its source (`team`, `llm`, `template`) and
confidence. Without a country Waffle uses `US` at low confidence; reply
`country: XX` to change it.

### Verification

A billable verification only follows a click, or Delegate. Waffle checks
`get_capabilities` (free) first. Results:

- **Verified**: a forecast card with P50, P80 and P90 (calendar days past or
  before the target), the target hit probability, the schedule health score,
  the top three risk drivers and the critical path. Its buttons:
  - **View Assumptions** posts the assumptions ledger that was verified,
    grouped by source (team, documents, templates, Waffle's estimates), and
    any mitigations applied so far. A long ledger is shortened so those
    mitigations stay on the message; if some are left out, the message says
    how many. Free: nothing is sent to PocketPMO.
  - **Add Mitigation** makes the thread take mitigations, one per line:
    `mitigate r-1: Add a second vendor; probability -20%; impact -3d; because
    it slipped twice` lowers a RAID risk, and `mitigate wp-2: Pair two
    developers; -1/-2/-3` shifts a work package's estimate in working days.
    A shift is a signed change (`-1/-2/-3` or `+1/+2/+3`). A bare `1/2/3` is
    how Adjust sets a duration, so that line is left out. The staged card
    shows the probability and impact a risk change leaves behind. Each line
    is checked against the contract and against the estimate after the
    mitigations already accepted, including earlier lines in the same
    message, before anything is sent. `clear mitigations` drops the ones not
    yet sent. **Re-verify** (billable, always a click, even in Delegate)
    calls `reverify_with_mitigations` on the latest forecast and posts a new
    card with how far P50, P80 and P90 moved in working days and the target
    probability before and after. The next mitigation builds on that new
    forecast.
  - **Open in PocketPMO** links to the run (https links only).
- **Not licensed**: Waffle's own single estimate and an **Upgrade PocketPMO**
  link, plus **Verify after upgrading** (or **Re-verify after upgrading**).
  Nothing was charged, so that click uses a fresh idempotency key.
- **Not set up or rejected**: Waffle's own single estimate of the finish date
  (most likely durations, Monday to Friday minus the listed days off, no
  national holidays, no uncertainty) and the reason.
- **Unreachable**: the same plan is kept, with its idempotency key, and
  **Verify once connected** sends that exact call again. A forecast that was
  saved but not posted is posted again without a second call. A claim left
  `verifying` with nobody still sending it (a crash) can be retried after
  five minutes, on the same key. A key older than 30 days is not replayed.
  Re-verify works the same way: the exact arguments are kept under one key,
  queued when PocketPMO is unreachable, and replayed by **Verify once
  connected** or **Retry re-verify**. An answer Waffle cannot read is
  replayed under that same key, so a stored result is charged at most once.
  A refusal before a charge (not licensed on a new request, or a request
  PocketPMO would reject) drops the key. A replay refused because the quota
  is already used keeps its key until PocketPMO resolves that request.
  **Re-verify** comes back when the waiting mitigations change;
  **Re-verify after upgrading** stays on the card.

The end-to-end tests (`tests/test_projectbuild_e2e.py`) run the whole flow
through the real MCP client against a fake PocketPMO server on loopback
(`tests/fake_pocketpmo.py`): forecast, assumptions, mitigation and re-verify,
a lost reply replayed without a second charge, offline and Verify once
connected, unlicensed and upgrade, and Delegate's consent rule.

Each build is saved in `pocketpmo/builds/` in the Waffle folder, so buttons
keep working after a restart. Document text is shown only in the thread it
came from and sent only to the configured model and to PocketPMO; it is never
written to the logs.

In hosted (multi-workspace) installs, replies in a build's threads must
mention Waffle, because hosted installs act only on mentions.

## The shared contract

The tools, payloads, error codes and retry policy are the shared contract
`@pocketpmo/mcp-contract` from thepmexpert/pocketpmo-mcp. Waffle vendors its
JSON files into `src/waffle_os/pocketpmo/vendor/` and its golden fixtures into
`tests/fixtures/pocketpmo_contract/`:

```
python scripts/sync_pocketpmo_contract.py <path-to-pocketpmo-mcp-checkout>
```

Never edit the vendored files by hand: `SOURCE.json` records the commit and a
hash of every file, and the tests fail on any change. `contract.py` ports the
contract's validator, so Waffle checks a payload exactly the way PocketPMO
does. Every fixture runs in `tests/test_pocketpmo_contract.py`.

## Calls, errors and retries

- `PocketPMOClient` speaks MCP 2025-06-18 over HTTPS, one JSON-RPC message per
  POST. It checks each request against the contract before sending (a bad
  payload never costs a verification) and each result after it arrives.
- The API key goes only in the `Authorization` header. It never appears in a
  payload, an error, a repr or a log line; neither do response bodies.
  Redirects are refused, and plain http is allowed only on this machine and
  never goes through a proxy. After `initialize` the client sends
  `notifications/initialized` before its first tool call.
- `call_with_retry` follows the contract: it retries `-32004`, `-32500`,
  timeouts and dropped connections after 500, 1500 and 3500 ms, then gives up
  with `verify_once_connected`. Every other error gives up at once with its
  catalog action (`upgrade`, `reconnect`, `fix_input`, ...). HTTP 401/403
  read as `UNAUTHORIZED`; 429 and 5xx as a dropped connection.
- Billable calls carry an idempotency key made once per logical request and
  reused for every retry, so PocketPMO charges at most once.

## Verify once connected

`call_with_retry` does not save anything: it returns a `CallOutcome`. The
project build stores an unreachable billable call in `VerificationQueue`
(`pocketpmo/queue.json` inside the Waffle folder: the call, its key, the
channel and the thread) and keeps the same bundle on the build. **Verify once
connected** replays that bundle unchanged. PocketPMO keeps keys for 30 days,
so an older entry is never replayed: Waffle asks the team to verify again,
which makes a new key.
