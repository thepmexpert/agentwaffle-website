export type ArchLayerId = 'surfaces' | 'coordinator' | 'governance' | 'packs' | 'vault';
export type CameraPresetId = 'isometric' | 'cutaway' | 'top';

export interface ArchLayerSpec {
  id: ArchLayerId;
  index: string;
  shortLabel: string;
  name: string;
  subtitle: string;
  summary: string;
  assembledY: number;
  explodedY: number;
  accentHex: string;
  cameraFocus: {
    pos: [number, number, number];
    target: [number, number, number];
  };
  modules: { name: string; role: string }[];
  invariant: string;
  artifacts: string[];
}

export const ARCH_LAYERS: ArchLayerSpec[] = [
  {
    id: 'surfaces',
    index: '05',
    shortLabel: 'Surfaces',
    name: 'Conversational & Agent Surfaces',
    subtitle: 'Where people and external AI clients reach Agent Waffle',
    summary:
      'Agent Waffle meets teams in Slack Socket Mode, serves seven typed tools to Claude Desktop and Cowork over local stdio MCP, and runs a supervised desktop tray app on macOS and Windows. Inbound text is sanitised and wrapped as untrusted data before it ever touches a prompt.',
    assembledY: 2.36,
    explodedY: 4.95,
    accentHex: '#E69924',
    cameraFocus: { pos: [7.2, 6.8, 7.6], target: [0, 4.6, 0] },
    modules: [
      { name: 'SlackAdapter (Socket Mode)', role: 'Handles @Waffle mentions, /waffle commands, and Block Kit approval clicks without public webhooks' },
      { name: 'McpStdioServer (waffle mcp)', role: 'Exposes search_knowledge, submit_request, retain_fact, and request_action over 127.0.0.1 stdio' },
      { name: 'Desktop Tray Supervisor', role: 'Native macOS & Windows tray app with Zero-YAML Settings and orphan-free process control' },
      { name: 'Opt-In Adapters', role: 'Teams Adaptive Cards, Paperclip webhooks, and OpenClaw bring-your-own-agent bridge' },
    ],
    invariant: 'Daemon tokens stay strictly on 127.0.0.1 or HTTPS; Slack drops all bot-authored messages before ingestion.',
    artifacts: ['config/slack.yaml', 'config/cowork.yaml', 'tray.toml', 'waffle mcp'],
  },
  {
    id: 'coordinator',
    index: '04',
    shortLabel: 'Coordinator',
    name: '8-Phase Coordinator & Brain Router',
    subtitle: 'Deterministic orchestration paired with your chosen LLM',
    summary:
      'Every message, watcher signal, or cron tick enters an eight-phase pipeline: ingestion, routing, triage, resolution, execution, approval, output, and post-processing. Trusted skill instructions stay strictly in the system channel while untrusted user content stays isolated in the user channel.',
    assembledY: 1.77,
    explodedY: 3.72,
    accentHex: '#D8DEE9',
    cameraFocus: { pos: [7.4, 5.2, 7.6], target: [0, 3.45, 0] },
    modules: [
      { name: 'Coordinator Runtime', role: 'Executes 8-phase lifecycle with strict token budgets and single-agent reply deduplication' },
      { name: 'ModePolicy (Guide / Assist / Delegate)', role: 'Enforces server-side autonomy rails that narrow authority without restarting the daemon' },
      { name: 'Bring-Your-Own-Brain Clients', role: 'Native Anthropic Messages API (Claude), OpenAI, OpenRouter, and local Ollama support' },
      { name: 'Grounding Validator', role: 'Flags ungrounded dates, owners, or figures on outward drafts and enforces the no_data contract' },
    ],
    invariant: 'Prompt wording never grants execution authority; switching to Guide cancels pending Assist/Delegate approvals.',
    artifacts: ['config/runtime.yaml', 'config/routing.yaml', 'config/skills.yaml'],
  },
  {
    id: 'governance',
    index: '03',
    shortLabel: 'Governance',
    name: 'Deterministic Governance & Verification',
    subtitle: 'RulesEngine, ApprovalEngine, and PocketPMO Monte Carlo',
    summary:
      'High-impact actions, scope trade-offs, and external sends pause deterministically at the governance layer. Authorised humans resolve approval cards in the exact channel they were posted to, locking immutable SHA-256 baseline snapshots and firing optional signed webhooks.',
    assembledY: 1.18,
    explodedY: 2.5,
    accentHex: '#E69924',
    cameraFocus: { pos: [7.6, 3.9, 7.8], target: [0, 2.35, 0] },
    modules: [
      { name: 'RulesEngine', role: 'Evaluates deterministic YAML predicates before any LLM action or external agent request commits' },
      { name: 'ApprovalEngine', role: 'Verifies bound approver roles (project_manager_human, founder) and originating Slack channel' },
      { name: 'Trigger-Run Injection Rails', role: 'Blocks watchers, schedules, and external agents from inheriting human standing grants' },
      { name: 'PocketPMO MCP 1.2.0 Verifier', role: 'Runs country-calendar Monte Carlo P50/P80/P90 forecasts with local PERT/CPM offline fallback' },
    ],
    invariant: 'Silence is never a yes — expired approvals, broken rules, or unreachable daemons always fail closed.',
    artifacts: ['config/approvers.yaml', 'rules/*.md', 'memory/baselines/<project>/vNNN.json'],
  },
  {
    id: 'packs',
    index: '02',
    shortLabel: 'Packs',
    name: 'Portable Agent Packs & Skills Library',
    subtitle: 'Open Agent Skills & MCP standards with waffle governance sidecars',
    summary:
      'Professional expertise ships as versioned, checksum-verified folders bundling SKILL.md workflows, agent manifests, routines, and policies. Start with the 21+ PM and service management skills or import modular specialists like the 36-skill HR Professional Pack.',
    assembledY: 0.59,
    explodedY: 1.28,
    accentHex: '#94A3B8',
    cameraFocus: { pos: [7.5, 2.6, 7.7], target: [0, 1.25, 0] },
    modules: [
      { name: '21+ Core PM & Service Skills', role: 'Charters, WBS, scope trade-off watch, risk registers, incident triage, and earned value' },
      { name: 'Watchers & Schedulers', role: 'Hash-based file watchers and cron routines that emit reference-only events on your cadence' },
      { name: 'Plugin-Contained Installs', role: 'Imports cleanly into plugins/<pack-id>/ + config/routing.d/ with pack.lock SHA-256 audit' },
      { name: 'Optional Domain Packs', role: 'Modular packs (such as packs/human-resources) attach via additive agent-associations.yaml' },
    ],
    invariant: 'Packs declare secret names only (secrets.schema.yaml) — never credentials, and never spray files across the vault.',
    artifacts: ['pack.yaml', 'pack.lock', 'skills/**/SKILL.md', 'policies/approvals.yaml'],
  },
  {
    id: 'vault',
    index: '01',
    shortLabel: 'Vault',
    name: 'Local-First Markdown Vault & Trackers',
    subtitle: 'Plain-text data sovereignty, FTS5 search, and byte-exact undo',
    summary:
      'Every remembered fact, project charter, tracker snapshot, and decision receipt lives on disk under your control. Reads enforce the strict intersection of agent and skill memory scopes, while every write captures a pre-write snapshot for instant byte-exact rollback.',
    assembledY: 0.0,
    explodedY: 0.0,
    accentHex: '#C97A10',
    cameraFocus: { pos: [7.6, 1.8, 7.9], target: [0, 0.35, 0] },
    modules: [
      { name: 'Scoped MemoryVault', role: 'Plain Markdown files + retention JSONL with path-traversal protection and PII hygiene scans' },
      { name: 'SQLite FTS5 Search Cache', role: 'Owner-only (mode 0700) BM25 full-text index stored outside the synced Markdown tree' },
      { name: 'Read-Only Tracker Connectors', role: 'Jira Cloud snapshots, .csv/.xlsx roadmaps, and MS Project .xml exports with drift detection' },
      { name: 'EventBus, Undo & ROI Ledger', role: 'Append-only logs/events.jsonl, logs/decision-journal.jsonl, and local Net Hours Returned rollup' },
    ],
    invariant: 'Zero cloud database lock-in; any automated or approved vault write rolls back byte-for-byte via /waffle undo last.',
    artifacts: ['memory/projects/*.md', 'tmp/index/knowledge.sqlite', 'trackers/.snapshots/', 'logs/decision-journal.jsonl'],
  },
];

export const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  isometric: {
    label: 'Isometric',
    pos: [8.4, 6.2, 8.8],
    target: [0, 2.1, 0],
  },
  cutaway: {
    label: 'Side Cutaway',
    pos: [0.3, 3.0, 11.4],
    target: [0, 2.2, 0],
  },
  top: {
    label: 'Top Grid',
    pos: [0.01, 12.6, 2.8],
    target: [0, 1.8, 0],
  },
};
