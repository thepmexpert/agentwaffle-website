# Installation & Setup Guide

A step-by-step guide to installing waffle and running it for the
first time. No prior Python or DevOps experience required — every command is
shown exactly as you should type it, and each step tells you what success
looks like before you move on.

## What you are installing

waffle is an AI-native project management orchestration layer. It
reads a "vault" of plain Markdown/YAML files (skills, rules, agents,
watchers, schedulers) and runs a coordinator that routes requests — from
Slack, Microsoft Teams, Paperclip, OpenClaw, or Claude Cowork — to the right
PM skill (structured on industry-standard project and service management best practices), with human approval gates for
high-risk actions.

You can run everything locally and offline first; connecting chat platforms
and a live LLM comes later and is optional.

## Quick Start (90 seconds)

The source repository is private, so there is no public install script:
Windows uses the Setup installer, macOS and Linux install the prebuilt
binary manually from the public releases channel.

**macOS (app):** download `WaffleOS-macos-arm64.dmg` from the
[public releases page](https://github.com/thepmexpert/waffle-os-releases/releases/latest),
verify it against `SHA256SUMS` like any other asset, open it and drag
**Waffle OS.app** to **Applications**. The app is the menu-bar tray with the
`waffle` CLI bundled at `Waffle OS.app/Contents/MacOS/waffle`; steps 4 onward
are the same with that binary. The app is ad-hoc signed, so macOS blocks
its first launch: open it once, then go to **System Settings → Privacy &
Security**, scroll to **Security** and click **Open Anyway**.

**macOS / Linux (manual install):**

1. Open the
   [public releases page](https://github.com/thepmexpert/waffle-os-releases/releases/latest)
   and download the archive for your machine, plus the `SHA256SUMS`
   manifest from the same release:

   | Machine | Asset |
   |---|---|
   | Apple Silicon Mac | `waffle-macos-arm64.tar.gz` |
   | Linux x86-64 | `waffle-linux-amd64` |

   Intel Macs: there is no prebuilt asset — prebuilt macOS releases are
   Apple Silicon only. Build from source instead (see the README's
   "Prefer the manual path?" instructions: clone, venv, `pip install -e .`).

2. Verify the checksum before running anything (the line must end in `OK`;
   if it does not, re-download — do not skip this):

   ```bash
   grep waffle-macos-arm64 SHA256SUMS | shasum -a 256 -c -   # macOS
   grep waffle-linux-amd64  SHA256SUMS | sha256sum -c -      # Linux
   ```

3. Make it executable and check it runs. The Linux download is a raw
   executable — there is nothing to extract; the macOS downloads are tarballs
   that extract a `waffle` binary:

   ```bash
   # macOS (Apple Silicon):
   tar -xzf waffle-macos-arm64.tar.gz
   chmod +x waffle
   ./waffle --help

   # Linux x86-64:
   chmod +x waffle-linux-amd64
   ./waffle-linux-amd64 --help
   ```

   On macOS the first launch may be blocked by Gatekeeper — see the
   **macOS note** below before using Finder or `open`.

4. Create your vault and start the daemon. The frozen binary refuses to run
   against the vault bundled inside it (it is deleted on exit), so always
   pass `--root`. Copy the block for your download. The Linux binary is
   `./waffle-linux-amd64`; the macOS binary extracted in step 3 is `./waffle`.
   Later commands such as `waffle status` also need `--root` pointed at this
   vault. Without it the client uses the current directory, sends no daemon
   token, and the running daemon answers `unauthorized`. The daemon only
   starts once the vault has a brain (v0.1.23+): an LLM base URL, or the
   offline stub opt-in `WAFFLE_ALLOW_STUB_BRAIN=1` (`waffle install` writes
   it when you decline an LLM; `init-root` does not) — add it to the same
   `.env.local` before `serve`; chat channels are optional. Until then
   `serve` prints `serve deferred: ...` and exits without starting anything.

   macOS (the `waffle` binary from the tarball):

   ```bash
   ./waffle --root ~/waffle-vault init-root
   printf 'WAFFLE_DAEMON_TOKEN=%s\n' "$(openssl rand -hex 32)" \
     > ~/waffle-vault/.env.local
   # activation: your OpenAI-compatible endpoint + one channel's credentials
   # (keys for Slack/Teams/etc. are listed in section 9)
   printf 'WAFFLE_LLM_BASE_URL=%s\n' "https://api.openai.com/v1" >> ~/waffle-vault/.env.local
   printf 'WAFFLE_LLM_API_KEY=%s\n' "sk-..." >> ~/waffle-vault/.env.local
   printf 'SLACK_APP_TOKEN=%s\nSLACK_BOT_TOKEN=%s\n' "xapp-1-..." "xoxb-..." >> ~/waffle-vault/.env.local
   chmod 600 ~/waffle-vault/.env.local
   ./waffle --root ~/waffle-vault serve   # daemon on 127.0.0.1:23166
   curl http://127.0.0.1:23166/healthz     # {"ok":true,...} = you are up
   ```

   Linux x86-64 (the raw `waffle-linux-amd64` download — do not type `./waffle`):

   ```bash
   ./waffle-linux-amd64 --root ~/waffle-vault init-root
   printf 'WAFFLE_DAEMON_TOKEN=%s\n' "$(openssl rand -hex 32)" \
     > ~/waffle-vault/.env.local
   # activation: your OpenAI-compatible endpoint + one channel's credentials
   # (keys for Slack/Teams/etc. are listed in section 9)
   printf 'WAFFLE_LLM_BASE_URL=%s\n' "https://api.openai.com/v1" >> ~/waffle-vault/.env.local
   printf 'WAFFLE_LLM_API_KEY=%s\n' "sk-..." >> ~/waffle-vault/.env.local
   printf 'SLACK_APP_TOKEN=%s\nSLACK_BOT_TOKEN=%s\n' "xapp-1-..." "xoxb-..." >> ~/waffle-vault/.env.local
   chmod 600 ~/waffle-vault/.env.local
   ./waffle-linux-amd64 --root ~/waffle-vault serve   # daemon on 127.0.0.1:23166
   curl http://127.0.0.1:23166/healthz                 # {"ok":true,...} = you are up
   ```

**Windows:**

Download `WaffleOS-Setup-x64.exe` from the
[public releases channel](https://github.com/thepmexpert/waffle-os-releases/releases/latest)
(direct: `https://github.com/thepmexpert/waffle-os-releases/releases/latest/download/WaffleOS-Setup-x64.exe`).
**Verify the SHA-256** against the release `SHA256SUMS` before running:

```powershell
certutil -hashfile WaffleOS-Setup-x64.exe SHA256
# compare with the WaffleOS-Setup-x64.exe line in SHA256SUMS
```

Binaries may not yet be Authenticode-signed — Chrome/SmartScreen can warn
“dangerous download” or “Windows protected your PC”; choose **Keep** /
**More info → Run anyway** only after the checksum matches.

Double-click Setup (UAC elevation). Binaries land in
`C:\Program Files\WaffleOS\bin`. Your **vault, secrets, and logs** live under
`%LOCALAPPDATA%\WaffleOS\vault` (Start Menu → **Open vault folder** /
**Open logs folder**) — not under Program Files.

After Setup finishes, the **tray icon starts in this session**. Install
registers the background service (without starting it) and copies the
core PM skills into the vault. The tray opens **Settings** on **LLM**.
Configure an LLM base URL, then connect at least one channel (Slack,
Teams, Paperclip, or OpenClaw). **Save changes** starts `waffle serve`
when both are ready — no separate Restart or Finish setup step. Use the
tray to Start/Stop and open Settings.

`waffle install` remains available for developers. After activation, run
`waffle doctor` (or the tray's **Run doctor** action) for a readiness
checklist.

**Silent installs** (`/SILENT` / `/VERYSILENT`) do not launch the tray at
install completion (`skipifsilent` on that entry). The tray appears at
first login via the seeded common-Startup launcher (`--seed-first-run`,
which runs `--first-run` per user: vault seed + tray `--autostart`) and
still waits for a brain before starting the daemon: an LLM base URL in
tray Settings (a silent install never writes the stub opt-in).

If the icon is missing, check the overflow (`^`) near the clock, or rerun
Setup with **Diagnostic install** / `/TRACE` and send
`C:\ProgramData\WaffleOS\logs\install-trace.log` (tokens masked) with a bug
report.

**macOS note — first launch of the app:** `Waffle OS.app` is ad-hoc signed
and not notarized, so macOS blocks its first launch. Open it once and let it
be blocked, then open **System Settings → Privacy & Security**, scroll to
**Security** and click **Open Anyway**. That button only appears after the
blocked attempt. On macOS 14 or older, right-click the app → **Open** works
instead.

**macOS note — Gatekeeper:** the macOS binaries carry an ad-hoc signature
and are not notarized yet (`codesign -dv` shows `Signature=adhoc`;
`spctl -a -t exec` rejects them). On Apple Silicon, Gatekeeper silently
kills a downloaded binary launched from Finder or `open`, with no warning
dialog. After verifying the SHA-256 (step 2 above), use any one of these
for the first launch — afterwards that binary starts normally:

- run it from Terminal (`./waffle ...`) — Terminal launches are not
  Gatekeeper-assessed; or
- clear the quarantine flag: `xattr -d com.apple.quarantine ./waffle`; or
- in Finder, right-click the binary → **Open** → **Open** on the warning.

Developer ID signing + notarization is planned; until then this is the
same trade-off the Windows section documents for SmartScreen.

On macOS and Linux the same log is opt-in. Rerun the install with `--trace`
(`waffle install --trace` on a source install, or with the shipped binary,
e.g. `./waffle --root ~/waffle-vault install --trace`; on Linux use
`./waffle-linux-amd64` in place of `./waffle`).
The log is
`$XDG_STATE_HOME/waffle-os/logs/install-trace.log`, or
`~/.local/state/waffle-os/logs/install-trace.log` when `XDG_STATE_HOME` is
unset. `--trace` also leaves a marker so a later tray process keeps
writing to that file. It records which step stopped the install (missing
binary, checksum, Python, git, clone, virtualenv, pip, wizard, or
`waffle validate`) and, on Linux, whether the tray refused to start
because no display was set, the GTK libraries were missing, or another
tray already owned the session.

**Got private-repo source access? (maintainers) — manual source install:**

```bash
git clone https://github.com/thepmexpert/waffle-os.git && cd waffle-os
python3 -m venv .venv && source .venv/bin/activate
python3 -m pip install -e . && waffle install && waffle validate
```

> **Just want the PM skills in Hermes?** Skip the wizard entirely:
> ```bash
> waffle install --target hermes            # live-link into existing profile
> waffle install --target hermes-profile    # self-contained switchable profile
> ```

New here? Keep reading — every step is explained below.

## How waffle connects (the big picture)

waffle follows a **logical separation** that keeps your tools clean:

```
You → [Slack / Teams / Claude Cowork]  ← the interfaces you talk to
              │
         [waffle-os PM brain]
              │
     [Hermes / Paperclip / OpenClaw]     ← the runtime hosts it lives inside
```

- **You talk through** Slack, Microsoft Teams, or Claude Cowork — these are
  your **user interfaces**. You never interact with the runtime hosts
  directly.
- **waffle installs into** Hermes, Paperclip, or OpenClaw — these are
  **runtime hosts**. They own the process; waffle is the PM expertise that
  runs inside them.
- If your runtime host already has a Slack or Teams bot connected, waffle's
  PM skills become available through that **existing** bot automatically
  (no separate "PM bot" to wire up). The install registers the skills; the
  host's existing front-end surfaces them.

## Contents

1. [Prerequisites](#1-prerequisites)
2. [Get the code](#2-get-the-code)
3. [Create an isolated Python environment](#3-create-an-isolated-python-environment)
4. [Install waffle](#4-install-waffle-os)
5. [Run the install wizard](#5-run-the-install-wizard)
6. [Verify the installation](#6-verify-the-installation)
7. [Take your first tour](#7-take-your-first-tour)
8. [Run the test suite (optional but recommended)](#8-run-the-test-suite-optional-but-recommended)
9. [Connect integrations (advanced/manual setup)](#9-connect-integrations-advancedmanual-setup)
10. [Run with Docker (production-style)](#10-run-with-docker-production-style)
11. [Non-interactive install (power users)](#11-non-interactive-install-power-users)
12. [Uninstalling](#12-uninstalling)
13. [Troubleshooting](#13-troubleshooting)
14. [Appendix A — Operator appendix: the hosted install server](#appendix-a--operator-appendix-the-hosted-install-server) (operator-only)

---

## 1. Prerequisites

You need:

| Requirement | Version | How to check |
| --- | --- | --- |
| Python | 3.11 or newer (3.12 recommended) | `python3 --version` |
| pip | any recent | `python3 -m pip --version` |
| Git | any recent | `git --version` |
| Docker (only for Step 10) | any recent | `docker --version` |

**Installing Python** (if `python3 --version` reports an older version or
"command not found"):

- **Windows**: download from [python.org/downloads](https://www.python.org/downloads/)
  and tick **"Add python.exe to PATH"** during install. Use `python` instead
  of `python3` in the commands below.
- **macOS**: `brew install python@3.12` (install [Homebrew](https://brew.sh) first if needed).
- **Ubuntu/Debian Linux**: `sudo apt update && sudo apt install python3 python3-venv python3-pip git`

> **Tip for first-timers:** run the commands in this guide one at a time and
> read each command's output before continuing. If anything looks wrong,
> jump to [Troubleshooting](#13-troubleshooting).

## 2. Get the code

Open a terminal (PowerShell on Windows, Terminal on macOS/Linux) and run:

```bash
git clone https://github.com/thepmexpert/waffle-os.git
cd waffle-os
```

**Success looks like:** `ls` (or `dir` on Windows) shows folders such as
`skills/`, `agents/`, `rules/`, `memory/`, `config/`, and `src/`.

## 3. Create an isolated Python environment

A virtual environment keeps this project's packages separate from the rest
of your machine — a best practice that prevents version conflicts.

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

**Windows (PowerShell):**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**Success looks like:** your prompt now starts with `(.venv)`.

> Whenever you come back to the project in a new terminal, re-run the
> `activate` command first.

## 4. Install waffle

With the virtual environment active:

```bash
python3 -m pip install -e .
```

This installs the OS in "editable" mode and the `waffle` command-line
tool. (Development tools like pytest, ruff, and mypy are in the `[dev]`
extra — run `python3 -m pip install -e ".[dev]"` only if you plan to
contribute.)

**Success looks like:** the command ends with a line similar to
`Successfully installed waffle-os-...` and no red error text.

Optional extras (only needed for live chat transports — skip for now):

```bash
python3 -m pip install -e ".[slack]"   # live Slack transport (slack-bolt)
python3 -m pip install -e ".[teams]"   # live Microsoft Teams transport (botbuilder)
```

## 5. Run the install wizard

The wizard is a guided onboarding flow, not a DevOps script. It configures
and bootstraps the OS — it never builds or replaces Slack, Hermes, Teams,
Paperclip, Claude Cowork, or the LLM — and asks **only** the questions your
chosen goal needs.

> **Vault paths:** the examples in this guide pass `--root ~/waffle-vault`,
> the example vault the Quick Start creates — a source/dev install defaults
> its vault inside the cloned repository, so use whatever vault directory
> your install created.

```bash
waffle install
```

(You can also run `python -m waffle_os.cli install`.)

### Connecting Slack and Claude Desktop from the wizard

The two wizard goals for live surfaces are both local-first:

- **"Use Waffle with Claude Desktop (MCP)"** registers the OS as a local MCP
  stdio server in Claude Desktop's configuration — everything runs on your
  machine, no server, no tokens. See [§9.1](#91-claude-desktop-mcp).
- **"Connect waffle to my Slack — create the Agent Waffle app"** sets up the
  self-hosted, single-workspace Slack path: the installer can create the
  Socket Mode app for you (or you paste
  `config/slack-app-manifest.socket.yaml`). See
  [§9.2](#92-slack-own-tokens-socket-mode).

> The hosted multi-workspace "Add to Slack" install server is **operator-only
> and not offered at launch**: it requires a 24/7 server you operate and is
> hidden unless `WAFFLE_ENABLE_HOSTED_INSTALL=1` is set. It is documented in
> [Appendix A](#appendix-a--operator-appendix-the-hosted-install-server), not
> in the default flow.

### What the wizard asks

The wizard leads with a single **goal** question — pick what you want to do,
and only the relevant follow-up questions appear:

| Goal | What it does | Follow-up questions |
| --- | --- | --- |
| **Standalone background service** (default, recommended) | Installs the vault, PM skills, and registers the background service (not started yet) | none — configure LLM + a channel in tray Settings |
| **Just explore locally** | Offline install, zero setup | none |
| **Use Waffle with Claude Desktop (MCP)** | Registers the OS as a local MCP server in Claude Desktop — everything runs locally, no server, no tokens | MCP registration confirm |
| **Connect Slack — own tokens** | Manual single-workspace Slack with your own app (Socket Mode; you host nothing) | workspace, bot/app tokens |
| **Integrate with another host** | Same vault/daemon install as standalone; finish in Settings (Slack, Teams, Paperclip, OpenClaw) | none — open Settings → LLM, then a channel |

A sixth goal — **"Connect waffle to my Slack — one-click hosted install"** —
exists only behind `WAFFLE_ENABLE_HOSTED_INSTALL=1` (operator-only; see
[Appendix A](#appendix-a--operator-appendix-the-hosted-install-server)). It
never appears in a default `waffle install`.

Scripted installs keep `waffle install --goal hermes` and `--goal advanced`
for non-interactive answers files. Docker is a Settings sidebar option
(writes `docker: true` in `config/runtime.yaml`).

| Question | Default | When asked |
| --- | --- | --- |
| Slack workspace + bot token (+ optional app token) | — | Slack (own tokens) goal |
| Teams / Paperclip / OpenClaw / Cowork fields | — | scripted `--goal advanced` only |

**Recommended choices for first-timers:** accept the default **"Standalone
background service"** (press Enter). The installer registers the service and
copies PM skills. Open the tray **Settings** dialog: configure an **LLM**,
then connect **one channel** (Slack, Teams, Paperclip, or OpenClaw). **Save
changes** starts the daemon when both are ready. Talk to the daemon with
`waffle --root ~/waffle-vault chat` / `waffle --root ~/waffle-vault ask`.

### Managing the background service

```bash
waffle service install     # per-user systemd / launchd / Task Scheduler
waffle service status
waffle service stop
waffle service start
waffle service uninstall
waffle serve               # foreground alternative (no OS registration)
waffle --root ~/waffle-vault status  # query /v1/status on the running daemon
```

> **Why `--root`?** Bare commands run against the vault bundled inside the
> frozen binary: read-only commands are allowed there, but every write is
> refused — so the examples always point `--root` at a real vault directory
> (the Quick Start creates `~/waffle-vault`; source installs can pass the
> vault paths chosen in the wizard instead).

### Controls

- **Arrow keys** select your goal and choices; **Enter** confirms.
- If your terminal doesn't support arrow keys (non-TTY / piped input),
  the wizard falls back to numbered prompts — type the number and press Enter.
- **`back`** returns to the previous question (fallback mode).
- **`later`** (at any secret question) continues the install without the
  key — add it to `.env.local` afterwards (see below).
- **Don't have the Hermes host URL yet?** Just press Enter — the install
  completes and you can add it later.
- Before anything is written you get a **review screen** — type a question's
  number to re-answer it, `q` to abort, or Enter to write the files.
- If generated configuration already exists, the wizard **asks before
  overwriting** (or use `--force`). In **non-interactive** mode, existing
  config is **auto-overwritten** so `waffle install --non-interactive` can
  be re-run safely any number of times — the output is byte-stable for
  unchanged answers.

### What it generates

| File | Contents |
| --- | --- |
| `config/runtime.yaml` | non-secret settings: install type, profile, paths, enabled integrations, endpoints (see `config/runtime.yaml.example`) |
| `.env.local` | secrets for the selected integrations only, file mode `600` — **never committed** (git-ignored) |
| `config/install-summary.json` | machine-readable summary with **secrets masked** |
| `memory/`, `logs/`, `tmp/` | created if missing |

**Security:** secrets are typed with hidden input, never echoed back, and
appear masked (`********`) in the review screen, summary, and logs. To
**rotate** a secret, rerun `waffle install --force` or edit `.env.local`; to
**remove** one, delete its line from `.env.local`.

**Adding keys after the install:** if you answered `later` at a secret
question, the install still completes — the final summary lists the key
under **pending secrets**, `.env.local` gets a commented `KEY=` placeholder
with the URL where you can get the value, and the same instruction appears
in `config/install-summary.json` under `manual_steps`. Fill in the value
(`KEY=your-value`) whenever you're ready — no reinstall needed.

**Success looks like:** a final summary screen listing the generated files,
your chosen type/profile/integrations, and a short "still to do" list of
any manual steps (e.g. wiring a live transport).

## 6. Verify the installation

Validate the vault — this statically checks every skill, rule, agent,
watcher, scheduler, and plugin file for contract errors:

```bash
waffle validate
```

> **macOS/Linux:** `waffle` lives inside the project virtualenv and is not
> on your global PATH. Every new terminal needs `source .venv/bin/activate`
> first (or call `.venv/bin/waffle` directly). The Windows installer adds
> its `bin` folder to your user PATH automatically — but only terminals
> opened *after* the install pick it up.

**Success looks like:** a summary listing the discovered components (rules,
skills including the PM library, agents, watchers, schedulers, plugins) with
no errors. If this passes, your installation is healthy.

## 7. Take your first tour

All of these commands work fully offline — no API keys required. They assume
the source-install `waffle` command from §4 (in an activated virtualenv);
with the shipped binary, use your binary command in place of `waffle`
(`./waffle` on macOS, `./waffle-linux-amd64` on Linux).

```bash
# Seed the example Northstar project. A fresh vault has no project pages,
# so search returns nothing until this runs.
waffle --root ~/waffle-vault demo

# Run one scheduler/watcher cycle (a "tick")
waffle --root ~/waffle-vault tick

# Search the knowledge/memory layer
waffle --root ~/waffle-vault search "roadmap milestone"

# Replay the most recent events from the append-only event store
waffle --root ~/waffle-vault replay --limit 20
```

What to expect:

- `waffle demo` writes the example project summary and roadmap. Skip it only
  if you already have project pages under `memory/`. Until then, `search`
  correctly reports that the vault has nothing to match.
- `waffle tick` fires any due scheduled jobs (e.g. the hourly project health
  check) and polls watchers. Running it twice in a row shows the second run
  doing nothing — scheduler state is persisted, which is correct behaviour.
- `waffle search` returns matching entries from the file-based memory vault.
  On a fresh vault, run `waffle demo` first.
- `waffle replay` prints stored events, demonstrating the audit trail.

Everything the system does is recorded in plain files you can open and read:
`memory/` (state and knowledge), `logs/` (telemetry), `tmp/` (scheduler
state).

## 8. Run the test suite (optional but recommended)

```bash
python -m pytest        # full test suite, incl. golden trajectories
ruff check .            # lint
mypy src                # type check
```

**Success looks like:** all tests pass and both checks report no issues.
This proves the coordinator lifecycle, skill routing, approval gates, and
all four integration adapters work on your machine.

## 9. Connect integrations (advanced/manual setup)

The wizard collects the credentials; the steps below cover the pieces that
live outside this repository (creating the apps, wiring live transports).
Sections are ordered the way the wizard offers them: the local-first
Claude Desktop MCP path, then self-hosted Slack with your own tokens, then
the operator and host surfaces. All secrets belong in `.env.local` or your
host's secret store — **never commit them to the repository**.

### Prerequisites by surface

Not every surface needs the same setup. The table below shows at a glance
which integrations require admin/app creation versus which are
zero-credential:

| Surface | App/bot creation | Admin required? | API key needed? |
| --- | --- | --- | --- |
| **Claude Desktop MCP** (§9.1) | None — no app, no API key, no admin | No | No — just an MCP config block |
| **Slack** (§9.2) | Dedicated Slack app (installer creates it, or paste `config/slack-app-manifest.socket.yaml`) | Yes — workspace admin must authorize the install | Yes — `SLACK_BOT_TOKEN` (+ `SLACK_APP_TOKEN` for Socket Mode) |
| **MS Teams** (§9.3) | Dedicated Azure Bot + Teams app | Yes — tenant admin must consent | Yes — app ID + client secret |
| **Paperclip** (§9.4) | Join a Paperclip company as a bring-your-own agent | No | Yes — API key + webhook secret |
| **OpenClaw** (§9.5) | None — bring-your-own agent via an invite prompt | No | Yes — webhook shared secret |
| **Hermes** (§9.6) | None — the OS never owns the process | No | No — the host calls the OS |

### 9.1 Claude Desktop (MCP)

Claude Desktop requires **no app, no API key, and no admin authorization**.
The OS is exposed to Claude Desktop's agentic mode (Claude Cowork) as a
local MCP stdio server (`src/waffle_os/cowork/adapter.py`, started with
`waffle mcp`). The only step is registering the MCP server block in
Claude Desktop's configuration. This is the recommended first integration:
everything runs locally — no server to host, no tokens to paste.

The easiest route is the wizard goal **"Use Waffle with Claude Desktop
(MCP)"**, which writes the config block for you. You can also enable it
from the advanced goal — run `waffle install`, choose `custom`, and enable
`cowork` — then:

Serve the OS as a local MCP connector — no server hosting needed:

```json
{
  "mcpServers": {
    "waffle-os": {
      "command": "waffle",
      "args": ["--root", "/absolute/path/to/waffle-os", "mcp"]
    }
  }
}
```

Add the block above to Claude Desktop's MCP settings, restart Claude
Desktop, and the tools `submit_request`, `search_knowledge`,
`list_pending_approvals`, and `resolve_approval` become available. See
`config/cowork.yaml` for the operator identity used for approvals. A
paste-ready config block also lives in
[docs/mcp-claude-desktop.md](mcp-claude-desktop.md).

### 9.2 Slack (own tokens, Socket Mode)

> This is the default self-hosted Slack path: waffle creates (or helps you
> create) a Socket Mode Slack app so you host nothing. The hosted
> multi-workspace "Add to Slack" install server is **operator-only and not
> offered at launch**: it requires a 24/7 server you operate and is hidden
> unless `WAFFLE_ENABLE_HOSTED_INSTALL=1` is set. See
> [Appendix A](#appendix-a--operator-appendix-the-hosted-install-server)
> and `docs/slack-oauth-install.md`.

1. **Run the installer and choose the Slack goal.**

   ```bash
   waffle install
   # → Connect waffle to my Slack — create the Agent Waffle app
   ```

   Prefer **"Create the Slack app now"**. Generate a short-lived
   [App Configuration Token](https://docs.slack.dev/app-manifests/configuring-apps-with-app-manifests)
   at [api.slack.com/apps](https://api.slack.com/apps) (Your App
   Configuration Tokens → Generate Token), paste it once (it is never
   written to disk), allow the app in the browser, then paste only the
   Socket Mode app-level token (`xapp-…` with `connections:write`).

   The installer calls [`apps.manifest.create`](https://docs.slack.dev/reference/methods/apps.manifest.create),
   uploads the 512×512 mascot icon, and captures the bot token (`xoxb-…`)
   on a one-shot `http://127.0.0.1` OAuth redirect.

2. **Manual fallback (no configuration token).** The installer writes
   `config/slack-app-manifest.socket.yaml` (and `.json`). Paste the YAML at
   [api.slack.com/apps](https://api.slack.com/apps) → Create New App → From
   a manifest. The manifest cannot carry an icon: in Settings → Slack,
   choose **Save app icon…** (or double-click the sidebar mascot), then
   upload that file under Basic Information → Display Information → App
   icon. Install to the workspace, then paste `SLACK_BOT_TOKEN` and
   `SLACK_APP_TOKEN`.

   ```bash
   waffle slack-manifest --socket              # YAML to stdout
   waffle slack-manifest --socket --format json
   waffle slack-manifest --check               # hosted + socket files in sync
   ```

   The Socket Mode manifest has a single command `/waffle` (optional hints
   `pm|delivery|founder|hr`), least-privilege scopes from `config/slack.yaml`,
   and no request URLs. Expansion packs do **not** add Slack slash commands —
   the coordinator routes pack skills after `/waffle` or an `@Waffle` mention.

   > Do **not** paste `config/slack-app-manifest.json` for this path: that file
   > is the hosted Marketplace / OAuth app (HTTPS request URLs, no Socket Mode).

3. Install the transport: `python3 -m pip install -e ".[slack]"` and wire
   slack-bolt Socket Mode events to `SlackAdapter`
   (`src/waffle_os/slack/adapter.py`): `handle_app_mention`,
   `handle_slash_command`, and `handle_block_action`.

4. Mention the bot: `@Waffle review this project` (or `/waffle …`).

### 9.3 Microsoft Teams

Creating the Azure Bot and Teams app is a **manual/admin prerequisite**.
Tenant admin consent is required and cannot be automated — the installer
does not script this.

1. Register an Azure Bot and a Teams app for your tenant at the
   [Azure Portal](https://portal.azure.com) or
   [Teams Developer Portal](https://dev.teams.microsoft.com). You need an
   Azure AD app registration with a client secret and a Bot Framework
   registration.
2. Grant the resource-specific permissions (RSC) listed in
   `config/teams.yaml` (`ChannelMessage.Read.Group`,
   `ChatMessage.Read.Chat`, `TeamsActivity.Send`). A **tenant admin** must
   consent to these permissions.
3. **Assisted path (optional):** `az bot create` and ARM/Bicep templates
   can script the Azure resource provisioning, but tenant admin consent
   remains a manual step.
4. Install the transport: `python3 -m pip install -e ".[teams]"` and wire Bot Framework
   activities to `TeamsAdapter` (see `src/waffle_os/teams/adapter.py`).
5. Optionally set `approval_conversation` in `config/teams.yaml` to post
   approval Adaptive Cards to a Teams conversation.

### 9.4 Paperclip (paperclip.ing)

1. Join your Paperclip company as a bring-your-own agent and obtain an agent
   API key and webhook shared secret.
2. Provide them as `PAPERCLIP_API_KEY` and `PAPERCLIP_WEBHOOK_SECRET`
   environment variables (see `config/paperclip.yaml` for the remaining
   settings, e.g. `api_url`, which must be an `http`/`https` URL).
3. Expose a webhook endpoint from your host that verifies the secret with
   `verify_webhook` and calls `BusinessOS.paperclip.handle_heartbeat(wake)`.

### 9.5 OpenClaw (Paperclip ecosystem)

OpenClaw is an agent "employee" that joins your Paperclip company and connects
to a service endpoint you operate. The integration is bring-your-own-agent,
mirroring the Paperclip webhook boundary.

1. Have your company CEO generate an OpenClaw invite prompt (the CEO agent
   calls `POST /api/companies/{companyId}/openclaw/invite-prompt`); paste the
   resulting prompt into OpenClaw.
2. Obtain a webhook shared secret and provide it as `OPENCLAW_WEBHOOK_SECRET`
   (see `config/openclaw.yaml` for the remaining settings).
3. Expose a service endpoint on your host that accepts the OpenClaw connection
   (the endpoint URL goes in the invite's `agentDefaultsPayload.url`, e.g.
   `ws://127.0.0.1:18789`), verifies the shared secret with `verify_webhook`,
   and calls `BusinessOS.openclaw.handle_message(msg)`. Inbound messages become
   internal Events; outputs and approval prompts route back to the originating
   OpenClaw conversation.

### 9.6 Hermes

**What Hermes is:** Hermes is a runtime host — a process manager that owns the
orchestration lifecycle (start, stop, schedule, route events). waffle-os is
the PM expertise that runs *inside* Hermes; it never owns the process itself.

**Where to get Hermes:** Hermes is a separate project. Clone or download it
from its repository and follow its setup instructions to get a running
instance. Once Hermes is running, you connect waffle-os to it.

**How to verify Hermes is running:** after starting Hermes, check its health
endpoint or process list — you should see an active Hermes process listening
on its configured host/port.

**Connecting waffle-os to Hermes from the wizard:**

When you pick the "Use inside Hermes" goal in the wizard, it auto-detects a
running Hermes API server (default port 8642) and uses the detected URL
without asking. If Hermes isn't running yet, the URL is optional and
skip-safe — just press Enter to continue and the install completes; you can
add the URL to `config/runtime.yaml` later. You can also type a partial
address like `localhost:8642` and the wizard normalises it to
`http://localhost:8642`.

**Connecting programmatically:** once the URL is configured, have the Hermes
host call `BusinessOS.attach_to_hermes(runtime)` to register the `dispatch`
and `tick` entry points:

```python
from waffle_os.runtime.system import BusinessOS

# Hermes calls this on startup to attach waffle-os
bos = BusinessOS(runtime_root)
bos.attach_to_hermes(runtime_config)
```

**Tier 1 skills-only install (alternative):** if you just want the PM skills
without the orchestration runtime, skip the wizard entirely and use the
target installer:

```bash
waffle install --target hermes            # live-link into an existing Hermes profile
waffle install --target hermes-profile    # self-contained switchable profile
```

See [docs/two-tier-model.md](two-tier-model.md) for the difference between
the skills-only and governed tiers.

## 10. Run with Docker (production-style)

If you have Docker installed, set a strong daemon token then build and start:

```bash
export WAFFLE_DAEMON_TOKEN="$(openssl rand -hex 32)"   # required; no default
docker compose up --build
```

Compose refuses to start if `WAFFLE_DAEMON_TOKEN` is unset. Put the same
variable in a local `.env` next to `docker-compose.yml` if you prefer not to
export it in the shell.

Best-practice safeguards built in:

- the image **validates the vault at build time** — a broken configuration
  fails the build instead of failing in production;
- `WAFFLE_DAEMON_TOKEN` is required (no predictable default) and the host
  port is bound to `127.0.0.1` only;
- `memory/`, `logs/`, and `tmp/` are volume-mounted, so all state survives
  container replacement.

Stop it with `Ctrl+C` (or `docker compose down` from another terminal).

## 11. Non-interactive install (power users)

For automation (CI, provisioning scripts), skip all prompts:

```bash
# pure defaults: local offline install
waffle install --non-interactive

# with an answers file (see config/install-answers.example.json)
cp config/install-answers.example.json my-answers.json
# edit my-answers.json, then:
waffle install --non-interactive --answers my-answers.json
```

Non-interactive mode is **idempotent**: re-running it over an existing
installation auto-overwrites the config without error. You do **not** need
`--force` in non-interactive mode.

Rules: any key omitted from the answers file falls back to its default;
secrets are only required for the integrations you enable — set a secret's
value to `"later"` (or set `"defer_secrets": true` at the top level) to
finish the install now and add the key to `.env.local` afterwards — and
the install
**fails fast with a named missing key** rather than writing a broken setup.
Never commit an answers file containing real secrets.

## 12. Uninstalling

To remove waffle, run the uninstall wizard from the same root you
installed into:

```bash
waffle uninstall
```

It shows exactly what will be removed and asks for confirmation before
touching anything. It removes **only what `waffle install` generated**:

- `config/runtime.yaml`
- `.env.local` (your locally stored secrets)
- `config/install-summary.json`

It never touches:

- the vault (your skills, rules, agents, watchers, schedulers),
- your Slack workspace/app, Teams bot, Paperclip company, Claude Desktop,
  or the Hermes host — those live on their providers' side and stay exactly
  as they are.

Options:

| Flag | Effect |
| --- | --- |
| `--yes` / `--non-interactive` | remove without the confirmation prompt |
| `--keep-secrets` | leave `.env.local` in place |
| `--purge-data` | also delete the `memory/`, `logs/`, and `tmp/` directories the installer created |

To remove a single Slack workspace from a hosted install instead of the whole
installation, use `waffle slack-uninstall --team-id <id> [--revoke]`
(Appendix A).

**Success looks like:** the command prints `Uninstall complete.` followed by
the removed files and a short "still to do" list — revoke any tokens in the
provider consoles (deleting them locally does not invalidate them), remove
the `waffle mcp` entry from Claude Desktop if you registered one, and finally
remove the package itself with `python3 -m pip uninstall waffle-os` (or just delete
the `.venv` directory).

## 13. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `python3: command not found` | Python not installed or not on PATH | Revisit [Prerequisites](#1-prerequisites); on Windows use `python` |
| `waffle: command not found` | Virtual environment not active | Re-run the `activate` command from Step 3 |
| `python3 -m pip install` fails with a permissions error | Installing outside a virtual environment | Make sure your prompt shows `(.venv)`, then retry |
| `waffle validate` reports errors after you edited a skill | The YAML front-matter violates the skill contract | Compare against a working skill in `skills/project/`; schemas live in `config/schemas/` |
| `.venv\Scripts\Activate.ps1` blocked on Windows | PowerShell execution policy | Run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` once, then retry |
| Second `waffle tick` does nothing | Nothing — this is correct | Scheduler state persists in `tmp/scheduler-state.json`; delete it to re-fire jobs while experimenting |
| `waffle serve` prints `serve deferred: configure an LLM base URL before starting the daemon` and exits | By design since v0.1.23: the daemon waits for a brain rather than starting with none. A brain is an LLM base URL or the stub opt-in `WAFFLE_ALLOW_STUB_BRAIN=1`, which `waffle install` writes when you decline an LLM | Add `WAFFLE_LLM_BASE_URL` (plus your provider key) to the vault's `.env.local` — or, on Windows, open **Settings** from the tray and **Save changes** — then run `serve` again |
| Tests fail immediately after a fresh clone | Dependencies missing | Re-run `python3 -m pip install -e ".[dev]"` inside the active virtual environment |
| `install failed: ... already exists` | You already ran the wizard (interactive mode) | Rerun with `--force`, or answer `y` at the overwrite prompt. Non-interactive mode auto-overwrites. |
| `install failed: SLACK_BOT_TOKEN is required...` (non-interactive) | Enabled an integration without its secret | Add the named key to your answers file, set it to `"later"`, or set `"defer_secrets": true` |
| `note: writing to the global Hermes config` | `waffle install --target hermes` is writing to `~/.hermes` | Set `HERMES_HOME=<project>/.hermes` for a project-scoped install, or pass `--global` to acknowledge the global write |
| Wizard asks for a token you don't have yet | Integration not created yet | Follow the setup link shown with the question, or type `later` to finish now and add the key to `.env.local` afterwards |
| Windows install finishes and the tray icon never appears | The installer does not start the tray in the session that ran Setup. A Startup launcher runs it at the next login. If it is still missing after a fresh login, the launch failed silently | Rerun `WaffleOS-Setup-x64.exe` and check **Diagnostic install**, or run `WaffleOS-Setup-x64.exe /TRACE`. When the wizard console is open it also honours that choice. The log is `C:\ProgramData\WaffleOS\logs\install-trace.log`. From a source checkout the same log is `waffle install --trace` |
| macOS or Linux install stops, or the Linux tray icon never appears | A prerequisite was missing, or the tray had no display / GTK / a free session bus. The terminal scrollback is the only record unless tracing is on | Rerun with `--trace` (`waffle install --trace` on a source install, or rerun the frozen binary with `--trace`). The log is `~/.local/state/waffle-os/logs/install-trace.log` (or under `$XDG_STATE_HOME`). Each line names the decision: unsupported OS or CPU, missing download, checksum mismatch, Python older than 3.11, git missing, clone versus an existing checkout, pip or wizard exit code, `waffle` not on PATH, or Linux `no_display` / `gi_unavailable` / `already_running` |

Still stuck? Open an issue on the repository with the exact command you ran
and the full output. Attach `install-trace.log` from a diagnostic install
— it records each decision (installer task, PATH, Startup launcher, wizard
answer, and whether the tray icon's setup callback ran). On macOS and Linux
that file is under `~/.local/state/waffle-os/logs/` after `--trace`. Secret
values are masked.

## Next steps

- Read [docs/two-tier-model.md](two-tier-model.md) to understand the skills
  base vs. governed tier and how to choose or upgrade.
- Read `docs/architecture-diagram.md` for a high-level picture and
  `docs/architecture-lowlevel.md` for the engineering detail.
- Browse `skills/project/` and `skills/service/` to see the best-practice-aligned
  PM skill library — then add your own skill following the "Extending"
  section of the README.

---

## Appendix A — Operator appendix: the hosted install server

> **⚠️ Operator-only — not offered at launch.** This path serves a
> multi-workspace "Add to Slack" install and **requires a 24/7 server you
> operate** — publicly reachable by Slack, with Slack app credentials and
> token-encryption keys that are yours to run and rotate. It is not part of
> the default install: the wizard and CLI hide it unless
> `WAFFLE_ENABLE_HOSTED_INSTALL=1` is set. For the default paths see
> [§9.1 Claude Desktop (MCP)](#91-claude-desktop-mcp) and
> [§9.2 Slack (own tokens, Socket Mode)](#92-slack-own-tokens-socket-mode).

Install, setup and runtime work end to end: a workspace admin opens
`/slack/install`, approves the app, is returned to a short guided onboarding,
and finishes with the workspace's tokens stored encrypted, a runtime record
written, a welcome message posted — and the bot answering mentions and
`/waffle` commands in that workspace.

Operating it (URLs per environment, key rotation, local tunnels,
troubleshooting) is covered in
[docs/slack-oauth-install.md](slack-oauth-install.md); this section is the
summary.

```bash
python3 -m pip install -e ".[install]"
cp config/install-server.yaml.example config/install-server.yaml
waffle install-server --env local          # or --host/--port
```

The service exposes `/slack/install`, `/slack/oauth_redirect`,
`/slack/events`, `/slack/interactive`, `/slack/commands` (paths come from
`config/slack.yaml`), `/onboarding/<team_id>` and `/healthz`. Slack must reach
the redirect URL, so for local development point a tunnel at it and use that
hostname as the local app's `redirect_base`.

**Guided onboarding.** The OAuth redirect sends the admin straight to the
onboarding form, which collects a workspace name, the primary admin's Slack
member ID, notification channels, the approvals channel, a role pack
(`project`, `founder` or `service`) and, optionally, time zone and working
hours. Progress is saved per step in `memory/onboarding/<team_id>.json`, so
closing the tab loses nothing — the same link resumes. Which steps may be
skipped is set by `onboarding.optional_steps` in
`config/install-server.yaml`; everything else must be answered before setup
completes.

That link carries a signed, 24-hour token and is what authorises changes to a
workspace's setup: it is scoped to one `team_id`, cannot be transplanted to
another, and re-running the install issues a fresh one. Treat it like a
password.

Opening it trades the token in immediately: the first request sets a
`Secure; HttpOnly; SameSite=Lax` cookie scoped to that workspace's onboarding
path and redirects to the same page without the token, so the credential does
not linger in the address bar, browser history, `Referer` headers or the
reverse proxy's access logs. Everything after that authenticates with the
cookie. (`Secure` is set when `public_base_url` is HTTPS; a plain-http local
server could not read the cookie back.) The cookie expires with the token, so
a 403 after 24 hours still means "re-run the install".

Finishing writes `memory/workspaces/<team_id>.json` (the `WorkspaceRecord`
contract — non-secret settings only; tokens stay in the encrypted store) and
posts a welcome message to the chosen channels. Invite the bot to those
channels first, or the post is skipped with a logged error while onboarding
still completes. Re-running onboarding upserts the record and keeps the
original `onboarded_at`.

**Runtime delivery.** Slack posts events to `/slack/events`,
interactions to `/slack/interactive` and commands to `/slack/commands`. Every
request is signature-verified by Bolt, the workspace is resolved from the
payload's `team_id` against the encrypted installation store (an event from a
workspace with no stored installation is dropped), and the payload is handed
to the existing `SlackAdapter` — `handle_app_mention`, `handle_slash_command`,
`handle_block_action`. Work runs on a small worker pool so Slack is
acknowledged inside its three-second budget, and a delivery already seen (the
`event_id`, which is what Slack repeats when it retries) is not run twice.

Outbound replies are routed back to the workspace the event came from, so one
workspace can never be messaged with another's token. The runtime state
itself (memory, coordinator, approvals) is still shared by all workspaces —
per-workspace runtime isolation is the next phase, and until then run one
install server per vault if you need workspaces kept apart.

**Proactive behaviour is on by default.** The server runs its own timer, so
schedulers (periodic health checks, status reviews) and watchers (file-change
reactions) fire on their own — the same role Hermes' registered timer plays
on the Hermes surface, and no cron or launchd configuration is needed. The
cadence is `server.tick_interval_seconds` in `config/install-server.yaml` or
`--tick-interval` on the command line (default 60 seconds; `0` disables the
timer, leaving the server purely reactive). Each tick runs the schedulers and
watchers once under the per-workspace locks, so it never overlaps an
in-flight Slack dispatch or onboarding submit; scheduler state lives in
`tmp/scheduler-state.json`, so a tick that lands twice (or alongside another
tick source) cannot fire a job twice, and each tick leaves one structured
`"event": "tick"` line on stdout with the jobs fired or skipped. With one
bootstrapped workspace the tick runs inside that workspace's Slack routing
context, so proactive output (approvals, notifications) is delivered to it;
with several workspaces sharing one vault the tick keeps routing unbound
rather than guess — run one install server per vault (as above) if
workspaces must be kept apart.

**Removing a workspace.** When Slack sends `app_uninstalled` or
`tokens_revoked`, that workspace's stored installation, onboarding progress
and `WorkspaceRecord` are deleted; nothing belonging to another workspace, and
nothing of the vault itself, is touched. To do the same from the operator's
side:

```bash
waffle slack-uninstall --team-id T012AB3CD            # forget it locally
waffle slack-uninstall --team-id T012AB3CD --revoke   # and invalidate the token
```

Forgetting a workspace locally calls no Slack API and so needs no app
credentials — only `WAFFLE_INSTALL_ENCRYPTION_KEY`; the client id the store is
keyed by is read back from the store, and `SLACK_CLIENT_ID` is needed only
when one vault holds installations for two Slack apps.

Without `--revoke` the bot token keeps working in Slack — deleting the stored
copy does not revoke the grant. Encryption keys are shared by every
workspace and are never removed here; `waffle uninstall` removes them with
`.env.local`.

**Install summary.** `/admin/install-summary` lists the installed workspaces
and their onboarding status for an operator. It is **off** unless
`admin.enabled` is set in `config/install-server.yaml`, and reaching it means
signing in — a URL is never an access grant. With `admin.auth: password`
(the default) the operator password is verified against a salted scrypt hash
in `WAFFLE_ADMIN_PASSWORD_HASH`:

```bash
waffle admin-password --write   # prompts twice, appends the hash to .env.local
```

Signing in sets a `Secure; HttpOnly; SameSite=Lax` session cookie scoped to
`/admin` (`admin.session_ttl_minutes`, 8 hours by default); failed attempts
are throttled per client address. Enabling the page without a hash is a
startup error rather than an open page. With `admin.auth: proxy` your own SSO
terminates upstream and asserts the operator in `admin.user_header`, honoured
only for requests from `admin.trusted_proxies` — which the server insists on,
since otherwise the header is forgeable by anyone who can reach the app.
Credential fields are masked by name before rendering, so no token or key
material reaches the page either way.

What an operator has to get right:

**Slack apps.** One app per environment, rendered from `config/slack.yaml`
rather than hand-edited (§9.2). Never put a `http://localhost` redirect URL
on the production app.

**Encryption keys.** Every stored Slack token is encrypted at rest; nothing
is ever written to a config file. Keys come from the environment (or
`.env.local`, mode 600):

```bash
# <key_id>:<Fernet key>. Generated automatically on first run if unset.
WAFFLE_INSTALL_ENCRYPTION_KEY=prod-2026-01:<key>
# Decrypt-only, comma-separated. Used during a rotation only.
WAFFLE_INSTALL_ENCRYPTION_KEYS_RETIRED=prod-2025-07:<old key>
```

The `key_id` is a truncated hash of the key material, never the key itself,
so it is safe to log and to name in an incident. Losing every key that
encrypted a workspace's token is unrecoverable — that workspace must
reinstall the app.

**Rotating a key.** Promote the new key, keep the old one as retired, run the
rotation pass, then drop the retired key:

```python
from waffle_os.install.oauth_stores import build_installation_store, rotate_installation_tokens
from waffle_os.install.secrets import SecretBox

box = SecretBox.from_env()
store = build_installation_store(root, box, backend="sqlite", client_id=SLACK_CLIENT_ID)
print(rotate_installation_tokens(store), "records re-encrypted")
```

Rotation is idempotent: a second pass reports `0`. Only once it reports every
record rewritten may `WAFFLE_INSTALL_ENCRYPTION_KEYS_RETIRED` be removed.

**Storage.** Installations and OAuth state live under `memory/install/`
(`file` backend for development, `sqlite` for staging/production) — inside an
approved `WriteGuard` root, and git-ignored. Copy
`config/install-server.yaml.example` to `config/install-server.yaml` for the
non-secret settings; that file is git-ignored too.

**Dependencies.** The server path needs the optional extra:
`python3 -m pip install -e ".[install]"`. The base install deliberately stays free of
it, so plain `waffle` commands keep working without slack-bolt, starlette or
cryptography; `waffle install-server` without the extra exits with an
instruction rather than a traceback.

**Credentials.** `SLACK_CLIENT_ID`, `SLACK_CLIENT_SECRET` and
`SLACK_SIGNING_SECRET` come from the Slack app's Basic Information page and
are read from the environment or `.env.local`; the server refuses to start
without them, naming the ones that are missing.
