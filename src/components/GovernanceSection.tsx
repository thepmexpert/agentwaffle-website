import React, { useState } from 'react';
import { ShieldCheck, Lock, History, Eye } from 'lucide-react';
import { USAGE_MODES, SCOPE_MATRIX } from '../data/waffleData';

export const GovernanceSection: React.FC = () => {
  const [selectedModeId, setSelectedModeId] = useState<'guide' | 'assist' | 'delegate'>('assist');
  const [selectedCadence, setSelectedCadence] = useState<string>('Daily digest batch');

  const activeMode = USAGE_MODES.find((m) => m.id === selectedModeId) ?? USAGE_MODES[1];

  return (
    <section id="governance" className="py-24 lg:py-32 bg-[#111318] text-[#F5F4F0] waffle-grid-dark">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-20">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-sm font-medium text-[#E69924]">Trust &amp; Governance Architecture</p>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-white leading-[1.12]">
              The LLM drafts. Deterministic code governs. Humans decide.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-white/70 leading-relaxed">
              Prompt instructions alone fail under pressure. Every boundary in Agent Waffle — from read scopes to channel-locked approval buttons — is enforced server-side in code and covered by automated trust-boundary tests.
            </p>
          </div>
        </div>

        {/* Interactive Autonomy Dial: Guide / Assist / Delegate */}
        <div className="rounded-2xl bg-[#181B22] border border-white/10 p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
            <div className="space-y-1.5">
              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                Earned Autonomy Dial: Guide, Assist, Delegate
              </h3>
              <p className="text-sm text-white/65 max-w-xl">
                A usage mode narrows authority; it never widens it. Switch modes in Desktop Settings without restarting the daemon.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Usage modes"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/6 self-start"
            >
              {USAGE_MODES.map((mode) => {
                const isSelected = mode.id === activeMode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedModeId(mode.id)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#E69924] text-[#111318] font-semibold'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {mode.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="text-sm text-[#E69924] font-medium">
                {activeMode.name} Mode · {activeMode.id === 'assist' ? 'Default on fresh vault' : activeMode.id === 'guide' ? 'Strict preview-only' : 'Explicitly scoped'}
              </div>
              <p className="text-lg text-white font-medium leading-snug">
                {activeMode.tagline}
              </p>
              <p className="text-sm text-white/65 leading-relaxed">
                <span className="text-white/90 font-medium">Best for:</span> {activeMode.bestFor}
              </p>

              {activeMode.cadenceOptions && (
                <div className="pt-3 space-y-2.5">
                  <div className="text-xs text-white/55 font-medium">Delegate background cadence</div>
                  <div className="flex flex-wrap gap-2">
                    {activeMode.cadenceOptions.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSelectedCadence(option)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          selectedCadence === option
                            ? 'border-[#E69924] bg-[#E69924]/15 text-[#F4B454]'
                            : 'border-white/12 text-white/70 hover:text-white hover:border-white/25'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-white/55 leading-relaxed">
                    {selectedCadence === 'As it happens'
                      ? 'Runs watcher-driven artefact updates inside delegate_scope whenever a proactive nudge slot is free.'
                      : 'Holds watcher updates until the window opens, then drains one net-change batch (persisted in tmp/usage-cadence-state.json).'}
                  </p>
                </div>
              )}

              <div className="pt-4 border-t border-white/10 text-xs text-white/75 leading-relaxed">
                <span className="text-white font-medium">Hard rail:</span> {activeMode.specialGuarantee}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Artefact & Memory Writes', body: activeMode.artefactWrites },
                { label: 'External Communications', body: activeMode.externalSends },
                { label: 'Watchers & Routines', body: activeMode.backgroundRoutines },
              ].map((col) => (
                <div
                  key={col.label}
                  className="p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5"
                >
                  <div className="text-xs font-semibold text-white">{col.label}</div>
                  <p className="text-xs text-white/70 leading-relaxed">{col.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Asymmetric Governance Architecture Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Wide Card: Least-Privilege Scoped Memory Matrix */}
          <div className="lg:col-span-7 rounded-2xl bg-[#181B22] border border-white/10 p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <h3 className="text-xl font-semibold text-white tracking-tight">
                  Least-Privilege Memory Intersection
                </h3>
                <p className="text-sm text-white/65 leading-relaxed">
                  A skill run reads a folder only when both the agent manifest and the skill contract allow it. Paths resolve before checks — path traversal fails the run immediately.
                </p>
              </div>
              <Lock className="w-5 h-5 text-[#E69924] shrink-0 mt-1" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/12 text-white/55">
                    <th className="py-2.5 pr-4 font-medium">Specialist</th>
                    <th className="py-2.5 px-3 font-medium">Effective Access</th>
                    <th className="py-2.5 pl-3 font-medium">Enforced Boundary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {SCOPE_MATRIX.map((row) => (
                    <tr key={row.agent}>
                      <td className="py-3 pr-4 font-medium text-white whitespace-nowrap">{row.agent}</td>
                      <td className="py-3 px-3 font-mono text-[#E69924] whitespace-nowrap">{row.effectiveAccess}</td>
                      <td className="py-3 pl-3 text-white/70">{row.blockedExample}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="text-xs text-white/55 pt-1">
              Backed by plain Markdown files and an owner-only SQLite FTS5 search index (mode 0700). Correct or forget any fact with <span className="font-mono text-white/85">/waffle correct</span> or <span className="font-mono text-white/85">/waffle forget</span>.
            </div>
          </div>

          {/* Right Stack: 3 Hardened Guarantees */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-6">
            <div className="rounded-2xl bg-[#181B22] border border-white/10 p-6 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-white">Hardened Prompt &amp; Trigger Rails</h3>
                <ShieldCheck className="w-4 h-4 text-[#E69924]" />
              </div>
              <p className="text-sm text-white/65 leading-relaxed">
                Trusted skill instructions travel strictly in the <span className="font-mono text-white/85">system</span> channel while untrusted Slack text, files, and tracker rows stay isolated in <span className="font-mono text-white/85">user</span>. Watcher or external-agent runs never inherit human standing grants.
              </p>
            </div>

            <div className="rounded-2xl bg-[#181B22] border border-white/10 p-6 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-white">Byte-Exact Undo &amp; Decision Journal</h3>
                <History className="w-4 h-4 text-[#E69924]" />
              </div>
              <p className="text-sm text-white/65 leading-relaxed">
                Every vault write captures a pre-write snapshot so <span className="font-mono text-white/85">/waffle undo last</span> restores the exact prior bytes. Every gate evaluation writes an append-only receipt to <span className="font-mono text-white/85">logs/decision-journal.jsonl</span> with zero prompt leakage.
              </p>
            </div>

            <div className="rounded-2xl bg-[#181B22] border border-white/10 p-6 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-white">Proof-Backed Net Hours Returned</h3>
                <Eye className="w-4 h-4 text-[#E69924]" />
              </div>
              <p className="text-sm text-white/65 leading-relaxed">
                Built-in Desktop ROI Dashboard tracks net hours returned minus human review time — counting only completed, delivered, human-verified work and keeping all telemetry strictly local.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
