import React from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

/**
 * Unobtrusive corner cinema controls + subtle hairline progress bar.
 * Keeps the screen completely free of website clutter while giving play/pause,
 * mute/unmute, replay, and optional gentle scrubbing.
 */
export function MinimalControls({
  isPlaying,
  isMuted,
  isEnded,
  currentTime,
  duration,
  activeScene,
  onTogglePlay,
  onToggleMute,
  onReplay,
  onSeek,
}) {
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const formatTime = (sec) => {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  };

  return (
    <>
      {/* Top-left whisper-quiet chapter indicator */}
      <div
        style={{
          position: 'absolute',
          top: '18px',
          left: '22px',
          zIndex: 35,
          pointerEvents: 'none',
          opacity: 0.65,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <span
          className="font-cinzel"
          style={{
            fontSize: '0.68rem',
            letterSpacing: '0.2em',
            color: 'rgba(235, 200, 132, 0.85)',
          }}
        >
          0{activeScene?.number ?? 1} / 09
        </span>
        <span style={{ color: 'rgba(235, 200, 132, 0.35)', fontSize: '0.7rem' }}>•</span>
        <span
          className="font-bn-sans"
          style={{
            fontSize: '0.78rem',
            color: 'rgba(244, 234, 214, 0.78)',
            textShadow: '0 1px 6px rgba(0,0,0,0.8)',
          }}
        >
          {activeScene?.nameBn}
        </span>
      </div>

      {/* Top-right compact audio & replay controls */}
      <div
        style={{
          position: 'absolute',
          top: '16px',
          right: '20px',
          zIndex: 38,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <span
          className="font-cinzel"
          style={{
            fontSize: '0.68rem',
            color: 'rgba(240, 228, 200, 0.55)',
            marginRight: '4px',
            letterSpacing: '0.08em',
          }}
        >
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <button
          onClick={onTogglePlay}
          title={isPlaying ? 'Pause' : 'Play'}
          aria-label={isPlaying ? 'Pause story' : 'Play story'}
          style={iconBtnStyle}
        >
          {isPlaying ? <Pause size={15} /> : <Play size={15} />}
        </button>

        <button
          onClick={onToggleMute}
          title={isMuted ? 'Unmute music' : 'Mute music'}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          style={iconBtnStyle}
        >
          {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>

        <button
          onClick={onReplay}
          title="Replay story"
          aria-label="Replay story"
          style={{
            ...iconBtnStyle,
            borderColor: isEnded ? 'rgba(242, 202, 120, 0.7)' : 'rgba(255, 240, 210, 0.16)',
            background: isEnded ? 'rgba(141, 27, 36, 0.78)' : 'rgba(6, 12, 24, 0.55)',
          }}
        >
          <RotateCcw size={15} />
        </button>
      </div>

      {/* Subtle cinema timeline hairline at very bottom */}
      <div
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          onSeek(ratio * duration);
        }}
        title="Seek film timeline"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '10px',
          zIndex: 38,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'flex-end',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '2.5px',
            background: 'rgba(255, 245, 220, 0.12)',
          }}
        >
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              background: 'linear-gradient(90deg, rgba(168, 42, 52, 0.9), rgba(235, 198, 120, 0.95))',
              transition: 'width 0.12s linear',
            }}
          />
        </div>
      </div>
    </>
  );
}

const iconBtnStyle = {
  width: '34px',
  height: '34px',
  borderRadius: '999px',
  border: '1px solid rgba(255, 240, 210, 0.16)',
  background: 'rgba(6, 12, 24, 0.55)',
  backdropFilter: 'blur(8px)',
  color: '#f5e6c4',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};
