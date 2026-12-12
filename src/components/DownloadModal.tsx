import React, { useEffect } from 'react';
import { X, Download, Terminal, ArrowRight } from 'lucide-react';
import { WaffleMark } from './WaffleMark';

interface DownloadModalProps {
  open: boolean;
  onClose: () => void;
}

const RELEASES_URL = 'https://github.com/thepmexpert/waffle-os-releases/releases/latest';

export const DownloadModal: React.FC<DownloadModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111318]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl border border-[#111318]/12 p-6 sm:p-8 space-y-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#111318]/8">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs text-[#6C7385]">
              <WaffleMark className="w-4 h-4 text-[#111318]" />
              <span>Agent Waffle v1.0 · Local-First Release</span>
            </div>
            <h2 id="download-modal-title" className="text-2xl font-semibold tracking-tight text-[#111318]">
              Choose your installation path
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close download modal"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#4B5262] hover:text-[#111318] hover:bg-[#111318]/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {[
            {
              title: 'macOS (Apple Silicon)',
              asset: 'WaffleOS-macos-arm64.dmg',
              detail: 'Menu-bar tray app + bundled CLI + Zero-YAML Settings',
              href: RELEASES_URL,
            },
            {
              title: 'Windows (64-bit)',
              asset: 'WaffleOS-Setup-x64.exe',
              detail: 'Native installer + system tray supervisor + local vault',
              href: RELEASES_URL,
            },
            {
              title: 'Linux x86-64 Binary',
              asset: 'waffle-linux-amd64 + SHA256SUMS',
              detail: 'Standalone binary or hardened Docker Compose stack',
              href: RELEASES_URL,
            },
          ].map((pkg) => (
            <a
              key={pkg.title}
              href={pkg.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-4 p-4 rounded-xl border border-[#111318]/10 hover:border-[#111318]/30 bg-[#FAF9F7] hover:bg-white transition-colors group"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="text-sm font-semibold text-[#111318]">{pkg.title}</div>
                <div className="text-xs font-mono text-[#9A5B06] truncate">{pkg.asset}</div>
                <div className="text-xs text-[#6C7385]">{pkg.detail}</div>
              </div>
              <Download className="w-4 h-4 text-[#4B5262] group-hover:text-[#111318] shrink-0" />
            </a>
          ))}
        </div>

        <div className="pt-4 border-t border-[#111318]/8 flex flex-wrap items-center justify-between gap-3 text-xs">
          <a
            href="#install"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 font-medium text-[#4B5262] hover:text-[#111318] transition-colors"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>View SHA-256 verification &amp; Claude Desktop MCP setup</span>
          </a>
          <a
            href="#briefing"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 font-semibold text-[#111318] hover:text-[#9A5B06] transition-colors"
          >
            <span>Enterprise briefing</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
