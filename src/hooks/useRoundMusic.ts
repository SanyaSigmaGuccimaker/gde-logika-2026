import { useEffect, useRef, useState } from 'react';
import type { RoundId } from '../types';
import { ROUND_MAP } from '../data/game';
import { asset } from '../lib/transport';

/**
 * Plays the looping theme of the round that is currently on the guest screen.
 * The track changes only with the round, so switching tasks inside one round
 * never restarts the music. Volume and mute are faded smoothly.
 */
export function useRoundMusic(roundId: RoundId | null, muted: boolean, volume: number) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackRef = useRef<string | null>(null);
  const fadeRef = useRef<number | null>(null);
  const [unlockTick, setUnlockTick] = useState(0);
  const roundFile = roundId ? ROUND_MAP[roundId].musicFile : null;

  useEffect(() => {
    const unlock = () => setUnlockTick((tick) => tick + 1);
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.loop = true;
      audio.preload = 'auto';
      audioRef.current = audio;
    }
    const audio = audioRef.current;

    if (fadeRef.current !== null) {
      cancelAnimationFrame(fadeRef.current);
      fadeRef.current = null;
    }

    const targetVolume = !roundFile || muted ? 0 : Math.max(0, Math.min(1, volume / 100));

    const fadeToTarget = (onDone?: () => void) => {
      const startVolume = audio.volume;
      const startedAt = performance.now();
      const duration = 480;
      const step = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = progress * progress * (3 - 2 * progress);
        audio.volume = Math.max(0, Math.min(1, startVolume + (targetVolume - startVolume) * eased));
        if (progress < 1) {
          fadeRef.current = requestAnimationFrame(step);
        } else {
          fadeRef.current = null;
          onDone?.();
        }
      };
      fadeRef.current = requestAnimationFrame(step);
    };

    if (!roundFile) {
      if (audio.paused) {
        trackRef.current = null;
      } else {
        fadeToTarget(() => {
          audio.pause();
          trackRef.current = null;
        });
      }
      return undefined;
    }

    if (trackRef.current !== roundFile) {
      audio.pause();
      audio.src = asset(roundFile);
      audio.currentTime = 0;
      audio.volume = 0;
      trackRef.current = roundFile;
    }

    if (muted) {
      if (!audio.paused) {
        fadeToTarget(() => audio.pause());
      }
      return undefined;
    }

    if (audio.paused) {
      audio
        .play()
        .then(() => fadeToTarget())
        .catch(() => {
          // Browser autoplay policy: the first click or key press unlocks playback.
        });
    } else {
      fadeToTarget();
    }

    return () => {
      if (fadeRef.current !== null) {
        cancelAnimationFrame(fadeRef.current);
        fadeRef.current = null;
      }
    };
  }, [roundFile, muted, volume, unlockTick]);

  useEffect(
    () => () => {
      if (fadeRef.current !== null) cancelAnimationFrame(fadeRef.current);
      audioRef.current?.pause();
    },
    [],
  );

  return {
    trackTitle: roundId ? ROUND_MAP[roundId].musicTitle : null,
  };
}
