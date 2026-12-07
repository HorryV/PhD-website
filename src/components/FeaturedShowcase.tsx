import { motion } from 'motion/react';
import { ArrowUpRight, Eye } from 'lucide-react';
import { ARCHIVE_ITEMS, type ArchiveItem } from '../data/portfolioData';

interface FeaturedShowcaseProps {
  motionEnabled: boolean;
  onSelectWork: (item: ArchiveItem) => void;
}

export function FeaturedShowcase({ motionEnabled, onSelectWork }: FeaturedShowcaseProps) {
  const featured = ARCHIVE_ITEMS.filter((item) => item.featured);

  return (
    <section
      aria-labelledby="featured-heading"
      className="relative z-10 border-b border-[#E2E6ED] bg-[#FFFFFF]/70 dark:border-[#1E222B] dark:bg-[#0D0F13]/80"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 sm:py-18">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
              Selected Spotlight
            </p>
            <h2
              id="featured-heading"
              className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0F141A] sm:text-3xl dark:text-[#F4F5F7]"
            >
              Flagship Oncology &amp; Biotechnology Work
            </h2>
          </div>
          <a
            href="#archive"
            className="font-mono text-xs text-[#4B5563] underline-offset-4 transition-colors hover:text-emerald-600 hover:underline dark:text-[#9CA3AF] dark:hover:text-emerald-400"
          >
            Inspect full archive ({ARCHIVE_ITEMS.length} entries) →
          </a>
        </div>

        <div className="divide-y divide-[#E2E6ED] border-y border-[#E2E6ED] dark:divide-[#1E222B] dark:border-[#1E222B]">
          {featured.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={motionEnabled ? { opacity: 0, y: 12 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="group grid grid-cols-1 items-center gap-4 py-5 transition-colors hover:bg-[#F7F8FA] sm:px-3 md:grid-cols-12 dark:hover:bg-[#12151B]"
            >
              {/* Index & Status metadata (unboxed zero-pill discipline) */}
              <div className="flex items-center gap-3 md:col-span-3">
                <span className="font-mono text-xs tabular-nums text-[#6B7280] dark:text-[#6B7280]">
                  {item.index}
                </span>
                <span aria-hidden="true" className="text-[#D1D5DB] dark:text-[#2A303C]">
                  /
                </span>
                <span
                  className={`font-mono text-xs font-medium ${
                    item.statusTone === 'emerald'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : item.statusTone === 'cyan'
                        ? 'text-cyan-700 dark:text-cyan-400'
                        : 'text-[#4B5563] dark:text-[#9CA3AF]'
                  }`}
                >
                  {item.statusLabel}
                </span>
              </div>

              {/* Title & Venue */}
              <div className="md:col-span-6">
                <button
                  type="button"
                  onClick={() => onSelectWork(item)}
                  className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500"
                >
                  <h3 className="font-display text-base font-semibold leading-snug text-[#0F141A] transition-colors group-hover:text-emerald-700 sm:text-lg dark:text-[#F4F5F7] dark:group-hover:text-emerald-400">
                    {item.title}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#6B7280] dark:text-[#8B93A1]">
                    {item.venue} <span aria-hidden="true">·</span> {item.year}
                  </p>
                </button>
              </div>

              {/* Action triggers */}
              <div className="flex items-center justify-start gap-4 md:col-span-3 md:justify-end">
                {item.doi && (
                  <a
                    href={item.doi}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0 transition-colors hover:underline dark:text-emerald-400"
                  >
                    <span>DOI</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onSelectWork(item)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D1D5DB] px-3 py-1.5 font-mono text-xs font-medium text-[#0F141A] whitespace-nowrap shrink-0 transition-colors hover:border-emerald-600 hover:text-emerald-700 dark:border-[#262B35] dark:text-[#E5E7EB] dark:hover:border-emerald-400 dark:hover:text-emerald-300"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inspect</span>
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
