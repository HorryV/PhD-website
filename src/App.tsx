import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ArchiveDial } from './components/ArchiveDial';
import { ArchiveModal, type ModalPayload } from './components/ArchiveModal';
import { ContactFooter } from './components/ContactFooter';
import { CredentialsSection } from './components/CredentialsSection';
import { FeaturedShowcase } from './components/FeaturedShowcase';
import { HeroSection } from './components/HeroSection';
import { MolecularCanvas } from './components/MolecularCanvas';
import { Navbar } from './components/Navbar';
import { ResearchPillars } from './components/ResearchPillars';
import { TimelineSection } from './components/TimelineSection';
import { ARCHIVE_ITEMS, type ArchiveItem, type CredentialItem } from './data/portfolioData';
import { usePortfolioPrefs } from './hooks/usePortfolioPrefs';

export default function App() {
  const {
    theme,
    motionEnabled,
    soundEnabled,
    toggleTheme,
    toggleMotion,
    toggleSound,
    playTick,
  } = usePortfolioPrefs();

  const [modalPayload, setModalPayload] = useState<ModalPayload>(null);

  const handleSelectWork = useCallback(
    (item: ArchiveItem) => {
      playTick(680, 0.025);
      setModalPayload({ type: 'work', item });
    },
    [playTick],
  );

  const handleSelectCredential = useCallback(
    (item: CredentialItem) => {
      playTick(640, 0.025);
      setModalPayload({ type: 'credential', item });
    },
    [playTick],
  );

  const handleStepWork = useCallback(
    (direction: -1 | 1) => {
      setModalPayload((prev) => {
        if (!prev || prev.type !== 'work') return prev;
        const currentIdx = ARCHIVE_ITEMS.findIndex((w) => w.id === prev.item.id);
        if (currentIdx === -1) return prev;
        const nextIdx = (currentIdx + direction + ARCHIVE_ITEMS.length) % ARCHIVE_ITEMS.length;
        return { type: 'work', item: ARCHIVE_ITEMS[nextIdx] };
      });
      playTick(720, 0.02);
    },
    [playTick],
  );

  return (
    <MotionConfig reducedMotion={motionEnabled ? 'user' : 'always'}>
      <div className="relative min-h-screen bg-[#F7F8FA] text-[#0F141A] transition-colors duration-200 dark:bg-[#0A0B0D] dark:text-[#F4F5F7]">
        <MolecularCanvas motionEnabled={motionEnabled} theme={theme} />

        <Navbar onNavigateTick={() => playTick(580, 0.02)} />

        <main>
          <HeroSection
            theme={theme}
            motionEnabled={motionEnabled}
            soundEnabled={soundEnabled}
            onToggleTheme={toggleTheme}
            onToggleMotion={toggleMotion}
            onToggleSound={toggleSound}
            onActionTick={() => playTick(600, 0.02)}
          />

          <FeaturedShowcase
            motionEnabled={motionEnabled}
            onSelectWork={handleSelectWork}
          />

          <ResearchPillars
            motionEnabled={motionEnabled}
            onSelectWork={handleSelectWork}
          />

          <ArchiveDial
            motionEnabled={motionEnabled}
            onSelectWork={handleSelectWork}
            onDialTick={() => playTick(760, 0.018)}
          />

          <TimelineSection motionEnabled={motionEnabled} />

          <CredentialsSection
            motionEnabled={motionEnabled}
            onSelectCredential={handleSelectCredential}
            onFilterTick={() => playTick(620, 0.02)}
          />
        </main>

        <ContactFooter onActionTick={() => playTick(580, 0.02)} />

        <ArchiveModal
          payload={modalPayload}
          motionEnabled={motionEnabled}
          onClose={() => {
            playTick(480, 0.02);
            setModalPayload(null);
          }}
          onStepWork={handleStepWork}
        />
      </div>
    </MotionConfig>
  );
}
