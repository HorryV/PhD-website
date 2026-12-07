import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import {
  ARCHIVE_ITEMS,
  CORE_METHODS,
  RESEARCH_PILLARS,
  type ArchiveItem,
} from '../data/portfolioData';

interface ResearchPillarsProps {
  motionEnabled: boolean;
  onSelectWork: (item: ArchiveItem) => void;
}

export function ResearchPillars({ motionEnabled, onSelectWork }: ResearchPillarsProps) {
  const workMap = new Map(ARCHIVE_ITEMS.map((item) => [item.id, item]));

  return (
    <section
      id="research"
      aria-labelledby="research-heading"
      className="relative z-10 border-b border-[#E2E6ED] dark:border-[#1E222B]"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-28">
        {/* Section Header */}
        <div className="grid grid-cols-1 gap-6 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs font-medium tracking-wider text-emerald-700 dark:text-emerald-400">
              01 · What I Investigate
            </p>
            <h2
              id="research-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F141A] sm:text-4xl dark:text-[#F4F5F7]"
            >
              Research Pillars
            </h2>
          </div>
          <div className="lg:col-span-8">
            <p className="max-w-[62ch] text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              Six interconnected wet-lab and computational domains spanning molecular oncology, glycobiology, reverse vaccinology, antimicrobial resistance, and structural proteomics—each anchored to active experimental or published work.
            </p>
          </div>
        </div>

        {/* Numbered 01–06 Capability Showcase */}
        <div className="divide-y divide-[#E2E6ED] border-y border-[#E2E6ED] dark:divide-[#1E222B] dark:border-[#1E222B]">
          {RESEARCH_PILLARS.map((pillar, idx) => {
            const linkedWorks = pillar.linkedWorkIds
              .map((id) => workMap.get(id))
              .filter((item): item is ArchiveItem => Boolean(item));

            return (
              <motion.div
                key={pillar.number}
                initial={motionEnabled ? { opacity: 0, y: 14 } : false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:gap-8"
              >
                {/* Column 1: Number & Title */}
                <div className="flex items-start gap-4 lg:col-span-4">
                  <span className="mt-1 font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {pillar.number}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold leading-snug text-[#0F141A] sm:text-xl dark:text-[#F4F5F7]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 font-mono text-xs tabular-nums text-[#6B7280] dark:text-[#8B93A1]">
                      {pillar.proficiencyLabel}
                    </p>
                    {/* Hairline proficiency indicator */}
                    <div
                      aria-hidden="true"
                      className="mt-2.5 h-[2px] w-40 overflow-hidden bg-[#E2E6ED] dark:bg-[#1E222B]"
                    >
                      <motion.div
                        initial={motionEnabled ? { scaleX: 0 } : { scaleX: pillar.proficiency / 100 }}
                        whileInView={{ scaleX: pillar.proficiency / 100 }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full origin-left bg-gradient-to-r from-emerald-500 to-cyan-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Column 2: Description & Linked Work Actions */}
                <div className="lg:col-span-8">
                  <p className="max-w-[64ch] text-[15px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                    {pillar.description}
                  </p>

                  {linkedWorks.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#6B7280]">
                        Linked work:
                      </span>
                      {linkedWorks.map((work) => (
                        <button
                          key={work.id}
                          type="button"
                          onClick={() => onSelectWork(work)}
                          className="group inline-flex items-center gap-1 font-mono text-xs font-medium text-[#0F141A] underline decoration-[#D1D5DB] underline-offset-4 transition-colors hover:text-emerald-700 hover:decoration-emerald-500 dark:text-[#E5E7EB] dark:decoration-[#303642] dark:hover:text-emerald-400"
                        >
                          <span>{work.shortTitle}</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Methods & Toolkit Monospace Strip */}
        <div className="mt-12 grid grid-cols-1 items-baseline gap-4 border-b border-[#E2E6ED] pb-8 lg:grid-cols-12 dark:border-[#1E222B]">
          <div className="font-mono text-xs font-medium text-cyan-700 lg:col-span-4 dark:text-cyan-400">
            Methods &amp; Laboratory Toolkit
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs text-[#1F2937] lg:col-span-8 dark:text-[#D1D5DB]">
            {CORE_METHODS.map((method, index) => (
              <span key={method} className="inline-flex items-center gap-3">
                <span>{method}</span>
                {index < CORE_METHODS.length - 1 && (
                  <span aria-hidden="true" className="text-[#9CA3AF] dark:text-[#3A414F]">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
