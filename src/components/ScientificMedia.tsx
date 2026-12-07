import { useEffect, useId, useState } from 'react';
import { FileText } from 'lucide-react';

interface ScientificMediaProps {
  src?: string;
  alt: string;
  label?: string;
  sublabel?: string;
  badgeCode?: string;
  pdfUrl?: string;
  holderName?: string;
  className?: string;
  imgClassName?: string;
  aspectClass?: string;
}

export function ScientificMedia({
  src,
  alt,
  label,
  sublabel,
  badgeCode,
  pdfUrl,
  holderName,
  className = '',
  imgClassName = 'object-cover',
  aspectClass = 'aspect-[4/3]',
}: ScientificMediaProps) {
  const [errored, setErrored] = useState(false);
  const patternId = useId();

  useEffect(() => {
    setErrored(false);
  }, [src]);

  const showFallback = !src || errored;

  return (
    <div
      className={`relative overflow-hidden bg-[#EFF2F6] dark:bg-[#111317] ${aspectClass} ${className}`}
    >
      {!showFallback ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setErrored(true)}
          className={`h-full w-full transition-transform duration-500 ease-out ${imgClassName}`}
        />
      ) : (
        <div className="relative flex h-full w-full flex-col justify-between border-b border-[#E2E6ED]/60 bg-gradient-to-br from-[#F8FAFC] via-[#EEF2F7] to-[#E6ECF3] p-5 text-left dark:border-[#1E222B] dark:from-[#12161E] dark:via-[#0E1117] dark:to-[#0A0D12]">
          {/* Precision scientific drafting grid */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14] dark:opacity-[0.18]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.6"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
            <circle
              cx="80%"
              cy="30%"
              r="58"
              fill="none"
              stroke="#10B981"
              strokeWidth="0.9"
              strokeDasharray="3 5"
            />
            <circle cx="80%" cy="30%" r="26" fill="none" stroke="#06B6D4" strokeWidth="0.8" />
          </svg>

          {/* Editorial inner frame accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded border border-[#0F141A]/10 dark:border-emerald-400/15"
          />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-emerald-700 dark:text-emerald-400">
              {badgeCode || sublabel || 'Scientific Dossier'}
            </span>
            {pdfUrl && (
              <span className="inline-flex items-center gap-1 rounded border border-emerald-600/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300">
                <FileText className="h-2.5 w-2.5" aria-hidden="true" />
                PDF
              </span>
            )}
          </div>

          <div className="relative z-10 my-auto py-2">
            <div className="max-w-[26ch] font-display text-[15px] font-semibold leading-snug text-[#0F141A] dark:text-[#F4F5F7]">
              {label || alt}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-[#0F141A]/10 pt-2 font-mono text-[10px] text-[#4B5563] dark:border-[#F4F5F7]/10 dark:text-[#9CA3AF]">
            <span className="truncate">{holderName || sublabel || 'Verified Record'}</span>
            <span className="shrink-0 text-emerald-700 dark:text-emerald-400">
              {pdfUrl ? 'PDF Ready' : 'Affiliation'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
