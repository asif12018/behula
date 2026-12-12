import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Synchronized Bengali lyric subtitle overlay.
 * Highlights the active line with warm editorial typography & subtle backing scrim
 * so lyrics stay crisp against night, storm lightning, or bright golden sunrise.
 */
export function LyricDisplay({ activeLyric, finaleTitleOpacity }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: '8.5%',
        zIndex: 30,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        padding: '0 24px',
        opacity: finaleTitleOpacity > 0.25 ? 1 - finaleTitleOpacity : 1,
        transition: 'opacity 0.6s ease',
      }}
    >
      <AnimatePresence mode="wait">
        {activeLyric && (
          <motion.div
            key={activeLyric.id}
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'relative',
              textAlign: 'center',
              maxWidth: '820px',
              padding: '10px 28px',
              borderRadius: '999px',
              background:
                'radial-gradient(ellipse at center, rgba(3, 8, 18, 0.72) 0%, rgba(3, 8, 18, 0.25) 75%, rgba(3, 8, 18, 0) 100%)',
            }}
          >
            <p
              className="font-bn-serif"
              style={{
                fontSize: activeLyric.emphasis
                  ? 'clamp(1.45rem, 3.1vw, 2.5rem)'
                  : 'clamp(1.15rem, 2.35vw, 1.95rem)',
                fontWeight: activeLyric.emphasis ? 600 : 500,
                letterSpacing: '0.01em',
                lineHeight: 1.45,
                color: activeLyric.emphasis ? '#fae09e' : '#f7edd8',
                textShadow: activeLyric.emphasis
                  ? '0 2px 24px rgba(240, 188, 92, 0.55), 0 2px 10px rgba(0, 0, 0, 0.9)'
                  : '0 2px 14px rgba(0, 0, 0, 0.95)',
              }}
            >
              {activeLyric.text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
