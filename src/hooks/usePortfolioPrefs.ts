import { useCallback, useEffect, useRef, useState } from 'react';

export type ThemeMode = 'dark' | 'light';

export function usePortfolioPrefs() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    const stored = window.localStorage.getItem('hs-theme');
    if (stored === 'light' || stored === 'dark') return stored;
    return 'dark';
  });

  const [motionEnabled, setMotionEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const stored = window.localStorage.getItem('hs-motion');
    if (stored === 'off') return false;
    if (stored === 'on') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('hs-theme', theme);
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem('hs-motion', motionEnabled ? 'on' : 'off');
  }, [motionEnabled]);

  const playTick = useCallback(
    (frequency = 680, duration = 0.025) => {
      if (!soundEnabled || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(frequency, ctx.currentTime);
        gain.gain.setValueAtTime(0.035, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        // Ignore audio context restrictions cleanly
      }
    },
    [soundEnabled],
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    playTick(540, 0.03);
  }, [playTick]);

  const toggleMotion = useCallback(() => {
    setMotionEnabled((prev) => !prev);
    playTick(620, 0.03);
  }, [playTick]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined') {
        try {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (AudioCtx) {
            if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
            const ctx = audioCtxRef.current;
            if (ctx.state === 'suspended') void ctx.resume();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(760, ctx.currentTime);
            gain.gain.setValueAtTime(0.03, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.04);
          }
        } catch {
          // Ignore audio context errors
        }
      }
      return next;
    });
  }, []);

  return {
    theme,
    motionEnabled,
    soundEnabled,
    toggleTheme,
    toggleMotion,
    toggleSound,
    playTick,
  };
}
