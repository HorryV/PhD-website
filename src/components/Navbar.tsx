import { useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface NavbarProps {
  onNavigateTick: () => void;
}

const NAV_LINKS = [
  { num: '01', label: 'Research', href: '#research' },
  { num: '02', label: 'Archive', href: '#archive' },
  { num: '03', label: 'About', href: '#about' },
  { num: '04', label: 'Credentials', href: '#credentials' },
  { num: '05', label: 'Contact', href: '#contact' },
];

export function Navbar({ onNavigateTick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E6ED] bg-[#F7F8FA]/90 backdrop-blur-md dark:border-[#1E222B] dark:bg-[#0A0B0D]/90">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={onNavigateTick}
          className="font-display text-base font-bold tracking-tight text-[#0F141A] whitespace-nowrap shrink-0 transition-colors hover:text-emerald-600 dark:text-[#F4F5F7] dark:hover:text-emerald-400"
        >
          {PROFILE.name}
        </a>

        {/* Zone 2: 5 concise single-line numbered anchors */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={onNavigateTick}
              className="group inline-flex items-baseline gap-1.5 text-sm font-medium text-[#4B5563] whitespace-nowrap shrink-0 transition-colors hover:text-[#0F141A] dark:text-[#9CA3AF] dark:hover:text-[#F4F5F7]"
            >
              <span className="font-mono text-[11px] tabular-nums text-emerald-700 dark:text-emerald-400">
                {item.num}
              </span>
              <span className="relative py-0.5 after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-full after:origin-left after:scale-x-0 after:bg-emerald-500 after:transition-transform after:duration-200 group-hover:after:scale-x-100">
                {item.label}
              </span>
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={PROFILE.cvPath}
            download="Harkirat_Singh_CV.pdf"
            onClick={onNavigateTick}
            className="hidden items-center gap-2 rounded-md bg-[#0F141A] px-4 py-2 text-xs font-medium text-[#F4F5F7] whitespace-nowrap shrink-0 transition-colors hover:bg-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 sm:inline-flex dark:bg-[#F4F5F7] dark:text-[#0A0B0D] dark:hover:bg-emerald-400"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download CV</span>
          </a>

          <button
            type="button"
            onClick={() => {
              onNavigateTick();
              setMobileOpen((prev) => !prev);
            }}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E2E6ED] text-[#0F141A] transition-colors hover:border-emerald-500 lg:hidden dark:border-[#232730] dark:text-[#F4F5F7]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E2E6ED] bg-[#F7F8FA] px-5 py-4 lg:hidden dark:border-[#1E222B] dark:bg-[#0A0B0D]">
          <nav className="flex flex-col divide-y divide-[#E2E6ED] dark:divide-[#1E222B]">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => {
                  onNavigateTick();
                  setMobileOpen(false);
                }}
                className="flex items-center justify-between py-3 text-sm font-medium text-[#0F141A] dark:text-[#F4F5F7]"
              >
                <span>{item.label}</span>
                <span className="font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                  {item.num}
                </span>
              </a>
            ))}
          </nav>
          <a
            href={PROFILE.cvPath}
            download="Harkirat_Singh_CV.pdf"
            onClick={() => {
              onNavigateTick();
              setMobileOpen(false);
            }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-[#0F141A] px-4 py-2.5 text-xs font-medium text-[#F4F5F7] dark:bg-[#F4F5F7] dark:text-[#0A0B0D]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download CV</span>
          </a>
        </div>
      )}
    </header>
  );
}
