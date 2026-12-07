import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Compass,
  LayoutGrid,
  MoveHorizontal,
} from 'lucide-react';
import {
  ARCHIVE_ITEMS,
  type ArchiveCategory,
  type ArchiveItem,
} from '../data/portfolioData';
import { ScientificMedia } from './ScientificMedia';

interface ArchiveDialProps {
  motionEnabled: boolean;
  onSelectWork: (item: ArchiveItem) => void;
  onDialTick: () => void;
}

const CATEGORIES: ArchiveCategory[] = [
  'All',
  'Oncology',
  'Wet-Lab',
  'Bioinformatics',
  'Publications & Notes',
  'Certifications',
];

export function ArchiveDial({ motionEnabled, onSelectWork, onDialTick }: ArchiveDialProps) {
  const [category, setCategory] = useState<ArchiveCategory>('All');
  const [viewMode, setViewMode] = useState<'dial' | 'grid'>('dial');
  const [activeIndex, setActiveIndex] = useState(0);
  const dragStartX = useRef<number | null>(null);
  const dragDelta = useRef<number>(0);

  const filtered = useMemo(() => {
    if (category === 'All') return ARCHIVE_ITEMS;
    return ARCHIVE_ITEMS.filter(
      (item) => item.category === category || item.tags.includes(category),
    );
  }, [category]);

  useEffect(() => {
    setActiveIndex(0);
  }, [category]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));
  const activeItem = filtered[safeIndex];

  const stepDial = useCallback(
    (delta: number) => {
      if (filtered.length <= 1) return;
      setActiveIndex((prev) => {
        const next = (prev + delta + filtered.length) % filtered.length;
        return next;
      });
      onDialTick();
    },
    [filtered.length, onDialTick],
  );

  const jumpTo = useCallback(
    (idx: number) => {
      if (idx === safeIndex) return;
      setActiveIndex(idx);
      onDialTick();
    },
    [onDialTick, safeIndex],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
    dragDelta.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    dragDelta.current = e.clientX - dragStartX.current;
  };

  const handlePointerUp = () => {
    if (dragStartX.current === null) return;
    if (dragDelta.current < -42) {
      stepDial(1);
    } else if (dragDelta.current > 42) {
      stepDial(-1);
    }
    dragStartX.current = null;
    dragDelta.current = 0;
  };

  const dialAngle =
    filtered.length > 1 ? Math.round((safeIndex / filtered.length) * 360) : 0;

  // Build visible window around activeIndex (-2, -1, 0, +1, +2)
  const getRelativeOffset = (idx: number) => {
    const len = filtered.length;
    if (len <= 1) return 0;
    let diff = idx - safeIndex;
    if (diff > len / 2) diff -= len;
    if (diff < -len / 2) diff += len;
    return diff;
  };

  return (
    <section
      id="archive"
      aria-labelledby="archive-heading"
      className="relative z-10 border-b border-[#E2E6ED] bg-[#FFFFFF]/65 dark:border-[#1E222B] dark:bg-[#0C0E12]/80"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-28">
        {/* Section Header + View Mode Switcher */}
        <div className="flex flex-col justify-between gap-6 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-medium tracking-wider text-emerald-700 dark:text-emerald-400">
              02 · Publications, Projects &amp; Research Notes
            </p>
            <h2
              id="archive-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F141A] sm:text-4xl dark:text-[#F4F5F7]"
            >
              All Work — Interactive Archive
            </h2>
          </div>

          <div
            role="group"
            aria-label="Archive layout mode"
            className="inline-flex self-start rounded-md border border-[#E2E6ED] bg-[#EFF2F6] p-1 lg:self-auto dark:border-[#232730] dark:bg-[#111317]"
          >
            <button
              type="button"
              onClick={() => {
                setViewMode('dial');
                onDialTick();
              }}
              aria-pressed={viewMode === 'dial'}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'dial'
                  ? 'bg-[#FFFFFF] text-[#0F141A] shadow-xs dark:bg-[#1C2029] dark:text-[#F4F5F7]'
                  : 'text-[#4B5563] hover:text-[#0F141A] dark:text-[#9CA3AF] dark:hover:text-[#F4F5F7]'
              }`}
            >
              <Compass className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>Rotary Dial</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('grid');
                onDialTick();
              }}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#FFFFFF] text-[#0F141A] shadow-xs dark:bg-[#1C2029] dark:text-[#F4F5F7]'
                  : 'text-[#4B5563] hover:text-[#0F141A] dark:text-[#9CA3AF] dark:hover:text-[#F4F5F7]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Full Index</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter research archive"
          className="no-scrollbar mb-10 flex items-center gap-1.5 overflow-x-auto border-y border-[#E2E6ED] py-3 dark:border-[#1E222B]"
        >
          {CATEGORIES.map((cat) => {
            const count =
              cat === 'All'
                ? ARCHIVE_ITEMS.length
                : ARCHIVE_ITEMS.filter((i) => i.category === cat || i.tags.includes(cat)).length;
            const active = category === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setCategory(cat);
                  onDialTick();
                }}
                className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0F141A] text-[#F4F5F7] dark:bg-emerald-500 dark:text-[#04130D]'
                    : 'text-[#4B5563] hover:bg-[#EFF2F6] hover:text-[#0F141A] dark:text-[#9CA3AF] dark:hover:bg-[#16191F] dark:hover:text-[#F4F5F7]'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`tabular-nums text-[11px] ${
                    active ? 'opacity-80' : 'text-[#6B7280] dark:text-[#6B7280]'
                  }`}
                >
                  {String(count).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>

        {/* ROTARY DIAL MODE */}
        {viewMode === 'dial' && activeItem && (
          <div>
            {/* Subtle Swipe / Turn Guidance */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-[#6B7280] dark:text-[#8B93A1]">
              <span className="inline-flex items-center gap-2">
                <MoveHorizontal className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Swipe or drag cards to turn the dial</span>
              </span>
              <span className="tabular-nums">
                {String(safeIndex + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}{' '}
                <span aria-hidden="true">·</span> {String(dialAngle).padStart(3, '0')}°
              </span>
            </div>

            {/* Interactive Curved Stage */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') stepDial(1);
                if (e.key === 'ArrowLeft') stepDial(-1);
              }}
              tabIndex={0}
              aria-label="Interactive rotary dial work showcase. Use left and right arrow keys or drag horizontally to cycle items."
              className="relative h-[440px] w-full cursor-grab select-none overflow-hidden rounded-lg border border-[#E2E6ED] bg-[#F7F8FA] active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 sm:h-[490px] dark:border-[#1E222B] dark:bg-[#090A0D]"
            >
              {/* Subtle radial calibration arc backdrop */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-44 w-full opacity-40 dark:opacity-30"
                viewBox="0 0 1200 220"
                preserveAspectRatio="none"
              >
                <path
                  d="M 40 215 Q 600 10 1160 215"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                  className="text-[#9CA3AF] dark:text-[#2A303C]"
                />
              </svg>

              {/* Cards positioned on the curved rotary arc */}
              <div className="relative flex h-full w-full items-center justify-center">
                {filtered.map((item, idx) => {
                  const offset = getRelativeOffset(idx);
                  const isVisible = Math.abs(offset) <= 2;
                  if (!isVisible) return null;

                  const isCenter = offset === 0;
                  const translateX = offset * 340;
                  const translateY = Math.abs(offset) * 34;
                  const rotateDeg = offset * 7;
                  const scale = isCenter ? 1 : Math.abs(offset) === 1 ? 0.87 : 0.74;
                  const opacity = isCenter ? 1 : Math.abs(offset) === 1 ? 0.55 : 0.22;

                  return (
                    <motion.div
                      key={item.id}
                      animate={{
                        x: translateX,
                        y: translateY,
                        rotate: rotateDeg,
                        scale,
                        opacity,
                      }}
                      transition={
                        motionEnabled
                          ? { type: 'spring', stiffness: 260, damping: 28, mass: 0.9 }
                          : { duration: 0.01 }
                      }
                      style={{ zIndex: 20 - Math.abs(offset) * 5 }}
                      onClick={() => {
                        if (isCenter) {
                          onSelectWork(item);
                        } else {
                          jumpTo(idx);
                        }
                      }}
                      className={`absolute w-[84vw] max-w-[440px] cursor-pointer overflow-hidden rounded-lg border transition-colors ${
                        isCenter
                          ? 'border-emerald-600/50 bg-[#FFFFFF] dark:border-emerald-500/45 dark:bg-[#111317]'
                          : 'border-[#E2E6ED] bg-[#FFFFFF]/90 dark:border-[#1E222B] dark:bg-[#0E1014]'
                      }`}
                    >
                      <ScientificMedia
                        src={item.image}
                        alt={item.title}
                        label={item.shortTitle}
                        sublabel={item.venue}
                        aspectClass="aspect-[16/10]"
                        imgClassName="object-cover"
                      />
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                          <span
                            className={
                              item.statusTone === 'emerald'
                                ? 'font-medium text-emerald-700 dark:text-emerald-400'
                                : item.statusTone === 'cyan'
                                  ? 'font-medium text-cyan-700 dark:text-cyan-400'
                                  : 'text-[#6B7280] dark:text-[#9CA3AF]'
                            }
                          >
                            {item.statusLabel} · {item.year}
                          </span>
                          <span className="tabular-nums text-[#6B7280] dark:text-[#6B7280]">
                            #{item.index}
                          </span>
                        </div>

                        <h3 className="mt-2 line-clamp-2 font-display text-base font-bold leading-snug text-[#0F141A] sm:text-lg dark:text-[#F4F5F7]">
                          {item.shortTitle}
                        </h3>

                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4B5563] sm:text-[13px] dark:text-[#9CA3AF]">
                          {item.summary}
                        </p>

                        <div className="mt-4 flex items-center justify-between border-t border-[#E2E6ED] pt-3 dark:border-[#1E222B]">
                          <span className="truncate font-mono text-[11px] text-[#6B7280] dark:text-[#8B93A1]">
                            {item.venue}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0 dark:text-emerald-400">
                            <span>{isCenter ? 'Open Dossier' : 'Focus'}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Precision Calibrated Rotary Ruler & Controls */}
            <div className="mt-6 flex flex-col items-center justify-between gap-5 sm:flex-row">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepDial(-1)}
                  aria-label="Previous archive item"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D1D5DB] text-[#0F141A] transition-colors hover:border-emerald-600 hover:text-emerald-700 dark:border-[#262B35] dark:text-[#F4F5F7] dark:hover:border-emerald-400 dark:hover:text-emerald-400"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepDial(1)}
                  aria-label="Next archive item"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D1D5DB] text-[#0F141A] transition-colors hover:border-emerald-600 hover:text-emerald-700 dark:border-[#262B35] dark:text-[#F4F5F7] dark:hover:border-emerald-400 dark:hover:text-emerald-400"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Interactive Dial Ticks */}
              <div
                aria-label="Dial index selector"
                className="flex flex-1 items-center justify-center gap-2 overflow-x-auto py-1"
              >
                {filtered.map((item, idx) => {
                  const isCurrent = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => jumpTo(idx)}
                      aria-label={`Select ${item.shortTitle}`}
                      aria-current={isCurrent ? 'true' : undefined}
                      className="group flex h-9 flex-col items-center justify-center px-1.5 focus-visible:outline-2 focus-visible:outline-emerald-500"
                    >
                      <span
                        className={`block w-[2px] rounded-full transition-all duration-200 ${
                          isCurrent
                            ? 'h-6 bg-emerald-600 dark:bg-emerald-400'
                            : 'h-3 bg-[#CBD5E1] group-hover:h-4 group-hover:bg-[#64748B] dark:bg-[#2A303C] dark:group-hover:bg-[#6B7280]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onSelectWork(activeItem)}
                className="inline-flex items-center gap-2 rounded-md bg-[#0F141A] px-4 py-2.5 font-mono text-xs font-medium text-[#F4F5F7] whitespace-nowrap shrink-0 transition-colors hover:bg-emerald-600 dark:bg-[#F4F5F7] dark:text-[#0A0B0D] dark:hover:bg-emerald-400"
              >
                <span>Read Abstract / Details</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* FULL INDEX GRID MODE */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-[#E2E6ED] bg-[#FFFFFF] transition-colors hover:border-emerald-600/50 dark:border-[#1E222B] dark:bg-[#111317] dark:hover:border-emerald-500/45"
              >
                <button
                  type="button"
                  onClick={() => onSelectWork(item)}
                  className="flex h-full flex-col text-left focus-visible:outline-2 focus-visible:outline-emerald-500"
                >
                  <ScientificMedia
                    src={item.image}
                    alt={item.title}
                    label={item.shortTitle}
                    sublabel={item.venue}
                    aspectClass="aspect-[16/10]"
                    imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span
                          className={
                            item.statusTone === 'emerald'
                              ? 'font-medium text-emerald-700 dark:text-emerald-400'
                              : item.statusTone === 'cyan'
                                ? 'font-medium text-cyan-700 dark:text-cyan-400'
                                : 'text-[#6B7280] dark:text-[#9CA3AF]'
                          }
                        >
                          {item.statusLabel} · {item.year}
                        </span>
                        <span className="tabular-nums text-[#6B7280]">#{item.index}</span>
                      </div>

                      <h3 className="mt-2 font-display text-base font-bold leading-snug text-[#0F141A] transition-colors group-hover:text-emerald-700 dark:text-[#F4F5F7] dark:group-hover:text-emerald-400">
                        {item.title}
                      </h3>

                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                        {item.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E2E6ED] pt-3 font-mono text-[11px] dark:border-[#1E222B]">
                      <span className="truncate text-[#6B7280] dark:text-[#8B93A1]">
                        {item.venue}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700 whitespace-nowrap shrink-0 dark:text-emerald-400">
                        <span>Inspect</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
