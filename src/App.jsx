import React, { useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { useAudioEngine } from './hooks/useAudioEngine';
import { getStoryState } from './utils/storyState';
import { CinematicStage } from './scene/CinematicStage';
import { CloseupOverlay } from './components/CloseupOverlay';
import { LyricDisplay } from './components/LyricDisplay';
import { MinimalControls } from './components/MinimalControls';
import { StartOverlay } from './components/StartOverlay';
import { FinaleTitleCard } from './components/FinaleTitleCard';

export default function App() {
  const {
    currentTime,
    duration,
    isPlaying,
    needsInteraction,
    isEnded,
    isMuted,
    audioEnergy,
    startJourney,
    togglePlay,
    toggleMute,
    replay,
    seekTo,
  } = useAudioEngine();

  const storyState = getStoryState(currentTime, audioEnergy);

  // Ref shared with R3F 60fps loop so Three.js never waits on React re-renders
  const storyRef = useRef(storyState);
  storyRef.current = storyState;

  // GSAP-driven subtle lightning screen flash & opening/closing darkness curtain
  const flashOverlayRef = useRef(null);
  const curtainRef = useRef(null);

  useEffect(() => {
    if (flashOverlayRef.current) {
      gsap.to(flashOverlayRef.current, {
        opacity: storyState.lightningFlash * 0.42,
        duration: 0.06,
        overwrite: 'auto',
      });
    }
  }, [storyState.lightningFlash]);

  useEffect(() => {
    if (curtainRef.current) {
      const darkness = 1 - storyState.masterVisibility;
      gsap.to(curtainRef.current, {
        opacity: darkness,
        duration: 0.25,
        overwrite: 'auto',
      });
    }
  }, [storyState.masterVisibility]);

  return (
    <main className="cinema-viewport">
      <div className="cinema-frame">
        {/* 3D Animated Folklore World (River, Raft, Behula & Lakhindar, Moon, Banyan, Storm, Celestial) */}
        <CinematicStage storyRef={storyRef} />

        {/* Intimate Emotional Close-Ups (Grief, Tender Touch, Holding Hand, Storm Resolve, Awakening) */}
        <CloseupOverlay storyRef={storyRef} />

        {/* Lightning Screen Flash Pulse */}
        <div
          ref={flashOverlayRef}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 18,
            pointerEvents: 'none',
            background: 'radial-gradient(circle at 50% 25%, rgba(220, 240, 255, 0.95), rgba(140, 185, 255, 0.25))',
            opacity: 0,
            mixBlendMode: 'screen',
          }}
        />

        {/* Opening Dark Screen & Closing Fade-Out Curtain */}
        <div
          ref={curtainRef}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 22,
            pointerEvents: 'none',
            background: '#02040a',
            opacity: 1,
          }}
        />

        {/* Film Vignette & Subtle Texture Grain */}
        <div className="film-vignette" />
        <div className="film-grain" />

        {/* Synchronized Bengali Lyrics */}
        <LyricDisplay
          activeLyric={storyState.activeLyric}
          finaleTitleOpacity={storyState.finaleTitleOpacity}
        />

        {/* Final Title Card & Replay */}
        <FinaleTitleCard
          opacity={storyState.finaleTitleOpacity}
          isEnded={isEnded}
          onReplay={replay}
        />

        {/* Minimal Cinema Controls */}
        <MinimalControls
          isPlaying={isPlaying}
          isMuted={isMuted}
          isEnded={isEnded}
          currentTime={currentTime}
          duration={duration}
          activeScene={storyState.activeScene}
          onTogglePlay={togglePlay}
          onToggleMute={toggleMute}
          onReplay={replay}
          onSeek={seekTo}
        />

        {/* Autoplay Fallback Gateway Overlay */}
        <AnimatePresence>
          {needsInteraction && <StartOverlay onStart={startJourney} />}
        </AnimatePresence>
      </div>
    </main>
  );
}
