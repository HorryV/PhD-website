import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Download } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface ContactFooterProps {
  onActionTick: () => void;
}

export function ContactFooter({ onActionTick }: ContactFooterProps) {
  const [copiedKey, setCopiedKey] = useState<'email' | 'phone' | null>(null);

  const handleCopy = async (key: 'email' | 'phone', value: string) => {
    onActionTick();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Graceful fallback if clipboard API unavailable
    }
  };

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-10 bg-[#F7F8FA] dark:bg-[#0A0B0D]"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Editorial Contact Statement */}
          <div className="lg:col-span-6">
            <p className="font-mono text-xs font-medium tracking-wider text-emerald-700 dark:text-emerald-400">
              05 · Contact &amp; Academic Profiles
            </p>
            <h2
              id="contact-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F141A] sm:text-4xl dark:text-[#F4F5F7]"
            >
              Collaborate on Oncology &amp; Translational Biotechnology
            </h2>
            <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              Available for academic collaborations in tumor glycobiology, immunoinformatics, wet-lab assay exchange, peer review, and scientific conferences.
            </p>

            <div className="mt-6 space-y-1.5 font-mono text-xs text-[#6B7280] dark:text-[#8B93A1]">
              <p>
                <span className="text-[#0F141A] dark:text-[#D1D5DB]">Based in:</span>{' '}
                {PROFILE.location}
              </p>
              <p>
                <span className="text-[#0F141A] dark:text-[#D1D5DB]">Open to:</span>{' '}
                {PROFILE.availability}
              </p>
            </div>
          </div>

          {/* Right Direct Copy Actions & Scholar Links */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-6">
            <div className="divide-y divide-[#E2E6ED] border-y border-[#E2E6ED] dark:divide-[#1E222B] dark:border-[#1E222B]">
              {/* Email Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-mono text-[11px] text-[#6B7280] dark:text-[#8B93A1]">
                    Direct Email
                  </p>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    onClick={onActionTick}
                    className="mt-0.5 block font-display text-base font-semibold text-[#0F141A] transition-colors hover:text-emerald-700 sm:text-lg dark:text-[#F4F5F7] dark:hover:text-emerald-400"
                  >
                    {PROFILE.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('email', PROFILE.email)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D1D5DB] px-3 py-1.5 font-mono text-xs font-medium text-[#0F141A] whitespace-nowrap shrink-0 transition-colors hover:border-emerald-600 hover:text-emerald-700 dark:border-[#262B35] dark:text-[#E5E7EB] dark:hover:border-emerald-400 dark:hover:text-emerald-400"
                >
                  {copiedKey === 'email' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>

              {/* Phone Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-mono text-[11px] text-[#6B7280] dark:text-[#8B93A1]">
                    Telephone
                  </p>
                  <a
                    href={`tel:${PROFILE.phone}`}
                    onClick={onActionTick}
                    className="mt-0.5 block font-mono text-base font-medium tabular-nums text-[#0F141A] transition-colors hover:text-emerald-700 dark:text-[#F4F5F7] dark:hover:text-emerald-400"
                  >
                    {PROFILE.phone}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('phone', PROFILE.phone)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D1D5DB] px-3 py-1.5 font-mono text-xs font-medium text-[#0F141A] whitespace-nowrap shrink-0 transition-colors hover:border-emerald-600 hover:text-emerald-700 dark:border-[#262B35] dark:text-[#E5E7EB] dark:hover:border-emerald-400 dark:hover:text-emerald-400"
                >
                  {copiedKey === 'phone' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Phone</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* External Academic Profiles */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-xs">
              <a
                href={PROFILE.orcid}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onActionTick}
                className="inline-flex items-center gap-1 font-medium text-[#0F141A] transition-colors hover:text-emerald-700 dark:text-[#E5E7EB] dark:hover:text-emerald-400"
              >
                <span>ORCID ({PROFILE.orcidId})</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onActionTick}
                className="inline-flex items-center gap-1 font-medium text-[#0F141A] transition-colors hover:text-emerald-700 dark:text-[#E5E7EB] dark:hover:text-emerald-400"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onActionTick}
                className="inline-flex items-center gap-1 font-medium text-[#0F141A] transition-colors hover:text-emerald-700 dark:text-[#E5E7EB] dark:hover:text-emerald-400"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={PROFILE.cvPath}
                download="Harkirat_Singh_CV.pdf"
                onClick={onActionTick}
                className="inline-flex items-center gap-1 font-medium text-emerald-700 transition-colors hover:underline dark:text-emerald-400"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Curriculum Vitae (PDF)</span>
              </a>
            </div>
          </div>
        </div>

        {/* Quiet Copyright Bar */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E6ED] pt-6 font-mono text-xs text-[#6B7280] dark:border-[#1E222B] dark:text-[#6B7280]">
          <p>© {new Date().getFullYear()} {PROFILE.name}. Oncology &amp; Medical Biotechnology.</p>
          <a
            href="#top"
            onClick={onActionTick}
            className="transition-colors hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
