import React from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';

/**
 * Shown ONLY when browser blocks autoplay with sound.
 * Minimal, deeply atmospheric single-click gateway to start both soundtrack and film.
 */
export function StartOverlay({ onStart }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 50,
        background:
          'radial-gradient(circle at 50% 45%, rgba(11, 25, 44, 0.84) 0%, rgba(2, 5, 12, 0.96) 100%)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '24px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, delay: 0.15 }}
        style={{ maxWidth: '520px' }}
      >
        <p
          className="font-cinzel"
          style={{
            fontSize: '0.72rem',
            letterSpacing: '0.32em',
            color: 'rgba(231, 197, 130, 0.72)',
            textTransform: 'uppercase',
            marginBottom: '14px',
          }}
        >
          Animated Bengali Folklore Short Film
        </p>

        <h1
          className="font-bn-serif"
          style={{
            fontSize: 'clamp(2.5rem, 5.5vw, 4.2rem)',
            fontWeight: 600,
            color: '#f8e5b7',
            textShadow: '0 4px 36px rgba(235, 185, 88, 0.35)',
            marginBottom: '12px',
            lineHeight: 1.2,
          }}
        >
          ও বেহুলা
        </h1>

        <p
          className="font-bn-sans"
          style={{
            fontSize: 'clamp(0.95rem, 1.5vw, 1.12rem)',
            color: 'rgba(240, 232, 214, 0.76)',
            marginBottom: '34px',
            lineHeight: 1.65,
          }}
        >
          ভালোবাসা কখনো মৃত্যুর কাছে হার মানে না।
        </p>

        <motion.button
          whileHover={{ scale: 1.04, boxShadow: '0 0 42px rgba(235, 190, 98, 0.35)' }}
          whileTap={{ scale: 0.97 }}
          onClick={onStart}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
            padding: '14px 32px',
            borderRadius: '999px',
            border: '1px solid rgba(235, 196, 120, 0.5)',
            background:
              'linear-gradient(135deg, rgba(141, 27, 36, 0.85) 0%, rgba(74, 18, 28, 0.92) 100%)',
            color: '#faebc8',
            fontSize: '1.05rem',
            cursor: 'pointer',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.55)',
          }}
          className="font-bn-serif"
        >
          <Play size={18} fill="#faebc8" />
          <span>যাত্রা শুরু করুন • Start the Journey</span>
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
