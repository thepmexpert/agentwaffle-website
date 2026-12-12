import React, { useState } from 'react';
import { Check, ArrowRight, Terminal, Shield, FileSpreadsheet, GitBranch } from 'lucide-react';
import { USE_CASES, type UseCaseItem } from '../data/waffleData';

const UseCaseArtifact: React.FC<{ item: UseCaseItem }> = ({ item }) => {
  if (item.artifactType === 'onboard') {
    return (
      <div className="bg-white rounded-2xl border border-[#111318]/10 p-6 space-y-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#111318]/8">
          <div className="space-y-0.5">
            <div className="text-xs text-[#6C7385]">Day-1 Project Health Snapshot</div>
            <div className="text-base font-semibold text-[#111318]">Project Phoenix — Baseline Proposal</div>
          </div>
          <span className="text-xs font-mono text-[#6C7385] tabular-nums">14 files · 182 msgs</span>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-medium text-[#4B5262]">Sources scanned &amp; grounded</div>
          <div className="divide-y divide-[#111318]/8 border border-[#111318]/8 rounded-xl">
            {[
              { src: '#proj-phoenix (last 30d)', extracted: '4 decisions · 6 open commitments' },
              { src: 'phoenix-docs/roadmap-q4.xlsx', extracted: '28 milestones · 3 overdue items' },
              { src: 'phoenix-docs/launch-plan.xml', extracted: 'MS Project critical path parsed' },
            ].map((row) => (
              <div key={row.src} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[#111318]">{row.src}</span>
                <span className="text-[#4B5262] tabular-nums">{row.extracted}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#FAF9F7] border border-[#111318]/8 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#111318]">Strict no_data Contract</span>
            <span className="font-mono text-[#9A5B06]">2 gaps flagged</span>
          </div>
          <p className="text-xs text-[#4B5262] leading-relaxed">
            Missing confirmed budget cap and vendor security sign-off owner. Waffle lists both as open questions instead of guessing [TBD] estimates.
          </p>
        </div>

        <div className="flex items-center justify-between pt-2 text-xs text-[#6C7385]">
          <span>Proposed outputs: projects/phoenix.md · trackers/phoenix-milestones.csv</span>
          <span className="font-medium text-[#111318]">Awaiting PM approval</span>
        </div>
      </div>
    );
  }

  if (item.artifactType === 'tradeoff') {
    return (
      <div className="bg-white rounded-2xl border border-[#111318]/10 p-6 space-y-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#111318]/8">
          <div className="space-y-0.5">
            <div className="text-xs text-[#6C7385]">PocketPMO MCP 1.2.0 · Monte Carlo Verification</div>
            <div className="text-base font-semibold text-[#111318]">Probabilistic Go-Live Forecast</div>
          </div>
          <span className="text-xs font-mono text-[#9A5B06] tabular-nums">UK Calendar</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'P50 Likely', date: 'Jan 09', delta: '+3 work days' },
            { label: 'P80 Target', date: 'Jan 18', delta: '+5 work days' },
            { label: 'P90 Conservative', date: 'Jan 24', delta: '+8 work days' },
          ].map((stat) => (
            <div key={stat.label} className="p-3.5 rounded-xl bg-[#FAF9F7] border border-[#111318]/8">
              <div className="text-[11px] text-[#6C7385]">{stat.label}</div>
              <div className="mt-1 text-lg font-semibold font-mono tabular-nums text-[#111318]">{stat.date}</div>
              <div className="mt-0.5 text-[11px] font-mono tabular-nums text-[#9A5B06]">{stat.delta}</div>
            </div>
          ))}
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="font-medium text-[#4B5262]">Top risk drivers &amp; ledger output</div>
          <div className="divide-y divide-[#111318]/8 border border-[#111318]/8 rounded-xl">
            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#111318]">wp-07 · SSO SAML IdP integration</span>
              <span className="font-mono tabular-nums text-[#4B5262]">3 / 5 / 9 days</span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#111318]">Baseline audit trail</span>
              <span className="font-mono text-[#4B5262]">v001.json → v002.json</span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#111318]">Receipt exports</span>
              <span className="font-mono text-[#4B5262]">.json · .md · printable .html</span>
            </div>
          </div>
        </div>

        <div className="text-xs text-[#6C7385] flex items-center justify-between pt-1">
          <span>Offline fallback: local deterministic PERT/CPM engine</span>
          <span className="font-mono text-[#111318]">HMAC-SHA256 webhook</span>
        </div>
      </div>
    );
  }

  if (item.artifactType === 'drift') {
    return (
      <div className="bg-white rounded-2xl border border-[#111318]/10 p-6 space-y-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#111318]/8">
          <div className="space-y-0.5">
            <div className="text-xs text-[#6C7385]">Read-Only Tracker Sync · Office Hours</div>
            <div className="text-base font-semibold text-[#111318]">Connected Project Sources</div>
          </div>
          <FileSpreadsheet className="w-4 h-4 text-[#6C7385]" />
        </div>

        <div className="divide-y divide-[#111318]/8 border border-[#111318]/8 rounded-xl">
          {[
            { name: 'Jira Cloud (ALP, BET)', items: '148 tickets', sync: 'Every 30m · Local cache' },
            { name: 'trackers/roadmap.xlsx', items: '64 milestones', sync: 'Fresh read per query' },
            { name: 'trackers/launch-plan.xml', items: '92 MS Project tasks', sync: 'XML resource & finish dates' },
          ].map((row) => (
            <div key={row.name} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-medium text-[#111318]">{row.name}</div>
                <div className="text-[#6C7385] mt-0.5">{row.sync}</div>
              </div>
              <span className="font-mono tabular-nums text-[#4B5262]">{row.items}</span>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-[#FAF9F7] border border-[#111318]/8 space-y-2 text-xs">
          <div className="font-semibold text-[#111318]">Drift detected on 1 milestone</div>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <div className="text-[#6C7385]">Project memory</div>
              <div className="font-mono text-[#111318] mt-0.5">Owner: Priya Nair</div>
            </div>
            <div>
              <div className="text-[#9A5B06]">Roadmap CSV #row=18</div>
              <div className="font-mono text-[#111318] mt-0.5">Owner: Marcus Chen</div>
            </div>
          </div>
          <p className="text-[#6C7385] pt-1">
            PM receives a DM card with Update Memory / Keep What I Have — trackers never alter memory silently.
          </p>
        </div>
      </div>
    );
  }

  if (item.artifactType === 'status') {
    return (
      <div className="bg-white rounded-2xl border border-[#111318]/10 p-6 space-y-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#111318]/8">
          <div className="space-y-0.5">
            <div className="text-xs text-[#6C7385]">Grounded Outward Message Check</div>
            <div className="text-base font-semibold text-[#111318]">Draft Verification Before Approval</div>
          </div>
          <GitBranch className="w-4 h-4 text-[#6C7385]" />
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-xl bg-[#FAF9F7] border border-[#111318]/8 space-y-2">
            <div className="flex items-center justify-between text-[#6C7385]">
              <span>Drafted in #pm-ops</span>
              <span className="font-medium text-[#111318]">Target: #exec-updates</span>
            </div>
            <p className="text-[#111318] leading-relaxed">
              &ldquo;Phoenix Phase 2 completed 9 of 11 deliverables. Go-live remains Dec 12; remaining blocker is EU data-residency sign-off (ALP-151, owner: Hannah Park).&rdquo;
            </p>
          </div>

          <div className="divide-y divide-[#111318]/8 border border-[#111318]/8 rounded-xl">
            {[
              { claim: 'Dec 12 go-live date', source: 'memory/projects/phoenix.md#L18', verified: 'Grounded' },
              { claim: 'ALP-151 · Hannah Park', source: 'trackers/.snapshots/jira.json', verified: 'Grounded' },
              { claim: '9 of 11 deliverables', source: 'trackers/roadmap.csv#row=2..12', verified: 'Grounded' },
            ].map((c) => (
              <div key={c.claim} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-medium text-[#111318]">{c.claim}</span>
                  <span className="text-[#6C7385] ml-2 font-mono text-[11px]">{c.source}</span>
                </div>
                <span className="text-[#111318] font-medium">{c.verified}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="text-xs text-[#6C7385]">
          Optional strict enforcement: set <span className="font-mono text-[#111318]">draft_grounding_enforcement: block</span> in config/skills.yaml.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#111318]/10 p-6 space-y-5">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#111318]/8">
        <div className="space-y-0.5">
          <div className="text-xs text-[#6C7385]">External Agent Policy Table · waffle serve</div>
          <div className="text-base font-semibold text-[#111318]">What Connected Agents Can Ask</div>
        </div>
        <Shield className="w-4 h-4 text-[#6C7385]" />
      </div>

      <div className="divide-y divide-[#111318]/8 border border-[#111318]/8 rounded-xl text-xs">
        {[
          { action: 'read, search', decision: 'Allowed (scoped)', approver: 'Automatic within read_scopes' },
          { action: 'write_file, edit_code, create_task', decision: 'Pending', approver: 'Project manager decides' },
          { action: 'send_email, post_public', decision: 'Pending', approver: 'Founder decides' },
          { action: 'run_command, delete, payment', decision: 'Pending / Denied', approver: 'Founder or deny_action rule' },
          { action: 'Daemon unreachable / expired', decision: 'Denied (fail-closed)', approver: 'Silence is never a yes' },
        ].map((row) => (
          <div key={row.action} className="px-4 py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-center">
            <span className="sm:col-span-5 font-mono text-[#111318]">{row.action}</span>
            <span className="sm:col-span-3 font-medium text-[#9A5B06]">{row.decision}</span>
            <span className="sm:col-span-4 text-[#4B5262]">{row.approver}</span>
          </div>
        ))}
      </div>

      <div className="text-xs text-[#6C7385] flex flex-wrap items-center justify-between gap-2">
        <span>Works with Claude Desktop, Cowork, Hermes, and OpenClaw</span>
        <span className="font-mono text-[#111318]">127.0.0.1 stdio MCP</span>
      </div>
    </div>
  );
};

export const UseCasesSection: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(USE_CASES[0].id);
  const activeCase = USE_CASES.find((item) => item.id === activeId) ?? USE_CASES[0];

  return (
    <section id="use-cases" className="py-24 lg:py-32 border-t border-[#111318]/8">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Section Header */}
        <div className="max-w-2xl space-y-4">
          <p className="text-sm font-medium text-[#9A5B06]">Where Agent Waffle Works Every Day</p>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#111318] leading-[1.12]">
            Real decisions happen in Slack threads, not dashboards.
          </h2>
          <p className="text-base text-[#4B5262] leading-relaxed">
            Agent Waffle lives where your team already communicates. Select a workflow below to inspect how Waffle turns noisy conversations and trackers into governed, audit-ready delivery.
          </p>
        </div>

        {/* Interactive Use-Case Switcher */}
        <div
          role="tablist"
          aria-label="Agent Waffle use cases"
          className="mt-10 flex items-center gap-1.5 p-1.5 bg-[#EFECE6] rounded-xl overflow-x-auto max-w-full"
        >
          {USE_CASES.map((item) => {
            const isActive = item.id === activeCase.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(item.id)}
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#111318] shadow-xs'
                    : 'text-[#4B5262] hover:text-[#111318]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Active Use-Case Showcase */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Narrative & Before/After */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="text-sm font-medium text-[#6C7385]">{activeCase.kicker}</div>
              <h3 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#111318] leading-snug">
                {activeCase.headline}
              </h3>
              <p className="text-[15px] text-[#4B5262] leading-relaxed">
                {activeCase.summary}
              </p>
            </div>

            {/* Command Line Reference */}
            <div className="p-3.5 rounded-xl bg-[#111318] text-[#F5F4F0] flex items-center gap-3 overflow-x-auto">
              <Terminal className="w-4 h-4 text-[#E69924] shrink-0" />
              <code className="text-xs sm:text-[13px] font-mono whitespace-nowrap">
                {activeCase.command}
              </code>
            </div>

            {/* Before vs After Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[#111318]/8">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#6C7385]">Without Agent Waffle</div>
                <p className="text-sm text-[#4B5262] leading-relaxed">{activeCase.before}</p>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#9A5B06]">With Agent Waffle</div>
                <p className="text-sm text-[#111318] leading-relaxed">{activeCase.after}</p>
              </div>
            </div>

            {/* Shipped Guarantees */}
            <ul className="space-y-2.5 pt-2">
              {activeCase.guarantees.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-[#111318]">
                  <Check className="w-4 h-4 text-[#9A5B06] mt-0.5 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <a
                href="#install"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#111318] hover:text-[#9A5B06] transition-colors"
              >
                <span>Try this workflow locally in 90 seconds</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Live Artifact */}
          <div className="lg:col-span-6">
            <UseCaseArtifact item={activeCase} />
          </div>
        </div>
      </div>
    </section>
  );
};
