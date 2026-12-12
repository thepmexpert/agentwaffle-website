import React, { useEffect, useState } from 'react';
import { Check, Copy, ArrowRight } from 'lucide-react';
import { INSTALL_METHODS } from '../data/waffleData';

interface InstallAndContactSectionProps {
  prefilledNote?: string;
}

export const InstallAndContactSection: React.FC<InstallAndContactSectionProps> = ({
  prefilledNote,
}) => {
  const [activeInstallId, setActiveInstallId] = useState<'macos' | 'windows' | 'mcp' | 'linux'>('macos');
  const [copied, setCopied] = useState(false);

  // Enterprise briefing form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [companySize, setCompanySize] = useState('25–150 people');
  const [surface, setSurface] = useState('Slack + Jira / Spreadsheets');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefilledNote) {
      setNotes(prefilledNote);
      setSubmitted(false);
    }
  }, [prefilledNote]);

  const activeMethod = INSTALL_METHODS.find((m) => m.id === activeInstallId) ?? INSTALL_METHODS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeMethod.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedName) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!emailPattern.test(trimmedEmail)) {
      setFormError('Please enter a valid work email address.');
      return;
    }

    setFormError(null);
    setSubmitted(true);
  };

  return (
    <section id="install" className="py-24 lg:py-32 border-t border-[#111318]/8 bg-[#F4F2ED]/65">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Column: 90-Second Local Install */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <p className="text-sm font-medium text-[#9A5B06]">Local-First Installation</p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#111318] leading-[1.15]">
                Up and running in 90 seconds. Verifiable before first launch.
              </h2>
              <p className="text-base text-[#4B5262] leading-relaxed">
                Every release publishes SHA-256 checksums. Start offline with <span className="font-mono text-[#111318]">waffle demo</span>, or wire up Slack and Claude Desktop MCP without touching a cloud console.
              </p>
            </div>

            {/* OS / Surface Segmented Selector */}
            <div
              role="tablist"
              aria-label="Installation platforms"
              className="inline-flex items-center gap-1 p-1 bg-[#E8E5DE] rounded-xl overflow-x-auto max-w-full"
            >
              {INSTALL_METHODS.map((method) => {
                const isActive = method.id === activeMethod.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveInstallId(method.id);
                      setCopied(false);
                    }}
                    className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#111318] shadow-xs'
                        : 'text-[#4B5262] hover:text-[#111318]'
                    }`}
                  >
                    {method.label}
                  </button>
                );
              })}
            </div>

            {/* Active Install Details */}
            <div className="bg-white rounded-2xl border border-[#111318]/10 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#111318]/8">
                <div>
                  <h3 className="text-lg font-semibold text-[#111318]">{activeMethod.label}</h3>
                  <p className="text-xs text-[#6C7385] mt-0.5">{activeMethod.subtitle}</p>
                </div>
                <span className="text-xs font-mono text-[#9A5B06] tabular-nums">
                  Est. {activeMethod.timeEstimate}
                </span>
              </div>

              <ol className="space-y-4">
                {activeMethod.steps.map((step, idx) => (
                  <li key={step.title} className="grid grid-cols-12 gap-3 items-start">
                    <span className="col-span-1 text-xs font-mono font-medium text-[#9A5B06] tabular-nums pt-0.5">
                      0{idx + 1}.
                    </span>
                    <div className="col-span-11 space-y-0.5">
                      <div className="text-sm font-semibold text-[#111318]">{step.title}</div>
                      <p className="text-xs sm:text-sm text-[#4B5262] leading-relaxed">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>

              {/* Code Block */}
              <div className="rounded-xl bg-[#111318] text-[#F5F4F0] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between gap-3">
                  <span className="text-xs text-white/60 font-mono">{activeMethod.codeLabel}</span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-white/85 hover:text-white bg-white/10 hover:bg-white/15 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#E69924]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-white/90">
                  <code>{activeMethod.code}</code>
                </pre>
              </div>

              <p className="text-xs text-[#6C7385] leading-relaxed">{activeMethod.note}</p>
            </div>
          </div>

          {/* Right Column: Enterprise Briefing & Team Onboarding Form */}
          <div id="briefing" className="lg:col-span-5">
            <div className="bg-white rounded-2xl border border-[#111318]/10 p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#9A5B06]">SMB Pilots &amp; Enterprise Security Reviews</p>
                <h3 className="text-2xl font-semibold tracking-tight text-[#111318]">
                  Book a governed rollout walkthrough
                </h3>
                <p className="text-sm text-[#4B5262] leading-relaxed">
                  Want help mapping your Slack approval roles, Jira sync, PocketPMO forecasting, or custom domain packs? Share your stack and we will prepare a live walkthrough.
                </p>
              </div>

              {submitted ? (
                <div className="p-6 rounded-xl bg-[#FAF9F7] border border-[#111318]/10 space-y-4">
                  <div className="flex items-center gap-2.5 text-base font-semibold text-[#111318]">
                    <Check className="w-5 h-5 text-[#9A5B06] shrink-0" />
                    <span>Briefing request received</span>
                  </div>
                  <p className="text-sm text-[#4B5262] leading-relaxed">
                    Thank you, <span className="font-medium text-[#111318]">{name}</span>. We have logged your walkthrough request for{' '}
                    <span className="font-mono text-xs text-[#111318]">{email}</span> ({companySize} · {surface}).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setEmail('');
                      setNotes('');
                    }}
                    className="text-xs font-semibold text-[#111318] hover:text-[#9A5B06] underline underline-offset-4 cursor-pointer"
                  >
                    Submit another request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="briefing-name" className="block text-xs font-medium text-[#111318]">
                      Full name
                    </label>
                    <input
                      id="briefing-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111318]/15 bg-[#FAF9F7] text-[#111318] placeholder:text-[#6C7385]/70 focus:bg-white focus:border-[#111318] transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="briefing-email" className="block text-xs font-medium text-[#111318]">
                      Work email
                    </label>
                    <input
                      id="briefing-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111318]/15 bg-[#FAF9F7] text-[#111318] placeholder:text-[#6C7385]/70 focus:bg-white focus:border-[#111318] transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="briefing-size" className="block text-xs font-medium text-[#111318]">
                        Team size
                      </label>
                      <select
                        id="briefing-size"
                        value={companySize}
                        onChange={(e) => setCompanySize(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#111318]/15 bg-[#FAF9F7] text-[#111318] focus:bg-white focus:border-[#111318] transition-colors"
                      >
                        <option>Under 25 people</option>
                        <option>25–150 people</option>
                        <option>150–1,000 people</option>
                        <option>1,000+ enterprise</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="briefing-surface" className="block text-xs font-medium text-[#111318]">
                        Primary workflow
                      </label>
                      <select
                        id="briefing-surface"
                        value={surface}
                        onChange={(e) => setSurface(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#111318]/15 bg-[#FAF9F7] text-[#111318] focus:bg-white focus:border-[#111318] transition-colors"
                      >
                        <option>Slack + Jira / Spreadsheets</option>
                        <option>Claude Desktop MCP</option>
                        <option>PocketPMO Scope Trade-Offs</option>
                        <option>Enterprise Security &amp; Packs</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="briefing-notes" className="block text-xs font-medium text-[#111318]">
                      What project workflow are you looking to govern? (Optional)
                    </label>
                    <textarea
                      id="briefing-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Executive status updates from Jira, scope change trade-offs, or local Ollama deployment..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111318]/15 bg-[#FAF9F7] text-[#111318] placeholder:text-[#6C7385]/70 focus:bg-white focus:border-[#111318] transition-colors resize-none"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="text-xs font-medium text-[#B42318]">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#111318] hover:bg-[#232731] rounded-lg transition-colors cursor-pointer"
                  >
                    <span>Schedule Walkthrough</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-[11px] text-[#6C7385] leading-relaxed">
                    No sales spam. You can also download and evaluate Agent Waffle locally offline before speaking with anyone.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
