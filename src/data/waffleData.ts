export interface UseCaseItem {
  id: string;
  label: string;
  kicker: string;
  headline: string;
  summary: string;
  command: string;
  before: string;
  after: string;
  guarantees: string[];
  artifactType: 'onboard' | 'tradeoff' | 'drift' | 'status' | 'agent-gate';
}

export const USE_CASES: UseCaseItem[] = [
  {
    id: 'onboard',
    label: 'Day-1 Onboarding',
    kicker: '01. Greenfield and in-flight projects',
    headline: 'Drop Waffle into a six-month-old project — or start from a rough brief.',
    summary:
      'Most AI tools ask you to paste context into a chat box every Monday. Point Agent Waffle at an active Slack channel and a local folder of specs, CSVs, XLSX sheets, or MS Project XML plans. It builds a source-cited Day-1 Project Health Snapshot, extracts open commitments, and proposes a baseline project file and milestone tracker.',
    command: '/waffle onboard #proj-phoenix --docs ./phoenix-docs',
    before:
      'Half a week spent digging through old Slack threads, scattered spreadsheets, and email chains just to establish what was already promised.',
    after:
      'Source-cited project memory, open commitments ledger, and baseline milestone CSV ready for PM sign-off in minutes.',
    guarantees: [
      'Ingests Slack history, Markdown, CSV, XLSX, and MS Project XML',
      'Refuses to fabricate [TBD] status when evidence is missing',
      'Proposes baseline memory files — nothing writes until you approve',
    ],
    artifactType: 'onboard',
  },
  {
    id: 'tradeoff',
    label: 'Scope Trade-Offs',
    kicker: '02. Verified scope decisions & Monte Carlo forecasts',
    headline: 'Turn every "quick add" into a math-backed three-option decision.',
    summary:
      'Stop absorbing silent scope creep. When a client asks for a new feature or a vendor slips, Agent Waffle runs Monte Carlo schedule verification through PocketPMO (or a deterministic local PERT/CPM engine offline) and posts a 3-option Slack Trade-Off Card. One click locks an immutable baseline snapshot with a SHA-256 receipt.',
    command: '/waffle tradeoff phoenix "Client requested SSO SAML (+5d)" --to #exec-updates',
    before:
      'Informal "sure, we can squeeze that in" replies in Slack that quietly blow up go-live dates three sprints later with no paper trail.',
    after:
      'Clear choice between Paid Scope Add, Cost-Neutral Swap, or Excused Delay — with P50/P80/P90 forecasts and tamper-evident Baseline v1 → v2 receipts.',
    guarantees: [
      'P50, P80, and P90 go-live dates computed on real country calendars',
      'Generates .json, .md, and printable .html SHA-256 decision receipts',
      'Fires signed HMAC-SHA256 webhooks to Make, n8n, or ERP billing',
    ],
    artifactType: 'tradeoff',
  },
  {
    id: 'drift',
    label: 'Tracker Drift Sync',
    kicker: '03. Jira, spreadsheets & MS Project read-sync',
    headline: 'Catch silent drift between what teams say in Slack and what the tracker shows.',
    summary:
      'Agent Waffle reads your Jira Cloud boards, CSV/XLSX roadmaps, and MS Project XML exports on an office-hours schedule into a fast local cache. Whenever an owner or target date in a tracker disagrees with project memory, Waffle sends a side-by-side comparison card so the PM decides which truth stands.',
    command: 'waffle trackers sync --schedule "08:00-18:00 Mon-Fri"',
    before:
      'Jira says December 19, the steering deck says December 12, and the actual owner changed two weeks ago in a thread nobody copied over.',
    after:
      'Automatic side-by-side "I remember vs. The tracker says" cards with direct ticket links and one-click memory reconciliation.',
    guarantees: [
      'Read-only tracker sync — never mutates Jira or roadmaps silently',
      'Local snapshot cache keeps answers fast even when Jira is offline',
      'Respects project channel boundaries and cites exact file rows',
    ],
    artifactType: 'drift',
  },
  {
    id: 'status',
    label: 'Executive Updates',
    kicker: '04. Cross-channel stakeholder delivery',
    headline: 'Draft privately in operations, approve once, deliver cleanly to leadership.',
    summary:
      'Ask Agent Waffle in a DM or #pm-ops to prepare the weekly stakeholder update for #exec-updates. Every date, number, and owner is verified against project memory and live trackers. The Approval Card previews both the exact destination channel and full draft text before a single word leaves the room.',
    command: '@Waffle draft weekly exec update for Phoenix and prepare to post in #exec-updates',
    before:
      'Friday afternoons lost chasing status across four channels and worrying an AI tool might hallucinate a milestone date to executives.',
    after:
      'Grounded updates citing exact message links and tracker keys, delivered to the target channel only after an authorised approver clicks Approve.',
    guarantees: [
      'Flags any number, date, or name not grounded in vault or tracker data',
      'Approval buttons only work for bound roles in the originating channel',
      'Byte-exact Undo restores prior vault writes in one click',
    ],
    artifactType: 'status',
  },
  {
    id: 'agent-gate',
    label: 'Govern Other Agents',
    kicker: '05. Run your agents, Waffle holds the keys',
    headline: 'Let Claude Desktop, Cowork, Hermes, and OpenClaw act — under your approval gate.',
    summary:
      'External coding and cowork agents can connect to Agent Waffle over local stdio MCP (`waffle mcp`). Reads and searches pass through scoped boundaries; file writes, shell commands, emails, and payments pause on your Slack approval card or desktop tray. If Waffle cannot be reached, the answer is denied.',
    command: 'waffle mcp  # local stdio server on 127.0.0.1',
    before:
      'Giving autonomous desktop or coding agents raw workspace tokens and hoping a system prompt stops them from emailing clients or running destructive commands.',
    after:
      'One deterministic governance choke point: agents ask via request_action, a human decides, and every outcome is logged with the requesting agent named.',
    guarantees: [
      'Agents can never approve their own requests or inherit standing grants',
      'Expired requests fail closed — silence is never treated as a yes',
      'Daemon tokens stay strictly on loopback (127.0.0.1) or HTTPS',
    ],
    artifactType: 'agent-gate',
  },
];

export interface UsageModeSpec {
  id: 'guide' | 'assist' | 'delegate';
  name: string;
  tagline: string;
  bestFor: string;
  artefactWrites: string;
  externalSends: string;
  backgroundRoutines: string;
  specialGuarantee: string;
  cadenceOptions?: string[];
}

export const USAGE_MODES: UsageModeSpec[] = [
  {
    id: 'guide',
    name: 'Guide',
    tagline: 'Coaches and previews. Never mutates artefacts without explicit version-bound consent.',
    bestFor: 'First-week rollouts, regulated PMOs, and onboarding new project managers.',
    artefactWrites:
      'Unrequested writes render as inert "Preview (not applied)" recommendations. Applying requires an authenticated click bound to the exact file version — stale previews are refused.',
    externalSends:
      'Held as private "For you to follow up (not sent)" notes. Never posted to shared channels.',
    backgroundRoutines:
      'Watcher and scheduler side effects are denied outright. Private best-practice coaching tips (max 3, permanently dismissible) arrive via DM.',
    specialGuarantee:
      'Switching to Guide automatically cancels any pending Assist or Delegate write approvals on the next tick.',
  },
  {
    id: 'assist',
    name: 'Assist',
    tagline: 'Drafts artefacts, reconciles trackers, and pauses at human gates before anything external leaves.',
    bestFor: 'Active delivery teams wanting daily PM leverage while keeping humans firmly on the trigger.',
    artefactWrites:
      'Proposes structured charters, risk registers, and memory updates with explicit source citations and one-click Save / Undo.',
    externalSends:
      'Unrequested sends stay private follow-up notes; requested external updates route to an authorised approver with exact channel preview.',
    backgroundRoutines:
      'Watchers flag roadmap changes and tracker drift in real time while honouring the single-nudge anti-noise cap.',
    specialGuarantee:
      'Default starting mode for every fresh vault — paired with Shadow Mode so teams verify behaviour before enabling live writes.',
  },
  {
    id: 'delegate',
    name: 'Delegate',
    tagline: 'Maintains explicitly scoped project files on your chosen cadence while keeping external gates locked.',
    bestFor: 'High-velocity SMB teams and mature PMOs with established vaults and trusted boundaries.',
    artefactWrites:
      'Unattended maintenance is restricted strictly to vault-relative paths declared in delegate_scope. Anything outside scope is held back with a logged reason.',
    externalSends:
      'Approval gate is never bypassed. External messages and high-risk actions always require an authorised human decision.',
    backgroundRoutines:
      'Runs watcher-driven updates on your chosen rhythm — batching net changes cleanly so deleted drafts never create noise.',
    specialGuarantee:
      'Every automated write captures a byte-exact pre-write snapshot; /waffle undo last rolls back immediately and steps down autonomy.',
    cadenceOptions: ['As it happens', 'Daily digest batch', 'Weekly rollup batch'],
  },
];

export interface ScopeMatrixRow {
  agent: string;
  agentScopes: string;
  skillScopes: string;
  effectiveAccess: string;
  blockedExample: string;
}

export const SCOPE_MATRIX: ScopeMatrixRow[] = [
  {
    agent: 'Project Manager',
    agentScopes: 'projects, decision_log',
    skillScopes: 'projects',
    effectiveAccess: 'projects only',
    blockedExample: 'Refuses hr_summaries and salary_bands',
  },
  {
    agent: 'HR Professional Pack',
    agentScopes: 'hr, hr_summaries, compliance',
    skillScopes: 'hr_summaries',
    effectiveAccess: 'hr_summaries only',
    blockedExample: 'Refuses decision_log and board_notes',
  },
  {
    agent: 'MCP Client (Cowork)',
    agentScopes: 'projects, decision_log, glossary',
    skillScopes: 'projects (channel-bound)',
    effectiveAccess: 'Current project only',
    blockedExample: 'Other projects & HR folders hidden before ranking',
  },
  {
    agent: 'Any Agent (Path Traversal)',
    agentScopes: 'projects',
    skillScopes: 'projects/../decision_log/q4.md',
    effectiveAccess: 'Denied (fails run)',
    blockedExample: 'Resolved before check; zero partial data returned',
  },
];

export interface InstallMethod {
  id: 'macos' | 'windows' | 'mcp' | 'linux';
  label: string;
  subtitle: string;
  timeEstimate: string;
  steps: { title: string; detail: string }[];
  codeLabel: string;
  code: string;
  note: string;
}

export const INSTALL_METHODS: InstallMethod[] = [
  {
    id: 'macos',
    label: 'macOS App',
    subtitle: 'Apple Silicon menu-bar tray app with bundled CLI and Zero-YAML Settings',
    timeEstimate: '90 seconds',
    steps: [
      {
        title: 'Download & verify SHA-256',
        detail: 'Grab WaffleOS-macos-arm64.dmg and SHA256SUMS from the public releases channel and verify integrity before opening.',
      },
      {
        title: 'Drag to Applications & open Settings',
        detail: 'Launch Waffle OS from Applications. Pick your LLM provider (Anthropic Claude, OpenAI, OpenRouter, or local Ollama) and test connection.',
      },
      {
        title: 'Connect Slack via Socket Mode',
        detail: 'Paste your bot & app tokens or generate the Socket Mode manifest from Settings. Save changes starts the local daemon automatically.',
      },
    ],
    codeLabel: 'Verify checksum & inspect vault health',
    code: `# 1. Verify release integrity
grep WaffleOS-macos-arm64.dmg SHA256SUMS | shasum -a 256 -c -

# 2. Optional CLI health check via bundled binary
"/Applications/Waffle OS.app/Contents/MacOS/waffle" \\
  --root ~/waffle-vault doctor`,
    note: 'Runs locally on 127.0.0.1:23166. Secrets stay in .env.local (mode 0600) on your machine.',
  },
  {
    id: 'windows',
    label: 'Windows Setup',
    subtitle: 'Native Windows installer with system tray supervisor and local vault',
    timeEstimate: '90 seconds',
    steps: [
      {
        title: 'Download & check hash',
        detail: 'Download WaffleOS-Setup-x64.exe from the public releases channel and confirm its SHA-256 hash in PowerShell.',
      },
      {
        title: 'Run Setup & configure brain',
        detail: 'Setup installs binaries to Program Files and keeps your vault, secrets, and logs cleanly under %LOCALAPPDATA%\\WaffleOS\\vault.',
      },
      {
        title: 'Connect Slack & trackers in Tray Settings',
        detail: 'Configure your AI provider, approver IDs, and Jira/CSV/MS Project trackers in the Settings UI — no YAML editing required.',
      },
    ],
    codeLabel: 'Verify installer checksum in PowerShell',
    code: `# Verify SHA-256 against release SHA256SUMS
certutil -hashfile WaffleOS-Setup-x64.exe SHA256

# After Setup finishes, run readiness check anytime
waffle doctor`,
    note: 'Zero console flashes. Single-instance supervised tray with clean Start, Stop, Restart, and Logs access.',
  },
  {
    id: 'mcp',
    label: 'Claude Desktop MCP',
    subtitle: 'Zero-server local stdio connector for Claude Desktop & Cowork',
    timeEstimate: '60 seconds',
    steps: [
      {
        title: 'No app, no API key, no admin setup',
        detail: 'waffle mcp serves seven typed tools directly to Claude Desktop over local stdio without hosting a server.',
      },
      {
        title: 'Add to claude_desktop_config.json',
        detail: 'Paste the MCP server block with --root pointed at your writable Markdown vault and restart Claude Desktop.',
      },
      {
        title: 'Waffle holds the keys',
        detail: 'Claude can search scoped knowledge, draft requests, and ask request_action — while humans decide every high-risk approval.',
      },
    ],
    codeLabel: 'claude_desktop_config.json',
    code: `{
  "mcpServers": {
    "waffle": {
      "command": "waffle",
      "args": ["--root", "/Users/you/waffle-vault", "mcp"]
    }
  }
}`,
    note: 'Tools exposed: submit_request, search_knowledge, retain_fact, request_action, check_action, list_pending_approvals.',
  },
  {
    id: 'linux',
    label: 'Linux & Docker',
    subtitle: 'Prebuilt x86-64 binary or hardened local Docker Compose deployment',
    timeEstimate: '2 minutes',
    steps: [
      {
        title: 'Initialize a standalone Markdown vault',
        detail: 'Verify waffle-linux-amd64 against SHA256SUMS, initialize ~/waffle-vault, and generate a 32-byte daemon token.',
      },
      {
        title: 'Run locally or in Docker Compose',
        detail: 'Docker validates the entire vault at build time, binds strictly to 127.0.0.1, and volume-mounts memory/, logs/, and tmp/.',
      },
      {
        title: 'Take an offline tour first',
        detail: 'Run waffle demo, waffle search, and waffle replay fully offline before connecting any external LLM or Slack workspace.',
      },
    ],
    codeLabel: 'Linux binary quick start',
    code: `chmod +x waffle-linux-amd64
./waffle-linux-amd64 --root ~/waffle-vault init-root
printf 'WAFFLE_DAEMON_TOKEN=%s\\n' "$(openssl rand -hex 32)" > ~/waffle-vault/.env.local
chmod 600 ~/waffle-vault/.env.local

# Or run the hardened container stack
export WAFFLE_DAEMON_TOKEN="$(openssl rand -hex 32)"
docker compose up --build`,
    note: 'Clean uninstall anytime with waffle uninstall — removes generated config while leaving your Markdown vault intact.',
  },
];

export const PORTABLE_PACK_FILES = [
  { path: 'pack.yaml', role: 'Canonical manifest, semver & contract gate', kind: 'Core' },
  { path: 'pack.lock', role: 'Deterministic SHA-256 checksums for every file', kind: 'Audit' },
  { path: 'agents/project-manager.agent.yaml', role: 'Persona, permissions, memory scopes & token budgets', kind: 'Agent' },
  { path: 'skills/scope-tradeoff-watch/SKILL.md', role: 'Open Agent Skills workflow, inputs & validation rules', kind: 'Skill' },
  { path: 'policies/approvals.yaml', role: 'Deterministic human-in-the-loop gates (never prompt prose)', kind: 'Policy' },
  { path: 'policies/security.yaml', role: 'Prompt-injection defences & untrusted content rules', kind: 'Security' },
  { path: 'tools/mcp.servers.json', role: 'Standard MCP tool schemas with x-waffle metadata', kind: 'MCP' },
  { path: 'secrets.schema.yaml', role: 'Secret names & provider URLs only — never values', kind: 'Secrets' },
];
