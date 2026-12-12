import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { WaffleMark } from './WaffleMark';

interface NavbarProps {
  onOpenDownload: () => void;
}

const NAV_LINKS = [
  { href: '#use-cases', label: 'Use Cases' },
  { href: '#architecture', label: 'Architecture' },
  { href: '#governance', label: 'Governance' },
  { href: '#roi', label: 'ROI' },
  { href: '#install', label: 'Install' },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenDownload }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F7]/90 backdrop-blur-md border-b border-[#111318]/8">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 text-[17px] font-semibold tracking-tight text-[#111318] whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <WaffleMark className="w-5 h-5 text-[#111318]" />
          <span>Agent Waffle</span>
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5262]">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-[#111318] transition-colors duration-150 whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenDownload}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#111318] hover:bg-[#232731] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Get Agent Waffle
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#111318] hover:bg-[#111318]/5 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#111318]/8 bg-[#FAF9F7] px-6 py-4 space-y-1">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 text-sm font-medium text-[#111318] hover:text-[#9A5B06] transition-colors"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-3 border-t border-[#111318]/8">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenDownload();
              }}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#111318] hover:bg-[#232731] rounded-lg transition-colors cursor-pointer"
            >
              Get Agent Waffle
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
