import React, { useEffect, useRef } from 'react';
import { renderCloseupToCanvas } from '../characters/drawCloseups';

/**
 * Renders the intimate portrait close-up layer whenever storyState.closeupWeight > 0.
 * Seamlessly fades in over the 3D scene with cinematic framing & soft vignette.
 */
export function CloseupOverlay({ storyRef }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    let rafId;
    const start = performance.now();

    const loop = (now) => {
      const s = storyRef.current;
      const canvas = canvasRef.current;
      const box = containerRef.current;

      if (s && canvas && box) {
        const w = s.closeupWeight;
        box.style.opacity = String(w);
        box.style.pointerEvents = 'none';

        if (w > 0.01) {
          const ctx = canvas.getContext('2d');
          const elapsed = (now - start) / 1000;
          renderCloseupToCanvas(ctx, canvas.width, canvas.height, elapsed, s);
          // Slow cinematic push-in during close-up
          const scale = 1.0 + (1 - w) * 0.04 + Math.sin(elapsed * 0.4) * 0.015;
          canvas.style.transform = `scale(${scale.toFixed(4)})`;
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [storyRef]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 12,
        opacity: 0,
        transition: 'opacity 0.25s linear',
        overflow: 'hidden',
        backdropFilter: 'blur(3px)',
      }}
    >
      <canvas
        ref={canvasRef}
        width={1280}
        height={720}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
    </div>
  );
}
