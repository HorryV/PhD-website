import { motion } from 'motion/react';
import { LEADERSHIP_ROLES, TIMELINE_ENTRIES } from '../data/portfolioData';

interface TimelineSectionProps {
  motionEnabled: boolean;
}

export function TimelineSection({ motionEnabled }: TimelineSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative z-10 border-b border-[#E2E6ED] dark:border-[#1E222B]"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-28">
        {/* Section Header */}
        <div className="grid grid-cols-1 gap-6 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs font-medium tracking-wider text-emerald-700 dark:text-emerald-400">
              03 · About &amp; Trajectory
            </p>
            <h2
              id="about-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F141A] sm:text-4xl dark:text-[#F4F5F7]"
            >
              Academic &amp; Research Timeline
            </h2>
          </div>
          <div className="lg:col-span-8">
            <p className="max-w-[62ch] text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              A continuous progression across national research laboratories, university oncology benches, and industrial R&amp;D—moving from recombinant microbiology and animal genetics to doctoral investigation in Triple-Negative Breast Cancer glycobiology.
            </p>
          </div>
        </div>

        {/* Minimalist Swiss Chronological Ledger */}
        <div className="divide-y divide-[#E2E6ED] border-y border-[#E2E6ED] dark:divide-[#1E222B] dark:border-[#1E222B]">
          {TIMELINE_ENTRIES.map((entry, idx) => (
            <motion.article
              key={`${entry.period}-${entry.role}`}
              initial={motionEnabled ? { opacity: 0, y: 12 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 gap-4 py-7 lg:grid-cols-12 lg:gap-8"
            >
              {/* Period & Current Text Marker */}
              <div className="lg:col-span-4">
                <p className="font-mono text-sm font-medium tabular-nums text-[#0F141A] dark:text-[#F4F5F7]">
                  {entry.period}
                </p>
                <p className="mt-1 font-mono text-xs text-[#6B7280] dark:text-[#8B93A1]">
                  {entry.location}
                  {entry.current && (
                    <>
                      {' '}
                      <span aria-hidden="true">·</span>{' '}
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">
                        Active Doctoral Track
                      </span>
                    </>
                  )}
                </p>
              </div>

              {/* Role, Institution & Highlights */}
              <div className="lg:col-span-8">
                <h3 className="font-display text-lg font-semibold leading-snug text-[#0F141A] sm:text-xl dark:text-[#F4F5F7]">
                  {entry.role}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#374151] dark:text-[#D1D5DB]">
                  {entry.institution}
                </p>
                <p className="mt-1.5 font-mono text-xs text-cyan-700 dark:text-cyan-400">
                  {entry.focus}
                </p>
                <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                  {entry.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[#9CA3AF] dark:bg-[#4B5563]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Leadership & Campus Governance */}
        <div className="mt-14">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h3 className="font-mono text-xs font-semibold tracking-wider text-emerald-700 dark:text-emerald-400">
              Leadership &amp; Campus Roles
            </h3>
            <span className="font-mono text-xs text-[#6B7280] dark:text-[#6B7280]">
              Governance &amp; Operations
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {LEADERSHIP_ROLES.map((item) => (
              <div
                key={item.role}
                className="rounded-lg border border-[#E2E6ED] bg-[#FFFFFF] p-6 dark:border-[#1E222B] dark:bg-[#111317]"
              >
                <p className="font-mono text-xs tabular-nums text-[#6B7280] dark:text-[#8B93A1]">
                  {item.period} <span aria-hidden="true">·</span> {item.organization}
                </p>
                <h4 className="mt-2 font-display text-lg font-semibold text-[#0F141A] dark:text-[#F4F5F7]">
                  {item.role}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
