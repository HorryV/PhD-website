import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Eye, FileText } from 'lucide-react';
import {
  CREDENTIALS,
  PROFILE,
  type CredentialGroup,
  type CredentialItem,
} from '../data/portfolioData';
import { ScientificMedia } from './ScientificMedia';

interface CredentialsSectionProps {
  motionEnabled: boolean;
  onSelectCredential: (cred: CredentialItem) => void;
  onFilterTick: () => void;
}

const GROUPS: CredentialGroup[] = [
  'All',
  'Societies & Peer Review',
  'Coursera',
  'NPTEL',
  'Workshops',
];

export function CredentialsSection({
  motionEnabled,
  onSelectCredential,
  onFilterTick,
}: CredentialsSectionProps) {
  const [group, setGroup] = useState<CredentialGroup>('All');

  const filtered = useMemo(() => {
    if (group === 'All') return CREDENTIALS;
    return CREDENTIALS.filter((c) => c.group === group);
  }, [group]);

  return (
    <section
      id="credentials"
      aria-labelledby="credentials-heading"
      className="relative z-10 border-b border-[#E2E6ED] bg-[#FFFFFF]/65 dark:border-[#1E222B] dark:bg-[#0C0E12]/80"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-28">
        {/* Section Header */}
        <div className="grid grid-cols-1 gap-6 pb-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-medium tracking-wider text-emerald-700 dark:text-emerald-400">
              04 · Affiliations &amp; Training
            </p>
            <h2
              id="credentials-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F141A] sm:text-4xl dark:text-[#F4F5F7]"
            >
              Certifications, Technical Training &amp; Scientific Societies
            </h2>
          </div>
          <div className="lg:col-span-7 lg:self-end">
            <p className="max-w-[60ch] text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              International scientific society memberships (AACR, ASM, Royal Microscopical Society), peer-review service, BSL-III high-containment biosafety training, and verified genomics &amp; oncology specializations. Select any record to inspect certificate credentials.
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter credentials and societies"
          className="no-scrollbar mb-10 flex items-center gap-1.5 overflow-x-auto border-y border-[#E2E6ED] py-3 dark:border-[#1E222B]"
        >
          {GROUPS.map((g) => {
            const count =
              g === 'All'
                ? CREDENTIALS.length
                : CREDENTIALS.filter((c) => c.group === g).length;
            const active = group === g;
            return (
              <button
                key={g}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setGroup(g);
                  onFilterTick();
                }}
                className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0F141A] text-[#F4F5F7] dark:bg-emerald-500 dark:text-[#04130D]'
                    : 'text-[#4B5563] hover:bg-[#EFF2F6] hover:text-[#0F141A] dark:text-[#9CA3AF] dark:hover:bg-[#16191F] dark:hover:text-[#F4F5F7]'
                }`}
              >
                <span>{g}</span>
                <span className={`tabular-nums text-[11px] ${active ? 'opacity-80' : 'text-[#6B7280]'}`}>
                  {String(count).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filterable Inspection Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((cred, idx) => (
            <motion.article
              key={cred.id}
              initial={motionEnabled ? { opacity: 0, y: 12 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.2), ease: [0.16, 1, 0.3, 1] }}
              className="group flex flex-col overflow-hidden rounded-lg border border-[#E2E6ED] bg-[#FFFFFF] transition-colors hover:border-emerald-600/50 dark:border-[#1E222B] dark:bg-[#111317] dark:hover:border-emerald-500/45"
            >
              <button
                type="button"
                onClick={() => onSelectCredential(cred)}
                className="flex h-full flex-col text-left focus-visible:outline-2 focus-visible:outline-emerald-500"
              >
                <ScientificMedia
                  src={cred.image}
                  alt={cred.title}
                  label={cred.title}
                  sublabel={`${cred.issuer} · ${cred.year}`}
                  badgeCode={cred.badgeCode}
                  pdfUrl={cred.pdfUrl}
                  holderName={PROFILE.name}
                  aspectClass="aspect-[4/3]"
                  imgClassName="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="font-mono text-[11px] text-[#6B7280] dark:text-[#8B93A1]">
                      <span className="text-emerald-700 dark:text-emerald-400">{cred.group}</span>{' '}
                      <span aria-hidden="true">·</span> {cred.year}
                    </p>
                    <h3 className="mt-1.5 font-display text-sm font-semibold leading-snug text-[#0F141A] transition-colors group-hover:text-emerald-700 dark:text-[#F4F5F7] dark:group-hover:text-emerald-400">
                      {cred.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                      {cred.issuer}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#E2E6ED] pt-3 font-mono text-[11px] dark:border-[#1E222B]">
                    <span className="truncate text-[#6B7280] dark:text-[#6B7280]">
                      {cred.credentialId ? `ID ${cred.credentialId}` : cred.pdfUrl ? 'PDF Certificate' : 'Verified Record'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#0F141A] whitespace-nowrap shrink-0 group-hover:text-emerald-700 dark:text-[#E5E7EB] dark:group-hover:text-emerald-400">
                      {cred.pdfUrl && !cred.image ? (
                        <>
                          <FileText className="h-3 w-3" aria-hidden="true" />
                          <span>View PDF</span>
                        </>
                      ) : cred.image ? (
                        <>
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>{cred.pdfUrl ? 'Inspect · PDF' : 'Inspect'}</span>
                        </>
                      ) : (
                        <>
                          <span>Details</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </button>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
