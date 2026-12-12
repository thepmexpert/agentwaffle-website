# Agent Waffle v1.0 — Feature Highlights & Website Copy Guide

> **Purpose:** Ready-to-use product highlights, feature cards, and release notes capturing Agent Waffle v1.0's shipped capabilities — combining the major pillars landed over the past week (PRs #321–#368) with the v1.0 Business MVP Stand-Out release. Every claim below corresponds directly to shipped, tested code.

---

## Website Hero & Positioning Callouts

- **Headline:** *The AI Project Management Layer That Earns Your Trust.*
- **Subheadline:** *Agent Waffle connects to your Slack, local project docs, spreadsheets, MS Project plans, and Jira — keeping status, risks, promises, and stakeholder updates grounded in plain Markdown memory you control, with human approval before anything leaves the room.*
- **Three Core Pillars:**
  1. **Zero-Hallucination, Source-Cited Memory** — Plain Markdown vault + SQLite FTS5 search, strict project boundaries, and a `no_data` grounding contract that refuses to fabricate `[TBD]` status reports when evidence is missing.
  2. **Earned Autonomy with Byte-Exact Undo** — Start in Shadow Mode, approve external messages and file updates in Slack with one click, grade results with emoji reactions, and undo any vault write byte-for-byte.
  3. **Runs Locally, Speaks Any Brain** — Desktop tray app for Windows & macOS, Zero-YAML Settings, and native support for Anthropic (Claude), OpenAI, OpenRouter, and local Ollama models.

---

## Website Feature Cards (Ready for Landing Page / Features Page)

### 1. Day-1 Project Onboarding — Greenfield *and* In-Flight Projects
**Hook:** *Start from a blank brief or drop Waffle into a project that's already six months in.*

- **Onboard Existing Channels & Doc Folders (`/waffle onboard`):** Point Waffle at an active Slack channel (`#proj-alpha`) and/or a local folder of existing project docs (`.md`, `.txt`, `.csv`, `.xlsx`, MS Project `.xml`). Waffle scans recent messages, shared files, and spreadsheets to build a source-cited **Day-1 Project Health Snapshot**, extract open commitments, and propose a baseline project file + milestone tracker.
- **Greenfield Charter & Schedule Builds (`/waffle create`):** Paste a project brief or upload notes in Slack to draft a sponsor-ready Project Charter (`projects/<slug>.md`) and milestone CSV (`trackers/<slug>-milestones.csv`) — or run interactive `Guided`, `Assist`, or `Delegate` builds.
- **PocketPMO Monte Carlo Forecast Verification:** Turn uploaded Markdown/CSV plans into a structured WBS and run Monte Carlo schedule verification right from Slack, complete with interactive Forecast Cards, explicit assumptions, and one-click mitigation re-verification.

> **Why it stands out:** Most AI assistants force you to copy-paste context into a chat box every Monday morning. Waffle ingests where your project already lives and turns it into durable, source-cited memory on Day 1.

---

### 2. Zero-YAML Desktop Setup & Bring Your Own Brain
**Hook:** *Install, pick your AI provider, connect Slack and trackers — without ever touching a config file.*

- **All-in-One Tray Settings UI:** Configure Slack Bot Profile, Home Channel (`C...`), Project Manager & Founder approver IDs (including one-click *"Use Project Manager ID as Founder"* and single-operator `/waffle claim-founder` in DM), and manage file or Jira trackers directly from the desktop Settings window.
- **Native Anthropic (Claude), OpenAI, OpenRouter & Local Models:** First-class support for native Anthropic `sk-ant-...` keys (`/v1/messages`) alongside OpenAI-compatible gateways and local Ollama servers — with one-click provider presets and a live **Test Connection** button right in Settings.
- **Hardened System/User Prompt Separation:** Trusted skill instructions travel strictly in the `system` channel while untrusted Slack messages, attachments, and tracker data stay isolated in the `user` channel across both OpenAI and Anthropic.
- **Quiet In-Tray Update Notifications:** Background, fail-silent update checks let desktop users know when a new GitHub Release is ready without interrupting work.

> **Why it stands out:** No vendor lock-in, no mandatory cloud subscription, and no YAML syntax errors blocking a busy PM's first five minutes.

---

### 3. Live Tracker Sync & Memory Drift Detection
**Hook:** *When Jira or a roadmap spreadsheet disagrees with what the team said in Slack, Waffle catches it.*

- **Spreadsheet, MS Project & Jira Connectors:** Reads `.csv` and `.xlsx` roadmaps, Microsoft Project `.xml` exports, and live Jira boards (cached locally so Waffle stays fast even when Jira is slow).
- **Office-Hours Sync Schedule & Sync Now:** Control refresh frequency, working hours, days of week, and time zone directly in Tray Settings — or click **Sync Now** anytime.
- **Side-by-Side Drift Heads-Up Cards:** Whenever a tracker date, status, or owner diverges from Waffle's memory, Waffle sends a clean **Save / Skip** Slack card showing *"I remember"* vs. *"The tracker says"* — memory only changes when you confirm it.
- **Governed Local Tracker Creation & Slack Upload:** When you ask Waffle to create or update a milestone tracker (`trackers/*.csv` or `.md`), Waffle writes it cleanly under governance and can share it straight back into Slack.

> **Why it stands out:** Projects rarely fail because of one big disaster — they fail from silent drift between meetings, Slack threads, and the tracker. Waffle makes drift impossible to miss.

---

### 4. Human-in-the-Loop Governance & Cross-Channel Stakeholder Delivery
**Hook:** *Draft privately in `#pm-ops`, approve once, deliver cleanly to `#exec-updates`.*

- **Cross-Channel Stakeholder Delivery:** Ask Waffle in a DM or ops channel to draft an executive update for `#exec-updates`. The Slack Approval Card previews **both** the exact destination channel and the draft text before anything sends; clicking **Approve** posts cleanly to the target channel and confirms delivery in your originating thread.
- **Shadow Mode for Safe First-Week Evaluation:** Fresh installs start in Shadow Mode so you can see exactly what Waffle *would* write or send — with zero risk of unreviewed edits or messages.
- **Earned Autonomy Ladder & Slack Reaction Grading:** Grade Waffle's outputs with Slack emoji reactions. As trust builds on repeatable low-risk updates, Waffle can earn auto-apply permissions while keeping external sends strictly approval-gated.
- **Byte-Exact Undo:** Every automated or approved vault write captures a pre-write snapshot. Click **Undo** on the Slack confirmation card (or run `/waffle undo last`) to restore the exact prior file bytes and step back to ask-first mode.

> **Why it stands out:** Binary "all-manual vs. full-autopilot" tools break trust. Waffle gives PMs a dial (`Guide` → `Assist` → `Delegate`) backed by hard approval gates and instant rollback.

---

### 5. Inspectable Memory, Fast Search & Proof-Backed ROI Dashboard
**Hook:** *See everything Waffle knows, correct it in seconds, and measure real hours returned.*

- **Plain-English Memory Controls (`/waffle memory`, `correct`, `forget`):** Ask *"What do you know about Alpha?"*, correct a slipped date in one line, or forget stale context — stored as readable Markdown files indexed with SQLite FTS5 full-text search.
- **Multi-Step Read-Only Lookups & Strict `no_data` Grounding:** Before answering status or health questions, Waffle runs bounded read-only lookups across memory, trackers, and Slack (`slack_scan`, `tracker_search`, `project_folder_scan`). If the vault has no evidence, Waffle says so plainly instead of fabricating `[TBD]` boilerplate.
- **Net Hours Returned Dashboard:** Built-in Tray Settings KPI dashboard tracks estimated hours returned *minus* human review time — counting only completed, delivered, human-verified work while transparently listing uncounted runs.

> **Why it stands out:** Every number on the dashboard is backed by an auditable execution receipt — giving PMOs and founders honest ROI metrics instead of vanity token counts.

---

### 6. Security-First Agent Gate & Portable Domain Packs
**Hook:** *Let coding and cowork agents collaborate with your PM layer — without handing them your keys.*

- **Agents Ask Waffle Before Acting (Daemon Approval Gate):** External agents (Claude Code, Codex, Cowork, OpenClaw) route high-risk proposals through Waffle's `waffle serve` approval engine without ever holding workspace secrets or raw write credentials.
- **Trigger-Run Injection Rails:** Unattended runs triggered by watchers or schedulers are clearly labeled *"Started by …, not by a person"* on Approval Cards and never gain silent execution authority; expired approvals and broken rules always fail closed.
- **Focused Core + Portable Optional Packs:** Ships lean for Project Management out of the box, with extended domain suites (such as the optional **Human Resources Pack**, `packs/human-resources`) cleanly modularised so teams install only what they need.

---

### 7. Verified Scope-Tradeoff Cards & Cryptographic Baseline Decision Ledger
**Hook:** *Stop absorbing silent scope creep — turn every "quick add" or vendor slip into a 3-option Slack decision backed by Monte Carlo maths and a SHA-256 baseline receipt.*

- **Native Slack Block Kit 3-Option Trade-Off Cards (`/waffle tradeoff`):** Type `/waffle tradeoff phoenix "Client requested SSO SAML (+5d)" --to #exec-updates` (or let the `scope_tradeoff_watch` skill flag scope creep and dependency slips). Waffle computes three mathematically grounded options right inside Slack:
  - **Option A — Paid Scope Add:** Schedule impact (`P50`/`P80`/`P90`, target-date confidence) plus optional commercial cost delta when both `currency` and `default_day_rate` are configured in `config/runtime.yaml` or an explicit cost and currency are included in the request (omitted cleanly for schedule-only internal PMOs).
  - **Option B — Cost-Neutral Scope Swap:** Identifies a deferrable non-critical work package (falling back to another candidate when none are off the critical path, or omitting Option B for single-package baselines) to offset the schedule impact at zero extra fee.
  - **Option C — Excused Delay:** Records client- or vendor-attributed schedule slips cleanly on the baseline ledger without unattributed blame.
- **PocketPMO Monte Carlo Verification + Deterministic Local Fallback:** Connects over `@pocketpmo/mcp-contract 1.2.0` to `cloudpocketpmo` for country-calendar Monte Carlo verification, credit-exempt trade-off re-verifications on already-verified baselines, and an `[Open in PocketPMO ↗]` deep link — and falls back seamlessly to a local seeded PERT/CPM Monte Carlo engine offline.
- **Immutable `Baseline v1 → v2` Snapshots & SHA-256 Receipts:** One click by an authorised Project Manager or Founder retires the Slack buttons, writes an immutable baseline snapshot (`memory/baselines/<project>/vNNN.json`), emits tamper-evident SHA-256 digest `.json`, `.md`, and printable `.html` decision receipts, indexes the decision in `memory/decision_log/`, and optionally delivers the approved update cross-channel (e.g., to `#exec-updates`).
- **Make / n8n-Ready HMAC-SHA256 Webhooks:** Optionally fires signed `decision.approved` webhooks (`WAFFLE_DECISION_WEBHOOK_URL` + `WAFFLE_DECISION_WEBHOOK_SECRET`, HTTPS-enforced) so approved scope changes trigger billing, change-order, or ERP automations automatically.

> **Why it stands out:** Status summaries tell you *after* a project slipped. Waffle + PocketPMO intercept scope creep and dependency slips at the moment they happen — giving PMs and founders defensible, math-verified trade-offs and a tamper-evident baseline audit trail.

---

## "What's New in v1.0" Release Summary (Changelog Highlights)

| Area | Shipped Capabilities |
|---|---|
| **Project Onboarding** | `/waffle onboard` channel + local docs folder scanning, `project_folder_scan` tool, Day-1 grounded Health Snapshot, PocketPMO Monte Carlo Forecast Cards (`Guided`/`Assist`/`Delegate`) |
| **Trade-Off & Baseline Ledger** | `/waffle tradeoff` Slack Block Kit 3-Option Trade-Off Cards, `scope_tradeoff_watch` skill, `@pocketpmo/mcp-contract 1.2.0` (`ChangeScenario` + credit-exempt re-verifications + `[Open in PocketPMO ↗]`), local deterministic PERT/CPM Monte Carlo fallback, immutable `Baseline v1 → v2` SHA-256 `.json`/`.md`/`.html` receipts, optional HTTPS HMAC-SHA256 `decision.approved` webhooks for Make/n8n |
| **Desktop & Setup UX** | Zero-YAML Tray Settings for Slack Approvers (`founder` / `project_manager_human`) & CSV/XLSX/MS Project/Jira trackers, `/waffle claim-founder` DM shortcut, in-tray GitHub Releases update notification, unified `v1.0.0` versioning, macOS notarization/stapling CI hooks |
| **AI Brain & Safety** | Native Anthropic Messages API client (`sk-ant-...`), Settings provider presets (OpenAI / Claude / OpenRouter / Ollama), Anthropic Test Connection probe, strict `system`/`user` message separation, `no_data` grounding contract |
| **Slack & Trackers** | Cross-channel `external_message` delivery with Approval Card destination + draft preview, proactive interim status updates, attachment ingestion, `slack_scan`, live Jira/CSV/XLSX/MS Project drift cards |
| **Governance & ROI** | Shadow Mode, Earned Autonomy Ladder, Slack emoji grading, byte-exact file Undo, Net Hours Returned dashboard, external agent governance gate (`waffle serve`), optional HR pack extraction |

---

## Website Copy Guardrails (Honesty Checklist)

When adapting these highlights for `agentwaffle.com`, social posts, or launch videos:
- **Do highlight** local-first Markdown memory, approval gates, byte-exact undo, native Claude + OpenAI + Ollama support, live Jira/spreadsheet/MS Project read-sync + drift detection, PocketPMO forecast verification, 3-Option Slack Trade-Off Cards with SHA-256 baseline receipts & HMAC webhooks, and cross-channel Slack delivery.
- **Keep boundaries clear:** Jira, spreadsheets, and MS Project integrations are currently **read-only sync + drift detection** (governed external write-backs to Jira/Linear and native meeting transcript `.vtt`/`.srt` drop-in are planned for the immediate post-v1.0 Fast-Follow release).
- **Teams / Paperclip / OpenClaw:** Keep Slack as the headline v1.0 chat surface; other adapters remain experimental / opt-in.
