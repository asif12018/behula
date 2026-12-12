/**
 * Renders intimate cinematic close-up portraits for key emotional beats
 * using the exact same Behula & Lakhindar design language (red-gold saree,
 * traditional Bengali jewelry, expressive eyes, tears, storm hair, hands).
 */

export function renderCloseupToCanvas(ctx, w, h, time, storyState) {
  const { closeupMode, lightningFlash } = storyState;
  ctx.clearRect(0, 0, w, h);

  if (closeupMode === 'none') return;

  // Painterly atmospheric backdrop
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.08, w * 0.5, h * 0.5, w * 0.68);
  if (closeupMode === 'grief-tears') {
    bg.addColorStop(0, 'rgba(32, 22, 26, 0.92)');
    bg.addColorStop(0.55, 'rgba(11, 21, 36, 0.96)');
    bg.addColorStop(1, 'rgba(3, 6, 14, 0.99)');
  } else if (closeupMode === 'tender-face' || closeupMode === 'holding-hand') {
    bg.addColorStop(0, 'rgba(48, 42, 30, 0.9)');
    bg.addColorStop(0.55, 'rgba(16, 36, 44, 0.95)');
    bg.addColorStop(1, 'rgba(4, 10, 18, 0.98)');
  } else if (closeupMode === 'storm-resolve') {
    const flash = lightningFlash * 0.35;
    bg.addColorStop(0, `rgba(${28 + flash * 180}, ${42 + flash * 190}, ${64 + flash * 180}, 0.94)`);
    bg.addColorStop(1, 'rgba(4, 9, 18, 0.98)');
  } else {
    // celestial-awakening
    bg.addColorStop(0, 'rgba(112, 82, 42, 0.92)');
    bg.addColorStop(0.55, 'rgba(42, 34, 48, 0.94)');
    bg.addColorStop(1, 'rgba(10, 14, 28, 0.98)');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (closeupMode === 'holding-hand') {
    drawHoldingHandCloseup(ctx, w, h, time);
    return;
  }

  // Portrait close-up of Behula (and Lakhindar beside/in embrace)
  drawBehulaPortraitCloseup(ctx, w, h, time, closeupMode, lightningFlash);
}

function drawHoldingHandCloseup(ctx, w, h, time) {
  // Dappled banyan leaf light spots across dark teal river backdrop
  ctx.save();
  for (let i = 0; i < 12; i++) {
    const lx = ((i * 173 + Math.sin(time * 0.7 + i) * 35) % (w * 0.9)) + w * 0.05;
    const ly = ((i * 119 + Math.cos(time * 0.5 + i) * 20) % (h * 0.7)) + h * 0.1;
    const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, 95);
    g.addColorStop(0, 'rgba(246, 212, 134, 0.16)');
    g.addColorStop(1, 'rgba(246, 212, 134, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, 95, 0, Math.PI * 2);
    ctx.fill();
  }

  const pulse = Math.sin(time * 2.2) * 3;

  // Lakhindar's pale restful hand resting on cream-gold shroud
  ctx.fillStyle = '#d3be96';
  ctx.beginPath();
  ctx.roundRect(w * 0.42, h * 0.52, w * 0.56, h * 0.36, 48);
  ctx.fill();

  ctx.strokeStyle = '#c49172';
  ctx.lineWidth = 42;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.85, h * 0.62);
  ctx.quadraticCurveTo(w * 0.64, h * 0.56, w * 0.5, h * 0.54);
  ctx.stroke();

  // Behula's arm & bangle-adorned hand gently clasping his
  ctx.strokeStyle = '#cc8f6b';
  ctx.lineWidth = 38;
  ctx.beginPath();
  ctx.moveTo(w * 0.12, h * 0.66 + pulse);
  ctx.quadraticCurveTo(w * 0.34, h * 0.55 + pulse, w * 0.49, h * 0.53 + pulse * 0.5);
  ctx.stroke();

  // Crimson-gold Benarasi sleeve edge
  ctx.fillStyle = '#8e1c26';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.56);
  ctx.quadraticCurveTo(w * 0.18, h * 0.58, w * 0.24, h * 0.76);
  ctx.lineTo(0, h * 0.86);
  ctx.closePath();
  ctx.fill();

  // Shankha, Pola & Gold Bangles on Behula's wrist
  ctx.save();
  ctx.translate(w * 0.32, h * 0.57 + pulse * 0.8);
  ctx.rotate(-0.22);
  const bangles = [
    { x: -16, c: '#f2c76a', lw: 6 },
    { x: -7, c: '#faf6ec', lw: 8 },
    { x: 3, c: '#c8222e', lw: 7 },
    { x: 12, c: '#f2c76a', lw: 5 },
  ];
  for (const b of bangles) {
    ctx.strokeStyle = b.c;
    ctx.lineWidth = b.lw;
    ctx.beginPath();
    ctx.ellipse(b.x, 0, 8, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Warm clasp glow
  const claspGlow = ctx.createRadialGradient(w * 0.5, h * 0.54, 10, w * 0.5, h * 0.54, 160);
  claspGlow.addColorStop(0, 'rgba(255, 225, 160, 0.22)');
  claspGlow.addColorStop(1, 'rgba(255, 225, 160, 0)');
  ctx.fillStyle = claspGlow;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawBehulaPortraitCloseup(ctx, w, h, time, mode, lightningFlash) {
  const cx = w * 0.5;
  const cy = h * 0.48;
  const isStorm = mode === 'storm-resolve';
  const isGrief = mode === 'grief-tears';
  const isJoy = mode === 'celestial-awakening';
  const wind = isStorm ? 1 : 0.18;
  const breath = Math.sin(time * (isStorm ? 4 : 2)) * 4;

  ctx.save();

  // Wind-blown hair locks behind head
  ctx.fillStyle = '#0d1018';
  for (let i = 0; i < 6; i++) {
    const wave = Math.sin(time * (3 + wind * 7) + i) * (8 + wind * 32);
    ctx.beginPath();
    ctx.moveTo(cx - 75, cy - 40 + i * 24);
    ctx.quadraticCurveTo(cx - 165 - wind * 95, cy + i * 26 + wave, cx - 230 - wind * 140, cy + 75 + i * 18 + wave);
    ctx.quadraticCurveTo(cx - 140, cy + 90 + i * 20, cx - 50, cy + 60 + i * 15);
    ctx.fill();
  }

  // Shoulders & crimson-gold saree pallu
  const sareeGrad = ctx.createLinearGradient(cx - 220, cy + 120, cx + 220, h);
  sareeGrad.addColorStop(0, '#9a1f2a');
  sareeGrad.addColorStop(0.5, '#73141c');
  sareeGrad.addColorStop(1, '#43090f');
  ctx.fillStyle = sareeGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 260, h);
  ctx.quadraticCurveTo(cx - 160, cy + 135 + breath, cx - 55, cy + 120 + breath);
  ctx.lineTo(cx + 65, cy + 125 + breath);
  ctx.quadraticCurveTo(cx + 185, cy + 145 + breath, cx + 260, h);
  ctx.closePath();
  ctx.fill();

  // Gold zari border
  ctx.strokeStyle = '#e7be6c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 115, h);
  ctx.quadraticCurveTo(cx - 35, cy + 165 + breath, cx + 72, cy + 126 + breath);
  ctx.stroke();

  // Neck & traditional gold haar
  ctx.fillStyle = '#c48662';
  ctx.beginPath();
  ctx.roundRect(cx - 34, cy + 62 + breath, 68, 86, 22);
  ctx.fill();

  ctx.strokeStyle = '#f2ca74';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 48, cy + 122 + breath);
  ctx.quadraticCurveTo(cx, cy + 168 + breath, cx + 50, cy + 124 + breath);
  ctx.stroke();

  // Face oval
  const skinGrad = ctx.createRadialGradient(cx + 10, cy - 10, 20, cx, cy, 145);
  skinGrad.addColorStop(0, '#e5aa84');
  skinGrad.addColorStop(0.65, '#c88964');
  skinGrad.addColorStop(1, '#925a3f');
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 94, 118, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair framing forehead
  ctx.fillStyle = '#0f131d';
  ctx.beginPath();
  ctx.moveTo(cx - 98, cy - 18);
  ctx.quadraticCurveTo(cx - 88, cy - 128, cx, cy - 124);
  ctx.quadraticCurveTo(cx + 92, cy - 126, cx + 98, cy - 12);
  ctx.quadraticCurveTo(cx + 55, cy - 78, cx, cy - 72);
  ctx.quadraticCurveTo(cx - 58, cy - 76, cx - 98, cy - 18);
  ctx.fill();

  // Red Sindoor along hair parting + Gold Tikli + Red Bindi
  ctx.fillStyle = '#c71d28';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 96, 4, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f5ce79';
  ctx.beginPath();
  ctx.arc(cx, cy - 74, 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#c41d28';
  ctx.beginPath();
  ctx.arc(cx, cy - 42, 8.5, 0, Math.PI * 2);
  ctx.fill();

  // Gold Jhumka earrings
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(cx + side * 94, cy + 28);
    ctx.rotate(Math.sin(time * 3.5) * (0.06 + wind * 0.25));
    ctx.fillStyle = '#f2c86c';
    ctx.beginPath();
    ctx.arc(0, 6, 6, 0, Math.PI * 2);
    ctx.moveTo(-12, 30);
    ctx.lineTo(0, 12);
    ctx.lineTo(12, 30);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Expressive Kohl-lined Eyes
  const blink = (time * 0.32) % 1 > 0.96;
  for (const side of [-1, 1]) {
    const ex = cx + side * 38;
    const ey = cy - 12;

    if (blink) {
      ctx.strokeStyle = '#180f12';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ex - 20, ey);
      ctx.quadraticCurveTo(ex, ey + 6, ex + 20, ey);
      ctx.stroke();
    } else {
      // Eye white
      ctx.fillStyle = '#faf5ec';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 20, 10.5, side * -0.06, 0, Math.PI * 2);
      ctx.fill();

      // Iris
      ctx.fillStyle = '#201414';
      ctx.beginPath();
      ctx.arc(ex, ey, 9.2, 0, Math.PI * 2);
      ctx.fill();

      // Highlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 3, ey - 3, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Kajal upper lash curve
      ctx.strokeStyle = '#120b0d';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ex - 22, ey + 1);
      ctx.quadraticCurveTo(ex, ey - 13, ex + 22, ey);
      ctx.stroke();
    }

    // Eyebrows
    ctx.strokeStyle = '#160f12';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    const tilt = isStorm || isGrief ? -6 : 2;
    ctx.moveTo(ex - 22, ey - 22 - side * tilt * 0.35);
    ctx.quadraticCurveTo(ex, ey - 28 + tilt * 0.25, ex + 22, ey - 22 + side * tilt * 0.35);
    ctx.stroke();

    // Rolling tear drops in grief or joy
    if (isGrief || isJoy) {
      const drop = (time * 28 + (side > 0 ? 12 : 0)) % 56;
      ctx.fillStyle = `rgba(195, 232, 255, ${(1 - drop / 56) * 0.85})`;
      ctx.beginPath();
      ctx.ellipse(ex - side * 4, ey + 14 + drop, 3.2, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Delicate nose & lips
  ctx.strokeStyle = 'rgba(130, 74, 52, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx + 3, cy - 8);
  ctx.quadraticCurveTo(cx + 8, cy + 20, cx, cy + 28);
  ctx.stroke();

  ctx.strokeStyle = '#8b2630';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(cx - 20, cy + 56);
  ctx.quadraticCurveTo(cx, cy + (isJoy ? 64 : 52), cx + 20, cy + 56);
  ctx.stroke();

  // Rain streaks across face in storm close-up
  if (isStorm) {
    ctx.strokeStyle = `rgba(185, 220, 255, ${0.28 + lightningFlash * 0.35})`;
    ctx.lineWidth = 1.6;
    for (let r = 0; r < 45; r++) {
      const rx = ((r * 83 + time * 260) % (w + 200)) - 100;
      const ry = ((r * 67 + time * 980) % (h + 150)) - 80;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 18, ry + 58);
      ctx.stroke();
    }
  }

  // Warm celestial sunbeams in awakening close-up
  if (isJoy) {
    const beam = ctx.createRadialGradient(cx, cy - 60, 10, cx, cy, 340);
    beam.addColorStop(0, 'rgba(255, 232, 162, 0.25)');
    beam.addColorStop(1, 'rgba(255, 232, 162, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
}
