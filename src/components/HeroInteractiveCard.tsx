import React, { useState } from 'react';
import { Check, RotateCcw, ArrowUpRight, ShieldCheck, FileText } from 'lucide-react';
import { WaffleMark } from './WaffleMark';

type ScenarioId = 'tradeoff' | 'delivery' | 'drift';

interface ResolutionState {
  tradeoff: null | 'A' | 'B' | 'C';
  delivery: null | 'approved' | 'rejected';
  drift: null | 'updated' | 'kept';
}

export const HeroInteractiveCard: React.FC = () => {
  const [scenario, setScenario] = useState<ScenarioId>('tradeoff');
  const [resolved, setResolved] = useState<ResolutionState>({
    tradeoff: null,
    delivery: null,
    drift: null,
  });

  const handleReset = (key: ScenarioId) => {
    setResolved((prev) => ({ ...prev, [key]: null }));
  };

  return (
    <div className="bg-[#111318] text-[#F5F4F0] rounded-2xl border border-[#111318] overflow-hidden flex flex-col justify-between h-full">
      {/* Interactive Scenario Switcher Header */}
      <div className="px-5 pt-4 pb-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-white/60">
          <WaffleMark className="w-3.5 h-3.5 text-white" />
          <span className="font-medium text-white/90">Interactive Slack Gate</span>
          <span aria-hidden="true">·</span>
          <span>Try clicking an approval</span>
        </div>

        <div
          role="tablist"
          aria-label="Live Slack governance scenarios"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-white/6"
        >
          {(
            [
              { id: 'tradeoff', label: 'Scope Trade-Off' },
              { id: 'delivery', label: 'Exec Delivery' },
              { id: 'drift', label: 'Tracker Drift' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={scenario === tab.id}
              onClick={() => setScenario(tab.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                scenario === tab.id
                  ? 'bg-white text-[#111318]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Card Surface */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
        {scenario === 'tradeoff' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/60">
              <span className="font-mono text-white/85">/waffle tradeoff phoenix &quot;SSO SAML (+5d)&quot;</span>
              <span>Channel: #pm-ops · Role: founder</span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-white tracking-tight">
                Scope Trade-Off Analysis — Project Phoenix
              </h3>
              <p className="text-sm text-white/70 leading-relaxed">
                Adding client-requested SSO SAML (+5 working days) shifts unmitigated P80 delivery from{' '}
                <span className="font-mono tabular-nums text-white">Jan 11</span> to{' '}
                <span className="font-mono tabular-nums text-[#E69924]">Jan 18</span>. Choose one option to lock Baseline v2:
              </p>
            </div>

            {resolved.tradeoff === null ? (
              <div className="space-y-2.5">
                {[
                  {
                    id: 'A' as const,
                    title: 'Option A — Paid Scope Add',
                    metrics: 'P80 Jan 18 · +$6,250 · 86% target confidence',
                    detail: 'Absorbs SSO SAML onto critical path and triggers billing change order.',
                  },
                  {
                    id: 'B' as const,
                    title: 'Option B — Cost-Neutral Scope Swap',
                    metrics: 'P80 Jan 11 · $0 delta · 91% target confidence',
                    detail: 'Defers non-critical "CSV Audit Export" (wp-14) to Release 1.1 to protect go-live.',
                  },
                  {
                    id: 'C' as const,
                    title: 'Option C — Excused Schedule Slip',
                    metrics: 'P80 Jan 18 · $0 fee · Client-attributed delay',
                    detail: 'Logs client-requested delay on Baseline v2 ledger without vendor penalty.',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setResolved((prev) => ({ ...prev, tradeoff: opt.id }))}
                    className="w-full text-left p-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-[#E69924]/60 transition-colors duration-150 group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-white group-hover:text-[#F4B454] transition-colors">
                        {opt.title}
                      </span>
                      <span className="text-xs font-medium text-white/80 group-hover:text-white whitespace-nowrap shrink-0">
                        Approve {opt.id}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-mono tabular-nums text-[#E69924]">{opt.metrics}</p>
                    <p className="mt-1 text-xs text-white/65 leading-relaxed">{opt.detail}</p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-white/[0.05] border border-white/12 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Check className="w-4 h-4 text-[#E69924] shrink-0" />
                    <span>
                      Option {resolved.tradeoff} Approved — Baseline v1 → v2 Locked
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleReset('tradeoff')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-white/85 hover:text-white bg-white/10 hover:bg-white/15 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Undo Write
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-white/10 text-xs">
                  <div>
                    <div className="text-white/50">Immutable Snapshot</div>
                    <div className="font-mono text-white/90 mt-0.5">memory/baselines/phoenix/v002.json</div>
                  </div>
                  <div>
                    <div className="text-white/50">SHA-256 Receipt Digest</div>
                    <div className="font-mono text-[#E69924] mt-0.5 tabular-nums">9f4a21c8...e70b4d12</div>
                  </div>
                  <div>
                    <div className="text-white/50">Cross-Channel Delivery</div>
                    <div className="text-white/90 mt-0.5">Posted summary to #exec-updates</div>
                  </div>
                  <div>
                    <div className="text-white/50">Signed Webhook</div>
                    <div className="font-mono text-white/90 mt-0.5">decision.approved (HMAC-SHA256)</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {scenario === 'delivery' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/60">
              <span>Origin: #pm-ops (private)</span>
              <span className="text-[#E69924] font-medium">Destination: #exec-updates</span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-white tracking-tight">
                Approval Required — External Stakeholder Update
              </h3>
              <p className="text-xs text-white/60">
                Every date, figure, and owner verified against project memory and Jira snapshot.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-2.5 text-sm text-white/85 leading-relaxed">
              <p className="font-medium text-white">Phoenix Weekly Status — Week 48</p>
              <p className="text-xs text-white/75 leading-relaxed">
                API auth migration completed on schedule (ALP-138). Go-live target remains{' '}
                <span className="font-mono tabular-nums text-white">Dec 12</span> pending vendor sandbox credentials owned by Priya Nair. Budget utilisation is{' '}
                <span className="font-mono tabular-nums text-white">$28,400 / $40,000</span>.
              </p>
              <div className="pt-2 border-t border-white/10 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-white/55">
                <span className="inline-flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  projects/phoenix.md#L42
                </span>
                <span>trackers/roadmap.csv#row=14</span>
                <span>0 ungrounded claims</span>
              </div>
            </div>

            {resolved.delivery === null ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setResolved((prev) => ({ ...prev, delivery: 'approved' }))}
                  className="px-4 py-2 text-xs font-semibold bg-[#E69924] hover:bg-[#d58a18] text-[#111318] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Approve &amp; Post to #exec-updates
                </button>
                <button
                  type="button"
                  onClick={() => setResolved((prev) => ({ ...prev, delivery: 'rejected' }))}
                  className="px-4 py-2 text-xs font-medium bg-white/8 hover:bg-white/14 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Reject Draft
                </button>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/12 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-white/90">
                  {resolved.delivery === 'approved'
                    ? 'Delivered cleanly to #exec-updates · Receipt appended to logs/approvals.jsonl'
                    : 'Rejected by authorised founder · Nothing posted to #exec-updates'}
                </div>
                <button
                  type="button"
                  onClick={() => handleReset('delivery')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-white/85 hover:text-white bg-white/10 hover:bg-white/15 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Preview
                </button>
              </div>
            )}
          </div>
        )}

        {scenario === 'drift' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/60">
              <span>Tracker Sync · Jira Cloud (read-only)</span>
              <span className="font-mono text-white/80">ALP-142</span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-white tracking-tight">
                Memory &amp; Tracker Disagree — Launch Readiness Gate
              </h3>
              <p className="text-xs text-white/65 leading-relaxed">
                Trackers never overwrite project memory silently. Confirm which date Agent Waffle should cite going forward.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-1">
                <div className="text-xs text-white/55">Waffle remembers</div>
                <div className="text-sm font-semibold font-mono tabular-nums text-white">2026-12-12</div>
                <div className="text-xs text-white/60">Quoted by Priya in #proj-phoenix (Nov 28)</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-[#E69924]/45 space-y-1">
                <div className="text-xs text-[#E69924]">Jira ALP-142 says</div>
                <div className="text-sm font-semibold font-mono tabular-nums text-white">2026-12-19</div>
                <div className="text-xs text-white/60">Updated in Jira sprint board · 14m ago</div>
              </div>
            </div>

            {resolved.drift === null ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setResolved((prev) => ({ ...prev, drift: 'updated' }))}
                  className="px-4 py-2 text-xs font-semibold bg-[#E69924] hover:bg-[#d58a18] text-[#111318] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Update Memory to Dec 19
                </button>
                <button
                  type="button"
                  onClick={() => setResolved((prev) => ({ ...prev, drift: 'kept' }))}
                  className="px-4 py-2 text-xs font-medium bg-white/8 hover:bg-white/14 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Keep What I Have
                </button>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/12 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-white/90">
                  {resolved.drift === 'updated'
                    ? 'Memory updated to 2026-12-19 with ALP-142 citation · Pre-write snapshot saved for Undo'
                    : 'Kept 2026-12-12 · Won’t ask again unless ALP-142 changes'}
                </div>
                <button
                  type="button"
                  onClick={() => handleReset('drift')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-white/85 hover:text-white bg-white/10 hover:bg-white/15 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Undo
                </button>
              </div>
            )}
          </div>
        )}

        {/* Grounded Architectural Footnote inside card */}
        <div className="pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/55">
          <div className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E69924]" />
            <span>Enforced in code by ApprovalEngine &amp; ModePolicy — never prompt-only</span>
          </div>
          <a
            href="#governance"
            className="inline-flex items-center gap-1 text-white/80 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>Inspect trust model</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
