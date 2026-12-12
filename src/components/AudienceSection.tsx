import React from 'react';
import { Check, ArrowRight, Layers, FolderTree } from 'lucide-react';
import { PORTABLE_PACK_FILES } from '../data/waffleData';

interface AudienceSectionProps {
  onOpenDownload: () => void;
}

export const AudienceSection: React.FC<AudienceSectionProps> = ({ onOpenDownload }) => {
  return (
    <>
      {/* SMB & Enterprise Dual-Audience Architecture */}
      <section id="enterprise" className="py-24 lg:py-32 border-b border-[#111318]/8">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-16">
          <div className="max-w-2xl space-y-4">
            <p className="text-sm font-medium text-[#9A5B06]">Designed for Real Organisations</p>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#111318] leading-[1.12]">
              Fast enough for a 15-person team. Rigorous enough for an enterprise PMO.
            </h2>
            <p className="text-base text-[#4B5262] leading-relaxed">
              Most tools force a trade-off between simple day-one setup and real compliance boundaries. Agent Waffle ships the same hardened runtime to both — start light on a laptop, scale to regulated delivery teams without a migration.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* SMB Card */}
            <div className="bg-white rounded-2xl border border-[#111318]/10 p-8 sm:p-10 flex flex-col justify-between gap-8">
              <div className="space-y-6">
                <div className="space-y-2 pb-6 border-b border-[#111318]/8">
                  <div className="text-xs font-medium text-[#6C7385]">
                    Small &amp; Medium Businesses · Founders &amp; Delivery Leads
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight text-[#111318]">
                    Senior PM discipline without another SaaS seat tax
                  </h3>
                  <p className="text-sm text-[#4B5262] leading-relaxed">
                    Install the macOS or Windows tray app in 90 seconds, connect your own AI key, and point Waffle at Slack. No DevOps, no YAML editing, and no cloud subscription lock-in.
                  </p>
                </div>

                <ul className="space-y-3.5 text-sm text-[#111318]">
                  {[
                    'Zero-YAML Desktop Settings for Slack, approver IDs, and trackers',
                    'Bring your own brain: Anthropic Claude, OpenAI, OpenRouter, or local Ollama',
                    'Shadow Mode first week — inspect every proposed draft before enabling live sends',
                    '3-Option Scope Trade-Off Cards stop agencies and SMBs from absorbing free scope creep',
                    'Built-in Net Hours Returned dashboard proves real time saved minus review effort',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <Check className="w-4 h-4 text-[#9A5B06] mt-0.5 shrink-0" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#111318]/8 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-[#6C7385]">Ready in 90 seconds · Local-first</span>
                <button
                  type="button"
                  onClick={onOpenDownload}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#111318] hover:bg-[#232731] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Download Desktop App</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Enterprise Card */}
            <div className="bg-white rounded-2xl border border-[#111318]/10 p-8 sm:p-10 flex flex-col justify-between gap-8">
              <div className="space-y-6">
                <div className="space-y-2 pb-6 border-b border-[#111318]/8">
                  <div className="text-xs font-medium text-[#9A5B06]">
                    Enterprise &amp; Regulated PMOs · Security &amp; Operations
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight text-[#111318]">
                    Full data sovereignty, verifiable audit trails, and zero silent writes
                  </h3>
                  <p className="text-sm text-[#4B5262] leading-relaxed">
                    Your Markdown vault, secrets, and FTS5 index remain on infrastructure you control. Deterministic rules enforce approval routing, role boundaries, and tamper-evident baseline ledgers.
                  </p>
                </div>

                <ul className="space-y-3.5 text-sm text-[#111318]">
                  {[
                    'Local-first & Docker-ready deployment — vault data never sent to a Waffle cloud',
                    'Vault Admin lock (usage_mode_managed_by) prevents unauthorised autonomy drift',
                    'Replayable append-only event log & SHA-256 baseline receipts for ISO 27001 / EU AI Act audits',
                    'Strict least-privilege memory scoping separates HR, Finance, and Project folders in code',
                    'Signed HTTPS HMAC-SHA256 webhooks connect approved decisions to ERP, Make, or n8n',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <Check className="w-4 h-4 text-[#9A5B06] mt-0.5 shrink-0" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#111318]/8 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-[#6C7385]">Architecture review &amp; custom domain packs</span>
                <a
                  href="#briefing"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#111318] bg-[#FAF9F7] hover:bg-[#EFECE6] border border-[#111318]/15 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Request Enterprise Briefing</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Grounded Architectural Proof Strip (Factual v1.0 figures) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-[#111318]/10">
            {[
              {
                figure: '21+ Skills',
                label: 'Project & service management library out of the box',
              },
              {
                figure: '4 Brains',
                label: 'Native Claude, OpenAI, OpenRouter, and local Ollama support',
              },
              {
                figure: 'SHA-256',
                label: 'Tamper-evident baseline receipts & pack.lock verification',
              },
              {
                figure: '0 Lock-In',
                label: 'Plain Markdown vault — open in Obsidian, Git, or any editor',
              },
            ].map((item) => (
              <div key={item.figure} className="space-y-1.5">
                <div className="text-2xl sm:text-3xl font-semibold tracking-tight font-mono tabular-nums text-[#111318]">
                  {item.figure}
                </div>
                <p className="text-xs sm:text-sm text-[#4B5262] leading-relaxed">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portable Agent Packs & Two-Tier Adoption */}
      <section id="packs" className="py-24 lg:py-32">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            {/* Left Editorial Narrative */}
            <div className="lg:col-span-6 space-y-8">
              <div className="space-y-4">
                <p className="text-sm font-medium text-[#9A5B06]">Open Standards · Two-Tier Adoption</p>
                <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#111318] leading-[1.15]">
                  A prompt gives you a paragraph. A Portable Pack gives you a governed specialist.
                </h2>
                <p className="text-base text-[#4B5262] leading-relaxed">
                  Adopt Agent Waffle at your own pace. Start with portable Markdown skills inside your existing host, or run the full governed coordinator with deterministic approval gates, watchers, and optional specialist packs.
                </p>
              </div>

              {/* Two-Tier Comparison */}
              <div className="space-y-4">
                <div className="p-6 rounded-2xl bg-white border border-[#111318]/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#111318]">01. Tier 1 — Portable Skills Library</h3>
                    <Layers className="w-4 h-4 text-[#6C7385]" />
                  </div>
                  <p className="text-sm text-[#4B5262] leading-relaxed">
                    Standard <span className="font-mono text-[#111318]">SKILL.md</span> bundles (charters, WBS, risk registers, incident triage, earned value) that drop cleanly into Hermes, Paperclip, or Claude Desktop via MCP — zero runtime lock-in.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-[#111318]/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#111318]">02. Tier 2 — Full Governed Runtime &amp; Domain Packs</h3>
                    <FolderTree className="w-4 h-4 text-[#9A5B06]" />
                  </div>
                  <p className="text-sm text-[#4B5262] leading-relaxed">
                    Add deterministic routing, approval gates, read-only tracker sync, and modular domain packs — such as the optional <span className="font-medium text-[#111318]">HR Professional Pack</span> (36 skills with high-risk HR actions strictly gated to founder).
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#111318]/8 space-y-2 text-xs text-[#6C7385] leading-relaxed">
                <p>
                  <span className="font-semibold text-[#111318]">Honest v1.0 Platform Scope:</span> Slack and Claude Desktop MCP are our headline production surfaces. Jira Cloud, spreadsheets (.csv/.xlsx), and MS Project (.xml) operate via read-only sync and drift detection. Microsoft Teams, Paperclip, and OpenClaw ship as opt-in adapters.
                </p>
              </div>
            </div>

            {/* Right Pack Anatomy Tree */}
            <div className="lg:col-span-6">
              <div className="bg-white rounded-2xl border border-[#111318]/10 overflow-hidden">
                <div className="px-6 py-4 border-b border-[#111318]/8 flex flex-wrap items-center justify-between gap-2 bg-[#FAF9F7]">
                  <div>
                    <div className="text-xs text-[#6C7385]">Canonical Pack Structure</div>
                    <div className="text-sm font-semibold font-mono text-[#111318]">
                      waffle pack validate | import | export | diff
                    </div>
                  </div>
                  <span className="text-xs text-[#4B5262]">Isolated under plugins/&lt;pack-id&gt;/</span>
                </div>

                <div className="divide-y divide-[#111318]/8">
                  {PORTABLE_PACK_FILES.map((file) => (
                    <div
                      key={file.path}
                      className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 hover:bg-[#FAF9F7]/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs sm:text-[13px] font-mono font-medium text-[#111318] truncate">
                          {file.path}
                        </div>
                        <div className="text-xs text-[#6C7385] mt-0.5">{file.role}</div>
                      </div>
                      <span className="text-[11px] font-medium text-[#4B5262] shrink-0">
                        {file.kind}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="px-6 py-4 border-t border-[#111318]/8 bg-[#FAF9F7] text-xs text-[#4B5262] leading-relaxed">
                  Built on open <span className="font-medium text-[#111318]">Agent Skills</span> and{' '}
                  <span className="font-medium text-[#111318]">MCP</span> standards, with Waffle governance stored cleanly inside a single <span className="font-mono text-[#111318]">x-waffle</span> namespace. Uninstall any pack in two deletions with zero residue.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
