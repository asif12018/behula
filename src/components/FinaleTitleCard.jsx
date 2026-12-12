import React from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import timelineData from '../data/timeline.json';

/**
 * Scene 09 Final Cinematic Shot title card:
 * Reveals "ও বেহুলা" and "ভালোবাসা কখনো মৃত্যুর কাছে হার মানে না।"
 * as the raft recedes into the vast golden-to-starry night river.
 */
export function FinaleTitleCard({ opacity, isEnded, onReplay }) {
  const visible = opacity > 0.02 || isEnded;
  if (!visible) return null;

  const effectiveOpacity = isEnded ? 1 : opacity;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 32,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '24px',
        opacity: effectiveOpacity,
        pointerEvents: isEnded ? 'auto' : 'none',
        background: isEnded
          ? 'radial-gradient(circle at 50% 45%, rgba(6, 12, 26, 0.55) 0%, rgba(2, 5, 12, 0.92) 100%)'
          : 'none',
        transition: 'background 1.2s ease',
      }}
    >
      <h1
        className="font-bn-serif"
        style={{
          fontSize: 'clamp(2.8rem, 6.2vw, 5rem)',
          fontWeight: 600,
          color: '#fae6b8',
          textShadow: '0 4px 40px rgba(242, 195, 102, 0.48), 0 2px 14px rgba(0, 0, 0, 0.9)',
          marginBottom: '14px',
          lineHeight: 1.2,
        }}
      >
        {timelineData.meta.title}
      </h1>

      <p
        className="font-bn-serif"
        style={{
          fontSize: 'clamp(1.05rem, 2.2vw, 1.55rem)',
          color: 'rgba(247, 236, 212, 0.9)',
          textShadow: '0 2px 16px rgba(0, 0, 0, 0.95)',
          maxWidth: '640px',
          lineHeight: 1.6,
        }}
      >
        {timelineData.meta.subtitle}
      </p>

      {isEnded && (
        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          onClick={onReplay}
          className="font-bn-sans"
          style={{
            marginTop: '34px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 26px',
            borderRadius: '999px',
            border: '1px solid rgba(235, 196, 120, 0.45)',
            background: 'rgba(141, 27, 36, 0.82)',
            color: '#faebc8',
            fontSize: '0.96rem',
            cursor: 'pointer',
            boxShadow: '0 8px 28px rgba(0, 0, 0, 0.6)',
          }}
        >
          <RotateCcw size={16} />
          <span>পুনরায় দেখুন • Replay Story</span>
        </motion.button>
      )}
    </div>
  );
}
