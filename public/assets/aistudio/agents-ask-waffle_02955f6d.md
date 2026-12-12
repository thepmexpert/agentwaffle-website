# Run your agents, Waffle holds the keys

Waffle can govern other agents as well as answer them. OpenClaw, Hermes,
Claude Desktop or any MCP client asks Waffle before it does something
consequential. A person decides anything risky. Every question that reaches
Waffle, and every settled answer, goes in Waffle's Decision Log (re-checks
of a request that is still pending add nothing). A request that cannot reach
Waffle is denied and leaves no receipt.

## What an agent can ask

| `action` | Waffle's answer |
| --- | --- |
| `read`, `search` | **allowed**: go ahead |
| `write_file`, `edit_code`, `create_task` | **pending**: a project manager decides |
| `send_message`, `send_email`, `post_public` | **pending**: the founder decides (the same rule as Waffle's own external sends) |
| `run_command`, `browse`, `delete`, `payment`, `credentials` | **pending**: the founder decides |
| anything else | **pending**: when in doubt, Waffle asks |

A rule in `rules/` can forbid a kind outright (`action: deny_action` on
`action_type == agent_payment`, for example), and Waffle then answers
**denied**.

When the answer is **pending**, Waffle posts an approval card to the Slack
home channel. The card names the agent and says it was "Started by another
agent, not by a person". The request also shows in the tray and in
`waffle approvals list`. The agent checks back with the approval id:

| Decision | What the agent should do |
| --- | --- |
| `approved` | Do exactly what it asked, once |
| `rejected` | Don't do it |
| `expired` | Nobody answered in time, so don't do it. Silence is never a yes. |
| `denied` | Don't do it |

Agents can't approve their own requests or anyone else's. Only a person
on an approval surface can (see `docs/trust-and-scopes.md` §4 and §6).

## Connecting an agent

**Over MCP (Hermes, Claude Desktop, Cowork, other MCP clients).** Add
`waffle mcp` as a stdio MCP server in the agent's MCP settings, exactly as
in `docs/mcp-claude-desktop.md`. The agent gets `request_action` and
`check_action`. The MCP server forwards each question to the running
Waffle service (`waffle serve`), which shows the card to a person. If the
service isn't running, or refuses the question (for example a token
mismatch), the answer is **denied**, because nobody can be asked. The MCP
server always talks to the service on `127.0.0.1`, at the port in
`config/daemon.yaml`, so the service's token never leaves the machine,
even when the service also listens on another address.

Each settled answer when an agent checks back (approved, rejected, expired,
or denied) is a receipt too, so the Decision Log shows what the agent was
told. If Waffle can't read its rules, even a read goes to a person; if
Waffle can't ask a person either, the answer is denied.

**OpenClaw.** OpenClaw already reaches Waffle through
`/v1/surfaces/openclaw/message`. To ask before acting, it sends:

```json
{"kind": "action_request", "actor": "oc-1", "action": "send_email",
 "summary": "Email the steering group the slip", "target": "steering@example.com"}
```

To check back, it sends:

```json
{"kind": "action_status", "actor": "oc-1", "approval_id": "apr_..."}
```

## What this does not do

The gate is cooperative. Waffle can't stop an agent that never asks. Set
the agent's own tool policy so its risky tools need Waffle's answer first.
For example, put Waffle's `request_action` in front of shell, browser and
send tools, or turn on the agent's own approval mode for anything Waffle
hasn't approved. An approved request covers exactly the action it
describes.

## Later

- **Slackbot hand-off.** Slackbot can route work to agents over MCP, using
  a Slack app manifest with the `mcp:connect` scope and a sign-in for each
  person. That needs a public HTTPS endpoint, which local-first Waffle
  doesn't have today. Owner decision 2026-12-03: keep Waffle local for now,
  and treat this as a possible roadmap item.
