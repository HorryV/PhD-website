import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Moon,
  Pause,
  Play,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HERO_METRICS, PROFILE } from '../data/portfolioData';
import type { ThemeMode } from '../hooks/usePortfolioPrefs';
import { HeroPortrait3D } from './HeroPortrait3D';

interface HeroSectionProps {
  theme: ThemeMode;
  motionEnabled: boolean;
  soundEnabled: boolean;
  onToggleTheme: () => void;
  onToggleMotion: () => void;
  onToggleSound: () => void;
  onActionTick: () => void;
}

function AnimatedStat({
  value,
  suffix,
  motionEnabled,
}: {
  value: number;
  suffix: string;
  motionEnabled: boolean;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(motionEnabled ? 0 : value);

  useEffect(() => {
    if (!motionEnabled) {
      setDisplay(value);
      return;
    }
    if (!inView) return;
    let frame = 0;
    const start = performance.now();
    const duration = 850;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * value));
      if (t < 1) {
        frame = requestAnimationFrame(step);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, motionEnabled, value]);

  return (
    <span ref={ref} className="font-mono tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export function HeroSection({
  theme,
  motionEnabled,
  soundEnabled,
  onToggleTheme,
  onToggleMotion,
  onToggleSound,
  onActionTick,
}: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative z-10 border-b border-[#E2E6ED] dark:border-[#1E222B]"
    >
      <div className="mx-auto max-w-[1280px] px-5 pb-16 pt-6 sm:px-8 sm:pb-24 sm:pt-8">
        {/* Editorial Utility Strip: Affiliation + Interactive Accessibility & Theme Controls */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E6ED] pb-4 dark:border-[#1E222B]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[12px] text-[#4B5563] dark:text-[#9CA3AF]">
            <span>{PROFILE.location}</span>
            <span aria-hidden="true" className="text-[#9CA3AF] dark:text-[#4B5563]">
              /
            </span>
            <span>Amity University, Noida</span>
            <span aria-hidden="true" className="text-[#9CA3AF] dark:text-[#4B5563]">
              ·
            </span>
            <span>Alumnus, Bennett University</span>
          </div>

          <div
            role="group"
            aria-label="Interface preferences"
            className="flex flex-wrap items-center gap-1 rounded-md border border-[#E2E6ED] bg-[#EFF2F6] p-1 dark:border-[#232730] dark:bg-[#111317]"
          >
            <button
              type="button"
              onClick={onToggleMotion}
              aria-pressed={motionEnabled}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 font-mono text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                motionEnabled
                  ? 'bg-[#FFFFFF] text-[#0F141A] shadow-xs dark:bg-[#1C2029] dark:text-[#F4F5F7]'
                  : 'text-[#4B5563] hover:text-[#0F141A] dark:text-[#9CA3AF] dark:hover:text-[#F4F5F7]'
              }`}
            >
              {motionEnabled ? (
                <Play className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <Pause className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{motionEnabled ? 'Motion On' : 'Motion Off'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 font-mono text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                soundEnabled
                  ? 'bg-[#FFFFFF] text-[#0F141A] shadow-xs dark:bg-[#1C2029] dark:text-[#F4F5F7]'
                  : 'text-[#4B5563] hover:text-[#0F141A] dark:text-[#9CA3AF] dark:hover:text-[#F4F5F7]'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3 w-3 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#4B5563] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FFFFFF] hover:text-[#0F141A] dark:text-[#9CA3AF] dark:hover:bg-[#1C2029] dark:hover:text-[#F4F5F7]"
            >
              {theme === 'dark' ? (
                <Sun className="h-3 w-3 text-emerald-400" aria-hidden="true" />
              ) : (
                <Moon className="h-3 w-3 text-emerald-600" aria-hidden="true" />
              )}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Split-Screen Editorial Hero */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Typographic Column */}
          <motion.div
            initial={motionEnabled ? { opacity: 0, y: 18 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7"
          >
            <div>
              <p className="font-mono text-xs font-medium tracking-wide text-emerald-700 dark:text-emerald-400">
                Ph.D. Research Scholar · Oncology &amp; Medical Biotechnology
              </p>

              <h1 className="mt-4 font-display text-[clamp(2.5rem,5.2vw,4.35rem)] font-extrabold leading-[1.03] tracking-[-0.03em] text-[#0F141A] dark:text-[#F4F5F7]">
                {PROFILE.name}
              </h1>

              <p className="mt-5 max-w-[34ch] font-display text-xl font-medium leading-[1.35] tracking-[-0.015em] text-[#1F2937] sm:text-2xl dark:text-[#D1D5DB]">
                Decoding aberrant tumor glycobiology, cancer immunology, and translational wet-lab to in silico pipelines.
              </p>

              <p className="mt-5 max-w-[62ch] text-[15px] leading-relaxed text-[#4B5563] sm:text-base dark:text-[#9CA3AF]">
                Doctoral researcher at the <span className="font-medium text-[#0F141A] dark:text-[#E5E7EB]">Center of Medical Biotechnology, Amity University, Noida</span>, specializing in Triple-Negative Breast Cancer (TNBC) glycosylation, multi-epitope immunoinformatics vaccine design, animal cell culture, and molecular oncology.
              </p>
            </div>

            {/* Primary CTAs & Scholar Profiles */}
            <div className="mt-9 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#archive"
                  onClick={onActionTick}
                  className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:bg-emerald-500 dark:text-[#04130D] dark:hover:bg-emerald-400"
                >
                  <span>View Publications &amp; Work</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href={PROFILE.cvPath}
                  download="Harkirat_Singh_CV.pdf"
                  onClick={onActionTick}
                  className="inline-flex items-center gap-2 rounded-md border border-[#D1D5DB] bg-transparent px-5 py-2.5 text-sm font-medium text-[#0F141A] whitespace-nowrap shrink-0 transition-colors hover:border-emerald-600 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:border-[#2A303C] dark:text-[#F4F5F7] dark:hover:border-emerald-400 dark:hover:text-emerald-300"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download CV</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E2E6ED] pt-5 font-mono text-xs text-[#4B5563] dark:border-[#1E222B] dark:text-[#9CA3AF]">
                <a
                  href={PROFILE.orcid}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onActionTick}
                  className="inline-flex items-center gap-1 transition-colors hover:text-emerald-700 dark:hover:text-emerald-400"
                >
                  <span>ORCID {PROFILE.orcidId}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onActionTick}
                  className="inline-flex items-center gap-1 transition-colors hover:text-emerald-700 dark:hover:text-emerald-400"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onActionTick}
                  className="inline-flex items-center gap-1 transition-colors hover:text-emerald-700 dark:hover:text-emerald-400"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Interactive 3D Sculpted Portrait Viewport */}
          <motion.div
            initial={motionEnabled ? { opacity: 0, scale: 0.985 } : false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-5"
          >
            <HeroPortrait3D
              theme={theme}
              motionEnabled={motionEnabled}
              onActionTick={onActionTick}
            />
          </motion.div>
        </div>

        {/* Full-Width Quantitative Metrics Strip Below Hero Split */}
        <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#E2E6ED] bg-[#E2E6ED] lg:grid-cols-4 dark:border-[#1E222B] dark:bg-[#1E222B]">
          {HERO_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="flex flex-col justify-between bg-[#FFFFFF] p-5 sm:p-6 dark:bg-[#0E1014]"
            >
              <div className="text-3xl font-bold tracking-tight text-[#0F141A] sm:text-4xl dark:text-[#F4F5F7]">
                <AnimatedStat
                  value={metric.value}
                  suffix={metric.suffix}
                  motionEnabled={motionEnabled}
                />
              </div>
              <div className="mt-3">
                <p className="text-sm font-medium text-[#0F141A] dark:text-[#E5E7EB]">
                  {metric.label}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[#6B7280] dark:text-[#8B93A1]">
                  {metric.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
