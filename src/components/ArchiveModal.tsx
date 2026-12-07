import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { PROFILE, type ArchiveItem, type CredentialItem } from '../data/portfolioData';
import { ScientificMedia } from './ScientificMedia';

export type ModalPayload =
  | { type: 'work'; item: ArchiveItem }
  | { type: 'credential'; item: CredentialItem }
  | null;

interface ArchiveModalProps {
  payload: ModalPayload;
  motionEnabled: boolean;
  onClose: () => void;
  onStepWork?: (direction: -1 | 1) => void;
}

export function ArchiveModal({
  payload,
  motionEnabled,
  onClose,
  onStepWork,
}: ArchiveModalProps) {
  const [copiedId, setCopiedId] = useState(false);
  const [credentialView, setCredentialView] = useState<'image' | 'pdf'>('image');

  useEffect(() => {
    setCopiedId(false);
    if (payload?.type === 'credential') {
      setCredentialView(payload.item.pdfUrl && !payload.item.image ? 'pdf' : 'image');
    }
  }, [payload]);

  useEffect(() => {
    if (!payload) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (payload.type === 'work' && onStepWork) {
        if (e.key === 'ArrowRight') onStepWork(1);
        if (e.key === 'ArrowLeft') onStepWork(-1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [payload, onClose, onStepWork]);

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  };

  return (
    <AnimatePresence>
      {payload && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={payload.item.title}
          className="fixed inset-0 z-50 flex justify-end"
        >
          {/* Scrim */}
          <motion.div
            initial={motionEnabled ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            exit={motionEnabled ? { opacity: 0 } : undefined}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#050608]/75 backdrop-blur-xs"
          />

          {/* Full-Height Slide-Over Dossier Drawer */}
          <motion.div
            initial={motionEnabled ? { x: '100%' } : false}
            animate={{ x: 0 }}
            exit={motionEnabled ? { x: '100%' } : undefined}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-[740px] flex-col border-l border-[#E2E6ED] bg-[#FFFFFF] text-[#0F141A] shadow-2xl dark:border-[#1E222B] dark:bg-[#0D0F13] dark:text-[#F4F5F7]"
          >
            {/* Sticky Drawer Top Bar */}
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E6ED] px-5 py-4 sm:px-8 dark:border-[#1E222B]">
              <div className="font-mono text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                {payload.type === 'work' ? (
                  <span>
                    Dossier #{payload.item.index} <span aria-hidden="true">·</span>{' '}
                    <span className="text-emerald-700 dark:text-emerald-400">
                      {payload.item.statusLabel}
                    </span>{' '}
                    <span aria-hidden="true">·</span> {payload.item.year}
                  </span>
                ) : (
                  <span>
                    Credential <span aria-hidden="true">·</span>{' '}
                    <span className="text-emerald-700 dark:text-emerald-400">
                      {payload.item.group}
                    </span>{' '}
                    <span aria-hidden="true">·</span> {payload.item.year}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {payload.type === 'work' && onStepWork && (
                  <>
                    <button
                      type="button"
                      onClick={() => onStepWork(-1)}
                      aria-label="Previous dossier"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E6ED] text-[#4B5563] transition-colors hover:border-emerald-600 hover:text-[#0F141A] dark:border-[#232730] dark:text-[#9CA3AF] dark:hover:border-emerald-400 dark:hover:text-[#F4F5F7]"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onStepWork(1)}
                      aria-label="Next dossier"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E6ED] text-[#4B5563] transition-colors hover:border-emerald-600 hover:text-[#0F141A] dark:border-[#232730] dark:text-[#9CA3AF] dark:hover:border-emerald-400 dark:hover:text-[#F4F5F7]"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close viewer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E6ED] text-[#0F141A] transition-colors hover:border-emerald-600 hover:text-emerald-700 dark:border-[#232730] dark:text-[#F4F5F7] dark:hover:border-emerald-400 dark:hover:text-emerald-400"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
              {payload.type === 'work' ? (
                <div className="space-y-8">
                  <div>
                    <p className="font-mono text-xs text-[#6B7280] dark:text-[#8B93A1]">
                      {payload.item.venue}
                    </p>
                    <h2 className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight text-[#0F141A] sm:text-3xl dark:text-[#F4F5F7]">
                      {payload.item.title}
                    </h2>

                    {payload.item.doi && (
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <a
                          href={payload.item.doi}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 font-mono text-xs font-medium text-white transition-colors hover:bg-emerald-500 dark:bg-emerald-500 dark:text-[#04130D] dark:hover:bg-emerald-400"
                        >
                          <span>{payload.item.externalLabel || 'Open DOI'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => copyText(payload.item.doi!)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#D1D5DB] px-3 py-2 font-mono text-xs text-[#0F141A] transition-colors hover:border-emerald-600 dark:border-[#262B35] dark:text-[#D1D5DB] dark:hover:border-emerald-400"
                        >
                          {copiedId ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                              <span>DOI Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copy DOI</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {!payload.item.doi && payload.item.externalUrl && (
                      <div className="mt-4">
                        <a
                          href={payload.item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#0F141A] px-4 py-2 font-mono text-xs font-medium text-[#F4F5F7] transition-colors hover:bg-emerald-600 dark:bg-[#F4F5F7] dark:text-[#0A0B0D] dark:hover:bg-emerald-400"
                        >
                          <span>{payload.item.externalLabel || 'Open External Source'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Visual Plate */}
                  <div className="overflow-hidden rounded-lg border border-[#E2E6ED] dark:border-[#1E222B]">
                    <ScientificMedia
                      src={payload.item.image}
                      alt={payload.item.title}
                      label={payload.item.shortTitle}
                      sublabel={payload.item.venue}
                      aspectClass="aspect-[16/10]"
                      imgClassName="object-cover"
                    />
                  </div>

                  {/* Abstract / Editorial Reader */}
                  <div className="space-y-4">
                    <h3 className="font-mono text-xs font-semibold tracking-wider text-emerald-700 dark:text-emerald-400">
                      Abstract &amp; Scientific Overview
                    </h3>
                    {payload.item.abstract.map((para, i) => (
                      <p
                        key={i}
                        className="text-[15px] leading-[1.75] text-[#374151] dark:text-[#C5CBD6]"
                      >
                        {para}
                      </p>
                    ))}
                  </div>

                  {/* Methods & Key Outcomes */}
                  <div className="grid grid-cols-1 gap-6 border-t border-[#E2E6ED] pt-6 sm:grid-cols-2 dark:border-[#1E222B]">
                    <div>
                      <h4 className="font-mono text-xs font-semibold text-[#0F141A] dark:text-[#F4F5F7]">
                        Methodology &amp; Assays
                      </h4>
                      <ul className="mt-3 space-y-2 text-sm text-[#4B5563] dark:text-[#9CA3AF]">
                        {payload.item.methods.map((m) => (
                          <li key={m} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-500"
                            />
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-mono text-xs font-semibold text-[#0F141A] dark:text-[#F4F5F7]">
                        Key Outcomes
                      </h4>
                      <ul className="mt-3 space-y-2 text-sm text-[#4B5563] dark:text-[#9CA3AF]">
                        {payload.item.outcomes.map((o) => (
                          <li key={o} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan-500"
                            />
                            <span>{o}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                /* CREDENTIAL LIGHTBOX CONTENT */
                <div className="space-y-6">
                  <div>
                    <p className="font-mono text-xs text-[#6B7280] dark:text-[#8B93A1]">
                      {payload.item.issuer}
                    </p>
                    <h2 className="mt-2 font-display text-2xl font-bold leading-snug text-[#0F141A] dark:text-[#F4F5F7]">
                      {payload.item.title}
                    </h2>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {payload.item.pdfUrl && (
                        <>
                          <a
                            href={payload.item.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 font-mono text-xs font-medium text-white transition-colors hover:bg-emerald-500 dark:bg-emerald-500 dark:text-[#04130D] dark:hover:bg-emerald-400"
                          >
                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Open PDF</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                          <a
                            href={payload.item.pdfUrl}
                            download
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#D1D5DB] px-3 py-2 font-mono text-xs text-[#0F141A] transition-colors hover:border-emerald-600 dark:border-[#262B35] dark:text-[#D1D5DB] dark:hover:border-emerald-400"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Download PDF</span>
                          </a>
                        </>
                      )}
                      {payload.item.verifyUrl && (
                        <a
                          href={payload.item.verifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 font-mono text-xs font-medium transition-colors ${
                            payload.item.pdfUrl
                              ? 'border border-[#D1D5DB] text-[#0F141A] hover:border-emerald-600 dark:border-[#262B35] dark:text-[#D1D5DB] dark:hover:border-emerald-400'
                              : 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-[#04130D] dark:hover:bg-emerald-400'
                          }`}
                        >
                          <span>Verify Credential Online</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                      {payload.item.credentialId && (
                        <button
                          type="button"
                          onClick={() => copyText(payload.item.credentialId!)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#D1D5DB] px-3 py-2 font-mono text-xs text-[#0F141A] transition-colors hover:border-emerald-600 dark:border-[#262B35] dark:text-[#D1D5DB] dark:hover:border-emerald-400"
                        >
                          {copiedId ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                              <span>ID Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>ID: {payload.item.credentialId}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* View Mode Switcher when both image preview and PDF exist */}
                  {payload.item.image && payload.item.pdfUrl && (
                    <div className="inline-flex items-center gap-1 rounded-md border border-[#E2E6ED] bg-[#F7F8FA] p-1 dark:border-[#1E222B] dark:bg-[#111317]">
                      <button
                        type="button"
                        onClick={() => setCredentialView('image')}
                        className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                          credentialView === 'image'
                            ? 'bg-[#0F141A] text-[#F4F5F7] dark:bg-emerald-500 dark:text-[#04130D]'
                            : 'text-[#4B5563] hover:text-[#0F141A] dark:text-[#9CA3AF] dark:hover:text-[#F4F5F7]'
                        }`}
                      >
                        <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Certificate Image</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCredentialView('pdf')}
                        className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                          credentialView === 'pdf'
                            ? 'bg-[#0F141A] text-[#F4F5F7] dark:bg-emerald-500 dark:text-[#04130D]'
                            : 'text-[#4B5563] hover:text-[#0F141A] dark:text-[#9CA3AF] dark:hover:text-[#F4F5F7]'
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>PDF Document</span>
                      </button>
                    </div>
                  )}

                  {/* Certificate Image or Embedded PDF Inspection Frame */}
                  <div className="overflow-hidden rounded-lg border border-[#E2E6ED] bg-[#F7F8FA] dark:border-[#1E222B] dark:bg-[#090A0D]">
                    {credentialView === 'pdf' && payload.item.pdfUrl ? (
                      <div className="flex flex-col">
                        <iframe
                          src={`${payload.item.pdfUrl}#toolbar=1&navpanes=0&view=FitH`}
                          title={`${payload.item.title} PDF Certificate`}
                          className="h-[520px] w-full border-0 bg-white dark:bg-[#0B0D11]"
                        />
                        <div className="flex items-center justify-between border-t border-[#E2E6ED] px-4 py-2.5 font-mono text-[11px] text-[#4B5563] dark:border-[#1E222B] dark:text-[#9CA3AF]">
                          <span>Embedded PDF preview</span>
                          <a
                            href={payload.item.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-700 hover:underline dark:text-emerald-400"
                          >
                            <span>Open full PDF</span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    ) : (
                      <ScientificMedia
                        src={payload.item.image}
                        alt={payload.item.title}
                        label={payload.item.title}
                        sublabel={`${payload.item.issuer} · ${payload.item.year}`}
                        badgeCode={payload.item.badgeCode}
                        pdfUrl={payload.item.pdfUrl}
                        holderName={PROFILE.name}
                        aspectClass="aspect-[4/3]"
                        imgClassName="object-contain p-2"
                      />
                    )}
                  </div>

                  <p className="text-[15px] leading-relaxed text-[#374151] dark:text-[#C5CBD6]">
                    {payload.item.summary}
                  </p>

                  <div className="border-t border-[#E2E6ED] pt-5 dark:border-[#1E222B]">
                    <h3 className="font-mono text-xs font-semibold text-[#0F141A] dark:text-[#F4F5F7]">
                      Verification &amp; Scope
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm text-[#4B5563] dark:text-[#9CA3AF]">
                      {payload.item.details.map((line) => (
                        <li key={line} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-500"
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
