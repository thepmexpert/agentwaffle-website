import React, { useState } from 'react';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroInteractiveCard } from './components/HeroInteractiveCard';
import { UseCasesSection } from './components/UseCasesSection';
import { ArchitectureDecompositionSection } from './components/ArchitectureDecompositionSection';
import { GovernanceSection } from './components/GovernanceSection';
import { AudienceSection } from './components/AudienceSection';
import { RoiCalculatorSection } from './components/RoiCalculatorSection';
import { InstallAndContactSection } from './components/InstallAndContactSection';
import { DownloadModal } from './components/DownloadModal';
import { WaffleMark } from './components/WaffleMark';

export default function App() {
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [briefingNote, setBriefingNote] = useState<string>('');

  const handleCarryRoiToBriefing = (summary: string) => {
    setBriefingNote(summary);
    const el = document.getElementById('briefing');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF9F7] text-[#111318]">
      <Navbar onOpenDownload={() => setDownloadOpen(true)} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative waffle-grid-bg pt-14 pb-20 lg:pt-20 lg:pb-28">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-stretch">
              {/* Left Proposition Column */}
              <div className="lg:col-span-6 flex flex-col justify-center space-y-8">
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4B5262]">
                    <span className="text-[#9A5B06]">Agent Waffle</span>
                    <span aria-hidden="true">·</span>
                    <span>Local-first AI project management</span>
                    <span aria-hidden="true">·</span>
                    <span>Slack &amp; MCP</span>
                  </div>

                  <h1
                    className="font-semibold tracking-tight text-[#111318] leading-[1.08]"
                    style={{ fontSize: 'clamp(2.15rem, 3.7vw, 3.35rem)' }}
                  >
                    The project manager&apos;s private AI assistant that asks before it acts.
                  </h1>

                  <p className="text-base sm:text-lg text-[#4B5262] leading-relaxed max-w-xl">
                    Agent Waffle connects to Slack, local Markdown memory, spreadsheets, MS Project plans, and Jira — drafting charters, catching schedule drift, and quantifying scope trade-offs with human approval and byte-exact undo on every decision.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setDownloadOpen(true)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#111318] hover:bg-[#232731] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Download Desktop App</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <a
                    href="#use-cases"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium text-[#111318] hover:text-[#9A5B06] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explore real workflows</span>
                    <ArrowDown className="w-4 h-4" />
                  </a>
                </div>

                {/* Quiet Unboxed Compatibility Strip */}
                <div className="pt-6 border-t border-[#111318]/10 space-y-2">
                  <div className="text-xs text-[#6C7385]">Works with the stack you already run</div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-medium text-[#111318]">
                    <span>Slack</span>
                    <span className="text-[#111318]/25" aria-hidden="true">/</span>
                    <span>Claude Desktop MCP</span>
                    <span className="text-[#111318]/25" aria-hidden="true">/</span>
                    <span>Jira Cloud</span>
                    <span className="text-[#111318]/25" aria-hidden="true">/</span>
                    <span>MS Project &amp; Excel</span>
                    <span className="text-[#111318]/25" aria-hidden="true">/</span>
                    <span>Anthropic, OpenAI &amp; Ollama</span>
                  </div>
                </div>
              </div>

              {/* Right Interactive Product Stage */}
              <div className="lg:col-span-6">
                <HeroInteractiveCard />
              </div>
            </div>

            {/* Full-Width Three-Pillar Grounding Strip below Hero Split */}
            <div className="mt-16 lg:mt-20 pt-10 border-t border-[#111318]/10 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
              <div className="space-y-2">
                <div className="text-xs font-mono text-[#9A5B06]">01.</div>
                <h2 className="text-lg font-semibold text-[#111318] tracking-tight">
                  Source-cited Markdown memory
                </h2>
                <p className="text-sm text-[#4B5262] leading-relaxed">
                  Every decision, owner, and date lives in plain Markdown indexed with SQLite FTS5. If evidence is missing, Waffle says so plainly instead of fabricating [TBD] filler.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-mono text-[#9A5B06]">02.</div>
                <h2 className="text-lg font-semibold text-[#111318] tracking-tight">
                  Earned autonomy with byte-exact undo
                </h2>
                <p className="text-sm text-[#4B5262] leading-relaxed">
                  Start in Shadow Mode, approve external messages and scope trade-offs in Slack with one click, and roll back any vault write byte-for-byte in seconds.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-mono text-[#9A5B06]">03.</div>
                <h2 className="text-lg font-semibold text-[#111318] tracking-tight">
                  Runs locally, speaks any brain
                </h2>
                <p className="text-sm text-[#4B5262] leading-relaxed">
                  Native macOS and Windows tray app with Zero-YAML Settings and direct support for Anthropic Claude, OpenAI, OpenRouter, and private local Ollama models.
                </p>
              </div>
            </div>
          </div>
        </section>

        <UseCasesSection />
        <ArchitectureDecompositionSection />
        <GovernanceSection />
        <AudienceSection onOpenDownload={() => setDownloadOpen(true)} />
        <RoiCalculatorSection onCarryToBriefing={handleCarryRoiToBriefing} />
        <InstallAndContactSection prefilledNote={briefingNote} />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#111318]/10 bg-[#FAF9F7]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-md">
            <a
              href="#top"
              className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-[#111318]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <WaffleMark className="w-4 h-4 text-[#111318]" />
              <span>Agent Waffle</span>
            </a>
            <p className="text-xs text-[#6C7385] leading-relaxed">
              The local-first, human-governed AI project management layer for SMB teams and enterprise PMOs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#4B5262]">
            <a href="#use-cases" className="hover:text-[#111318] transition-colors">
              Use Cases
            </a>
            <a href="#architecture" className="hover:text-[#111318] transition-colors">
              Architecture
            </a>
            <a href="#governance" className="hover:text-[#111318] transition-colors">
              Governance
            </a>
            <a href="#enterprise" className="hover:text-[#111318] transition-colors">
              Enterprise
            </a>
            <a href="#packs" className="hover:text-[#111318] transition-colors">
              Portable Packs
            </a>
            <a href="#roi" className="hover:text-[#111318] transition-colors">
              ROI Calculator
            </a>
            <a href="#install" className="hover:text-[#111318] transition-colors">
              Install
            </a>
            <a
              href="https://github.com/thepmexpert/waffle-os-releases/releases/latest"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#111318] transition-colors"
            >
              Releases
            </a>
          </div>
        </div>

        <div className="border-t border-[#111318]/6">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6C7385]">
            <span>© {new Date().getFullYear()} Agent Waffle (agentwaffle.com). All rights reserved.</span>
            <span>Plain Markdown memory · SHA-256 baseline receipts · Zero cloud lock-in</span>
          </div>
        </div>
      </footer>

      <DownloadModal open={downloadOpen} onClose={() => setDownloadOpen(false)} />
    </div>
  );
}
