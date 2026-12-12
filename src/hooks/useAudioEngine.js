import { useCallback, useEffect, useRef, useState } from 'react';
import timelineData from '../data/timeline.json';

const AUDIO_SRC = timelineData.meta.audioSrc;
const TOTAL_DURATION = timelineData.meta.totalStoryDuration;

/**
 * Manages continuous HTML5 Audio playback, autoplay fallback detection,
 * Web Audio API energy analysis for storm/lightning reactivity,
 * and smooth 60fps time synchronization across the entire film.
 */
export function useAudioEngine() {
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const rafRef = useRef(null);
  const postAudioStartRef = useRef(null);
  const isPlayingRef = useRef(false);
  const currentTimeRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [needsInteraction, setNeedsInteraction] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioEnergy, setAudioEnergy] = useState(0);

  const setupWebAudio = useCallback((audioEl) => {
    if (audioCtxRef.current) {
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audioEl);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    } catch {
      // Fallback safely if Web Audio graph cannot attach
    }
  }, []);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';
    audioRef.current = audio;

    const handleEnded = () => {
      // Audio ends at ~266.34s; keep visual coda running smoothly to 272s
      postAudioStartRef.current = performance.now();
    };

    audio.addEventListener('ended', handleEnded);

    // Attempt autoplay immediately on mount as requested
    const tryAutoplay = async () => {
      try {
        await audio.play();
        setupWebAudio(audio);
        isPlayingRef.current = true;
        setIsPlaying(true);
        setHasStarted(true);
        setNeedsInteraction(false);
      } catch {
        // Browser blocked autoplay with sound -> show minimal "Start the journey" overlay
        setNeedsInteraction(true);
      }
    };

    tryAutoplay();

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [setupWebAudio]);

  // 60 FPS synchronization loop
  useEffect(() => {
    let lastEnergyEmit = 0;

    const tick = (now) => {
      const audio = audioRef.current;
      if (audio && isPlayingRef.current) {
        let t = audio.currentTime;

        if (audio.ended && postAudioStartRef.current !== null) {
          const extra = (now - postAudioStartRef.current) / 1000;
          t = Math.min(TOTAL_DURATION, (audio.duration || 266.344) + extra);
          if (t >= TOTAL_DURATION) {
            isPlayingRef.current = false;
            setIsPlaying(false);
            setIsEnded(true);
          }
        }

        currentTimeRef.current = t;
        setCurrentTime(t);

        if (analyserRef.current && dataArrayRef.current && now - lastEnergyEmit > 50) {
          analyserRef.current.getByteFrequencyData(dataArrayRef.current);
          let sum = 0;
          const bins = 24;
          for (let i = 0; i < bins; i++) sum += dataArrayRef.current[i];
          setAudioEnergy(sum / (bins * 255));
          lastEnergyEmit = now;
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startJourney = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    postAudioStartRef.current = null;
    setIsEnded(false);
    setupWebAudio(audio);
    try {
      await audio.play();
      isPlayingRef.current = true;
      setIsPlaying(true);
      setHasStarted(true);
      setNeedsInteraction(false);
    } catch {
      setNeedsInteraction(true);
    }
  }, [setupWebAudio]);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isEnded) {
      audio.currentTime = 0;
      currentTimeRef.current = 0;
      setCurrentTime(0);
      postAudioStartRef.current = null;
      setIsEnded(false);
      await audio.play();
      isPlayingRef.current = true;
      setIsPlaying(true);
      return;
    }

    if (isPlayingRef.current) {
      audio.pause();
      isPlayingRef.current = false;
      setIsPlaying(false);
    } else {
      setupWebAudio(audio);
      await audio.play();
      isPlayingRef.current = true;
      setIsPlaying(true);
      setHasStarted(true);
      setNeedsInteraction(false);
    }
  }, [isEnded, setupWebAudio]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setIsMuted(audio.muted);
  }, []);

  const replay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    postAudioStartRef.current = null;
    audio.currentTime = 0;
    currentTimeRef.current = 0;
    setCurrentTime(0);
    setIsEnded(false);
    setupWebAudio(audio);
    try {
      await audio.play();
      isPlayingRef.current = true;
      setIsPlaying(true);
      setHasStarted(true);
      setNeedsInteraction(false);
    } catch {
      setNeedsInteraction(true);
    }
  }, [setupWebAudio]);

  const seekTo = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(0, Math.min(seconds, TOTAL_DURATION - 0.5));
    postAudioStartRef.current = null;
    setIsEnded(false);
    if (clamped < (audio.duration || 266.34)) {
      audio.currentTime = clamped;
    }
    currentTimeRef.current = clamped;
    setCurrentTime(clamped);
  }, []);

  return {
    currentTime,
    currentTimeRef,
    duration: TOTAL_DURATION,
    isPlaying,
    hasStarted,
    needsInteraction,
    isEnded,
    isMuted,
    audioEnergy,
    startJourney,
    togglePlay,
    toggleMute,
    replay,
    seekTo,
  };
}
