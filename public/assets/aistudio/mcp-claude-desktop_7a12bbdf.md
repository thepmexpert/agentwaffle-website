# waffle-os as a Claude Desktop MCP server

`waffle mcp` serves your vault as a local [Model Context Protocol](https://modelcontextprotocol.io) server over stdio — the exact mechanism Claude Desktop (including Claude Cowork) uses to launch local connectors. No app, no API key, no admin setup.

This guide gives you the paste-ready block for `claude_desktop_config.json`.

## Where is the config file?

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

Edit it, save, and restart Claude Desktop. The waffle connector appears under the tools/connector icon.

## Pick your install form

### 1. pip / uv install (recommended)

If you installed waffle-os from PyPI-style installs (`pip install waffle-os` / `uv pip install waffle-os` / `pip install -e .` from a checkout), the `waffle` command is on your `PATH`:

```json
{
  "mcpServers": {
    "waffle": {
      "command": "waffle",
      "args": ["mcp"]
    }
  }
}
```

### 2. Standalone binary (no Python required)

Downloaded a frozen binary from the [releases](https://github.com/thepmexpert/waffle-os/releases) page (`waffle-macos-universal`, `waffle-linux-amd64`, `waffle-windows-amd64.exe`)? Point `command` at the downloaded file. Make it executable first on Linux/macOS (`chmod +x waffle-macos-universal`); on Windows the full path to the `.exe` is required:

```json
{
  "mcpServers": {
    "waffle": {
      "command": "/Users/you/Downloads/waffle-macos-universal",
      "args": ["mcp"]
    }
  }
}
```

> **Read-only by default.** Without `--root`, a frozen binary reads its own
> bundled vault, and only for read-only commands — `mcp` among them. Mutating
> behaviour (`submit_request` requests that write events/logs, approval
> resolution, ticks) needs an explicit `--root <dir>` pointing at a writable
> vault — note `--root` is a top-level option, so it goes **before** the
> subcommand: `"args": ["--root", "/Users/you/my-vault", "mcp"]`. Without it
> the server still starts and serves tools, but writes are not persisted.

### 3. Repo / dev checkout

Working from a clone of this repository? Use the venv's entry point so code edits take effect:

```json
{
  "mcpServers": {
    "waffle": {
      "command": "/path/to/waffle-os/.venv/bin/waffle",
      "args": ["mcp"]
    }
  }
}
```

or, if you use `uv`:

```json
{
  "mcpServers": {
    "waffle": {
      "command": "uv",
      "args": ["run", "waffle", "mcp"]
    }
  }
}
```

(`uv` must be on Claude Desktop's `PATH`; use the absolute path to `uv` if in doubt, e.g. `/Users/you/.local/bin/uv`.)

## What you get

Seven typed tools served over stdio (protocol handshake includes `initialize`, `ping`, `tools/list`, `tools/call`):

| Tool | What it does |
| --- | --- |
| `submit_request` | Send a project-management request (health reviews, risk detection, status drafts) into the waffle-os runtime. |
| `search_knowledge` | Full-text search over the memory vault, limited to the folders and projects this connector may read (below). |
| `retain_fact` | Suggest a fact for memory. The project manager saves or skips it, like a fact Waffle notices in Slack. |
| `request_action` | Ask Waffle before acting outside it (send, run, change, spend). See `docs/agents-ask-waffle.md`. |
| `check_action` | Check a pending `request_action`: approved, rejected, expired or still pending. |
| `list_pending_approvals` | List actions paused at the human approval gate. |
| `resolve_approval` | Offered only when the admin sets `allow_approvals: true` (below). |

**Waffle keeps the keys.** Claude Desktop, Cowork and any other MCP client are agents: they can ask, but a person decides. High-impact actions pause for approval, and the agent cannot approve them. A person approves or rejects in Slack, in the Waffle tray, or from a terminal:

```bash
waffle approvals list
waffle approvals approve <id>     # or: waffle approvals reject <id>
```

The approval card says the request was "Started by another agent (cowork), not by a person", and the decision receipt names the client (`agent:<client name>`). A run started by an agent never skips approval through a standing grant (see `docs/trust-and-scopes.md` §6).

### What the connector may read and change (`config/cowork.yaml`)

```yaml
# Vault folders an agent may search. Default: the project manager's folders.
# HR folders are never in the default; add them only if you mean it.
read_scopes: [projects, decision_log, glossary, company]
# Limit searches to these projects (names from config/memory.yaml).
# Empty: every project, like the local CLI.
projects: []
# Let the MCP client approve or reject on the operator's behalf. Off by
# default: Waffle gets the blame for what it does, so a person decides.
allow_approvals: false
```

Facts an agent suggests must sit inside `read_scopes` too. When fact capture is off (`capture.mode: off` in `config/memory.yaml`), `retain_fact` saves nothing and says so.

## Troubleshooting

- **Connector missing after restart:** check the JSON is valid (trailing commas are the classic failure) and that `command` is an absolute path that exists.
- **Nothing in logs:** Claude Desktop writes MCP logs to `~/Library/Logs/Claude/mcp*.log` (macOS).
- **Protocol sanity check** from a terminal, without Claude Desktop:

  ```bash
  npx -y @modelcontextprotocol/inspector --cli waffle mcp --method tools/list
  ```

Adapter reference: `src/waffle_os/cowork/adapter.py` (`CoworkAdapter`, `McpStdioServer`). Runtime config: `config/cowork.yaml`.
