/**
 * High-craft painterly 2D canvas renderer for Behula, Lakhindar, and Kalnagini (serpent).
 * Rendered to a live 1024x768 THREE.CanvasTexture mounted in the 3D scene so characters
 * pitch with the raft, receive scene lighting, and animate smoothly at 60 FPS.
 */

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * clamp01(t);

/**
 * Draw a soft painterly shadow beneath seated/lying figures.
 */
function drawGroundShadow(ctx, cx, cy, rx, ry, alpha = 0.45) {
  ctx.save();
  const grad = ctx.createRadialGradient(cx, cy, rx * 0.1, cx, cy, rx);
  grad.addColorStop(0, `rgba(4, 8, 16, ${alpha})`);
  grad.addColorStop(1, 'rgba(4, 8, 16, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draw gold zari border along a quadratic or bezier stroke.
 */
function strokeGoldBorder(ctx, width = 3.2, alpha = 0.9) {
  ctx.save();
  ctx.strokeStyle = `rgba(232, 191, 108, ${alpha})`;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 238, 185, ${alpha * 0.65})`;
  ctx.lineWidth = width * 0.35;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the mythological serpent (Kalnagini) slithering in Scene 01.
 */
function drawSerpent(ctx, time, snakeVisibility, strikeProgress, palette) {
  if (snakeVisibility <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = snakeVisibility;

  // Serpent approaches from left floor toward Lakhindar's feet/ankle (x ~ 580, y ~ 625)
  const headX = lerp(120, 565, strikeProgress) + Math.sin(time * 7) * 5 * (1 - strikeProgress);
  const strikeArc = strikeProgress > 0.72 ? Math.sin(((strikeProgress - 0.72) / 0.28) * Math.PI) * 58 : 0;
  const headY = 635 - strikeArc - Math.sin(strikeProgress * Math.PI) * 10;

  const segments = 26;
  const points = [];
  for (let i = 0; i < segments; i++) {
    const f = i / (segments - 1);
    const sx = headX - f * 220;
    const sy = 640 - (i < 5 ? strikeArc * (1 - i / 5) : 0) + Math.sin(time * 6.5 - f * 8.5) * (8 + f * 6);
    points.push({ x: sx, y: sy, r: lerp(9, 2.2, f) });
  }

  // Body glow & shadow
  ctx.lineCap = 'round';
  for (let i = points.length - 1; i >= 1; i--) {
    const p0 = points[i];
    const p1 = points[i - 1];
    ctx.strokeStyle = i % 2 === 0 ? '#122922' : '#1b3d33';
    ctx.lineWidth = p0.r * 2;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();

    // Iridescent scale shimmer
    ctx.strokeStyle = `rgba(120, 215, 175, ${0.18 + palette.rimAlpha * 0.2})`;
    ctx.lineWidth = p0.r * 0.55;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y - p0.r * 0.25);
    ctx.lineTo(p1.x, p1.y - p1.r * 0.25);
    ctx.stroke();
  }

  // Cobra hood & head
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(strikeArc > 10 ? -0.35 : 0.05);
  ctx.fillStyle = '#152e27';
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 12, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(215, 175, 95, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Glowing amber eye
  ctx.fillStyle = '#ffcf5c';
  ctx.beginPath();
  ctx.arc(8, -2, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Flickering forked tongue
  if (Math.sin(time * 12) > 0.15) {
    ctx.strokeStyle = '#d93848';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(14, 1);
    ctx.lineTo(25, 0);
    ctx.lineTo(30, -3);
    ctx.moveTo(25, 0);
    ctx.lineTo(30, 3);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

/**
 * Draws Lakhindar: alive groom in Scene 01, lifeless & respectfully covered
 * in traditional cream-gold cloth in Scenes 02–07, awakening & embracing in Scenes 08–09.
 */
function drawLakhindar(ctx, time, state, palette) {
  const { lakhindarState, behulaPose } = state;

  if (lakhindarState === 'alive-reunited' || lakhindarState === 'awakening') {
    // Lakhindar sitting up beside Behula (on her right side, x ~ 575)
    const wakeProgress =
      lakhindarState === 'alive-reunited' ? 1 : clamp01((state.t - 234.5) / 7.5);
    const sitAngle = lerp(-1.35, 0.06, wakeProgress);
    const breathe = Math.sin(time * 2.1) * 2.5;

    ctx.save();
    ctx.translate(585, 608);
    ctx.rotate(sitAngle);

    drawGroundShadow(ctx, 0, 12, 85, 22, 0.45);

    // Traditional cream-gold dhoti lower drape
    const dhotiGrad = ctx.createLinearGradient(-50, -30, 60, 25);
    dhotiGrad.addColorStop(0, '#ead9b7');
    dhotiGrad.addColorStop(1, '#bfa477');
    ctx.fillStyle = dhotiGrad;
    ctx.beginPath();
    ctx.moveTo(-62, 10);
    ctx.quadraticCurveTo(0, -16, 65, 10);
    ctx.quadraticCurveTo(20, 26, -62, 10);
    ctx.fill();
    strokeGoldBorder(ctx, 2.2, 0.75);

    // Torso in traditional silk panjabi + saffron uttariya scarf
    const torsoGrad = ctx.createLinearGradient(-35, -135, 35, 5);
    torsoGrad.addColorStop(0, '#f3e5c7');
    torsoGrad.addColorStop(0.65, '#d5bc92');
    torsoGrad.addColorStop(1, '#9c835c');
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.moveTo(-36, 4);
    ctx.quadraticCurveTo(-40, -78, -28, -124 + breathe);
    ctx.quadraticCurveTo(0, -136 + breathe, 30, -122 + breathe);
    ctx.quadraticCurveTo(40, -72, 36, 4);
    ctx.closePath();
    ctx.fill();

    // Saffron-gold Uttariya draped across shoulder
    ctx.fillStyle = 'rgba(182, 106, 36, 0.85)';
    ctx.beginPath();
    ctx.moveTo(24, -122 + breathe);
    ctx.quadraticCurveTo(-4, -85 + breathe, -34, -22);
    ctx.lineTo(-22, -6);
    ctx.quadraticCurveTo(10, -68 + breathe, 34, -108 + breathe);
    ctx.closePath();
    ctx.fill();
    strokeGoldBorder(ctx, 2, 0.85);

    // Left arm reaching affectionately toward Behula
    ctx.strokeStyle = '#c8916b';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, -105 + breathe);
    ctx.quadraticCurveTo(-68, -82 + breathe, -98, -74 + breathe);
    ctx.stroke();

    // Neck & Head
    ctx.fillStyle = '#c28862';
    ctx.beginPath();
    ctx.roundRect(-11, -148 + breathe, 22, 28, 8);
    ctx.fill();

    // Dark hair back
    ctx.fillStyle = '#141720';
    ctx.beginPath();
    ctx.ellipse(2, -172 + breathe, 29, 31, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Face turned slightly toward Behula
    const faceGrad = ctx.createLinearGradient(-22, -195, 20, -140);
    faceGrad.addColorStop(0, '#d89d76');
    faceGrad.addColorStop(1, '#a9714d');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.ellipse(-2, -168 + breathe, 23, 28, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Gentle eyes (opening smoothly during awakening)
    const eyeOpen = wakeProgress > 0.45 ? clamp01((wakeProgress - 0.45) * 2.2) : 0;
    ctx.strokeStyle = '#1a1210';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (eyeOpen < 0.25) {
      ctx.moveTo(-14, -170 + breathe);
      ctx.quadraticCurveTo(-9, -167 + breathe, -4, -170 + breathe);
    } else {
      ctx.ellipse(-9, -170 + breathe, 4.5, 2.2 * eyeOpen, 0, 0, Math.PI * 2);
    }
    ctx.stroke();

    // Soft loving smile
    ctx.strokeStyle = '#7e3f35';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-12, -153 + breathe);
    ctx.quadraticCurveTo(-6, -150 + breathe, 0, -152 + breathe);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // Lying Lakhindar (alive in Scene 01 bridal chamber, collapsing, or respectfully covered on raft)
  const isAliveBridal = lakhindarState === 'alive-bridal';
  const isCollapsing = lakhindarState === 'bitten-collapse';

  if (isAliveBridal || isCollapsing) {
    // Seated/reclining beside Behula on cushioned bridal bed/divan
    const lean = isCollapsing ? clamp01((state.t - 24.5) / 5.5) : 0;
    const breathe = Math.sin(time * 2.0) * 2 * (1 - lean);

    ctx.save();
    ctx.translate(585, 608);
    ctx.rotate(lerp(-0.08, 1.25, lean));

    drawGroundShadow(ctx, 0, 12, 85, 22, 0.45);

    // Cream silk panjabi & dhoti
    const panjabiGrad = ctx.createLinearGradient(-35, -130, 35, 10);
    panjabiGrad.addColorStop(0, '#f5e8cc');
    panjabiGrad.addColorStop(1, '#b6986d');
    ctx.fillStyle = panjabiGrad;
    ctx.beginPath();
    ctx.moveTo(-38, 10);
    ctx.quadraticCurveTo(-40, -76, -26, -122 + breathe);
    ctx.quadraticCurveTo(0, -135 + breathe, 28, -122 + breathe);
    ctx.quadraticCurveTo(40, -72, 36, 10);
    ctx.closePath();
    ctx.fill();
    strokeGoldBorder(ctx, 2.2, 0.8);

    // Wedding flower garland (mala)
    ctx.strokeStyle = '#f2c179';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-18, -120 + breathe);
    ctx.quadraticCurveTo(0, -68 + breathe, 18, -120 + breathe);
    ctx.stroke();
    ctx.strokeStyle = '#d9483b';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 7]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Head & traditional groom topor (subtle conical ivory-gold crown)
    ctx.fillStyle = '#c88e68';
    ctx.beginPath();
    ctx.ellipse(0, -164 + breathe, 23, 27, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = '#141722';
    ctx.beginPath();
    ctx.arc(4, -172 + breathe, 25, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();

    // Groom Topor
    ctx.fillStyle = '#f6ebd2';
    ctx.beginPath();
    ctx.moveTo(-22, -182 + breathe);
    ctx.lineTo(0, -236 + breathe);
    ctx.lineTo(22, -182 + breathe);
    ctx.closePath();
    ctx.fill();
    strokeGoldBorder(ctx, 2, 0.9);

    ctx.restore();
    return;
  }

  // Lifeless Lakhindar lying respectfully covered with traditional cream & gold-bordered cloth
  ctx.save();
  drawGroundShadow(ctx, 560, 636, 195, 28, 0.55);

  // Subtle pillow/cushion under head
  ctx.fillStyle = '#5c262b';
  ctx.beginPath();
  ctx.ellipse(715, 616, 42, 18, -0.08, 0, Math.PI * 2);
  ctx.fill();

  // Head & serene face resting peacefully
  ctx.fillStyle = '#151923';
  ctx.beginPath();
  ctx.ellipse(716, 594, 29, 25, 0.12, 0, Math.PI * 2);
  ctx.fill();

  const faceGrad = ctx.createLinearGradient(690, 574, 735, 615);
  faceGrad.addColorStop(0, '#c69373');
  faceGrad.addColorStop(1, '#8c6148');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(706, 596, 25, 22, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Closed eyes
  ctx.strokeStyle = '#251715';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(695, 593);
  ctx.quadraticCurveTo(702, 597, 709, 593);
  ctx.stroke();

  // Respectful shroud / embroidered cream-saffron cloth covering body from chest to feet
  const clothGrad = ctx.createLinearGradient(390, 565, 695, 642);
  clothGrad.addColorStop(0, '#d8c29a');
  clothGrad.addColorStop(0.5, '#cbb082');
  clothGrad.addColorStop(1, '#947a52');

  const windFlutter =
    behulaPose === 'storm-shield' ? Math.sin(time * 9) * 3.5 : Math.sin(time * 2.5) * 1.2;

  ctx.fillStyle = clothGrad;
  ctx.beginPath();
  ctx.moveTo(410, 628);
  ctx.quadraticCurveTo(435, 594 + windFlutter, 515, 588);
  ctx.quadraticCurveTo(595, 576 + windFlutter * 0.5, 678, 588);
  ctx.quadraticCurveTo(692, 608, 682, 628);
  ctx.quadraticCurveTo(545, 644, 410, 628);
  ctx.closePath();
  ctx.fill();

  // Gold & crimson traditional border along shroud edge
  ctx.strokeStyle = 'rgba(148, 34, 42, 0.85)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(416, 624);
  ctx.quadraticCurveTo(545, 638, 678, 623);
  ctx.stroke();
  strokeGoldBorder(ctx, 2.2, 0.9);

  // Respectful hand resting gently outside/on top of shroud (for Behula to hold!)
  ctx.fillStyle = '#ba8665';
  ctx.beginPath();
  ctx.ellipse(542, 608, 16, 9, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Scene rim light over the cloth
  if (palette.rimAlpha > 0.05) {
    ctx.strokeStyle = palette.rimColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(435, 598);
    ctx.quadraticCurveTo(570, 578, 675, 589);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws Behula — traditional Bengali woman in crimson-and-gold Benarasi saree,
 * long flowing dark hair, traditional Bengali jewelry (tikli, jhumka, haar, shankha-pola),
 * with expressive pose & cloth/hair physics driven by story state.
 */
function drawBehula(ctx, time, state, palette) {
  const { behulaPose, stormIntensity, lightningFlash } = state;

  const isStorm = behulaPose === 'storm-shield';
  const wind = isStorm ? 1.0 : behulaPose === 'raft-journey' ? 0.35 : 0.16;
  const breathe = Math.sin(time * (isStorm ? 4.2 : 2.1)) * (isStorm ? 3.2 : 2.0);

  // Position & posture targets by emotional beat
  let baseX = 438;
  let baseY = 612;
  let torsoLean = 0.04;
  let headTilt = 0.0;
  let headLookRight = 1; // 1 = looking toward Lakhindar/horizon, -1 = looking back
  let crying = false;

  switch (behulaPose) {
    case 'bridal-calm':
      baseX = 430;
      torsoLean = 0.05;
      headTilt = -0.06;
      break;
    case 'shock-strike':
      baseX = 448;
      torsoLean = 0.24;
      headTilt = 0.14;
      break;
    case 'grief-cradle':
      baseX = 468;
      torsoLean = 0.34;
      headTilt = 0.22;
      crying = true;
      break;
    case 'vow-riverbank':
      baseX = 455;
      torsoLean = 0.12;
      headTilt = -0.14;
      crying = true;
      break;
    case 'raft-journey':
      baseX = 445;
      torsoLean = 0.08;
      headTilt = -0.05;
      break;
    case 'tender-shield':
      baseX = 472;
      torsoLean = 0.28;
      headTilt = 0.15;
      break;
    case 'sacred-hold':
      baseX = 460;
      torsoLean = 0.22;
      headTilt = 0.1;
      break;
    case 'storm-shield':
      baseX = 480;
      torsoLean = 0.42;
      headTilt = 0.08;
      break;
    case 'horizon-hope':
      baseX = 446;
      torsoLean = -0.02;
      headTilt = -0.16;
      break;
    case 'celestial-pray':
      baseX = 448;
      torsoLean = 0.06;
      headTilt = -0.22;
      break;
    case 'awakening-joy':
      baseX = 468;
      torsoLean = 0.16;
      headTilt = -0.08;
      crying = true;
      break;
    case 'reunited-sail':
      baseX = 462;
      torsoLean = 0.1;
      headTilt = -0.05;
      break;
    default:
      break;
  }

  ctx.save();
  drawGroundShadow(ctx, baseX, 636, 78, 22, 0.5);

  // Flowing saree anchal (drape) behind her — dynamic wind waves!
  ctx.save();
  const anchalWave1 = Math.sin(time * (3.2 + wind * 7.5)) * (10 + wind * 32);
  const anchalWave2 = Math.cos(time * (4.1 + wind * 8.2)) * (14 + wind * 38);
  const anchalReach = 95 + wind * 135;

  const anchalGrad = ctx.createLinearGradient(baseX - anchalReach, 430, baseX + 20, 610);
  anchalGrad.addColorStop(0, '#5a1119');
  anchalGrad.addColorStop(0.55, '#8f1d28');
  anchalGrad.addColorStop(1, '#a92732');

  ctx.fillStyle = anchalGrad;
  ctx.beginPath();
  ctx.moveTo(baseX - 18, 468 + breathe);
  ctx.bezierCurveTo(
    baseX - anchalReach * 0.45,
    455 + anchalWave1,
    baseX - anchalReach * 0.85,
    492 + anchalWave2,
    baseX - anchalReach,
    538 + anchalWave1 * 0.7
  );
  ctx.bezierCurveTo(
    baseX - anchalReach * 0.72,
    562 + anchalWave2 * 0.6,
    baseX - anchalReach * 0.35,
    546 + anchalWave1 * 0.4,
    baseX - 12,
    542
  );
  ctx.closePath();
  ctx.fill();
  strokeGoldBorder(ctx, 2.8, 0.85);
  ctx.restore();

  // Long flowing dark hair behind shoulders (animated strands)
  ctx.save();
  const hairSway = Math.sin(time * (2.6 + wind * 7.0)) * (8 + wind * 28);
  const hairTailX = baseX - 58 - wind * 95;
  ctx.fillStyle = '#0e111a';
  ctx.beginPath();
  ctx.moveTo(baseX - 6, 418 + breathe);
  ctx.bezierCurveTo(
    baseX - 42,
    455 + hairSway * 0.5,
    hairTailX + 20,
    505 + hairSway,
    hairTailX,
    555 + hairSway * 0.8
  );
  ctx.bezierCurveTo(
    hairTailX + 34,
    560 + hairSway * 0.4,
    baseX - 18,
    525,
    baseX + 8,
    465 + breathe
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Seated lower saree skirt & pleats
  ctx.save();
  const skirtGrad = ctx.createLinearGradient(baseX - 70, 560, baseX + 70, 635);
  skirtGrad.addColorStop(0, '#6e141d');
  skirtGrad.addColorStop(0.5, '#9b222c');
  skirtGrad.addColorStop(1, '#581018');
  ctx.fillStyle = skirtGrad;
  ctx.beginPath();
  ctx.moveTo(baseX - 52, 622);
  ctx.quadraticCurveTo(baseX - 58, 568, baseX - 16, 542);
  ctx.lineTo(baseX + 34, 546);
  ctx.quadraticCurveTo(baseX + 74, 588, baseX + 66, 624);
  ctx.quadraticCurveTo(baseX + 4, 638, baseX - 52, 622);
  ctx.closePath();
  ctx.fill();
  strokeGoldBorder(ctx, 2.5, 0.85);

  // Subtle saree pleat folds
  ctx.strokeStyle = 'rgba(42, 6, 12, 0.45)';
  ctx.lineWidth = 2;
  for (let p = -1; p <= 2; p++) {
    ctx.beginPath();
    ctx.moveTo(baseX + p * 14, 556);
    ctx.quadraticCurveTo(baseX + p * 18, 594, baseX + p * 16 + 8, 624);
    ctx.stroke();
  }
  ctx.restore();

  // Torso, Arms & Head Pivot
  ctx.save();
  ctx.translate(baseX, 552);
  ctx.rotate(torsoLean);

  // Upper body / crimson blouse & saree drape across chest
  const blouseGrad = ctx.createLinearGradient(-25, -105, 30, 0);
  blouseGrad.addColorStop(0, '#9d212b');
  blouseGrad.addColorStop(0.7, '#75151e');
  blouseGrad.addColorStop(1, '#4c0d13');
  ctx.fillStyle = blouseGrad;
  ctx.beginPath();
  ctx.moveTo(-26, 4);
  ctx.quadraticCurveTo(-30, -56, -20, -96 + breathe);
  ctx.quadraticCurveTo(0, -106 + breathe, 22, -94 + breathe);
  ctx.quadraticCurveTo(30, -52, 26, 4);
  ctx.closePath();
  ctx.fill();

  // Diagonal Benarasi saree pallu across chest
  ctx.fillStyle = '#a82530';
  ctx.beginPath();
  ctx.moveTo(-20, -94 + breathe);
  ctx.quadraticCurveTo(4, -54 + breathe, 26, 0);
  ctx.lineTo(6, 4);
  ctx.quadraticCurveTo(-16, -42 + breathe, -26, -78 + breathe);
  ctx.closePath();
  ctx.fill();
  strokeGoldBorder(ctx, 2.2, 0.9);

  // Traditional gold necklace (Haar)
  ctx.strokeStyle = '#f2c874';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-12, -92 + breathe);
  ctx.quadraticCurveTo(2, -74 + breathe, 14, -90 + breathe);
  ctx.stroke();

  // Neck
  ctx.fillStyle = '#c88c69';
  ctx.beginPath();
  ctx.roundRect(-8, -118 + breathe, 16, 26, 6);
  ctx.fill();

  // Head & Face
  ctx.save();
  ctx.translate(0, -138 + breathe);
  ctx.rotate(headTilt);

  // Back hair bun (Khopa) adorned with jasmine flowers (Beli phool)
  ctx.fillStyle = '#0d1018';
  ctx.beginPath();
  ctx.arc(-18 * headLookRight, 2, 16, 0, Math.PI * 2);
  ctx.fill();

  // Jasmine garland around hair bun
  ctx.fillStyle = '#f9f2e1';
  for (let g = 0; g < 6; g++) {
    const ang = -1.1 + g * 0.44;
    ctx.beginPath();
    ctx.arc(-17 + Math.cos(ang) * 14, 2 + Math.sin(ang) * 14, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head silhouette & hair
  ctx.fillStyle = '#0f131d';
  ctx.beginPath();
  ctx.ellipse(-2, -4, 24, 27, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm Bengali skin tone face (3/4 profile facing right toward Lakhindar/horizon)
  const faceGrad = ctx.createLinearGradient(-14, -24, 22, 22);
  faceGrad.addColorStop(0, '#e0a57f');
  faceGrad.addColorStop(0.65, '#c78965');
  faceGrad.addColorStop(1, '#9d6447');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(4, 1, 20, 24, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Delicate nose bridge & chin silhouette on right
  ctx.fillStyle = '#d39570';
  ctx.beginPath();
  ctx.moveTo(20, -4);
  ctx.lineTo(25, 4);
  ctx.lineTo(20, 7);
  ctx.closePath();
  ctx.fill();

  // Hair sweep framing forehead
  ctx.fillStyle = '#111520';
  ctx.beginPath();
  ctx.moveTo(-22, -10);
  ctx.quadraticCurveTo(-4, -30, 18, -17);
  ctx.quadraticCurveTo(4, -14, -8, 4);
  ctx.quadraticCurveTo(-18, 12, -22, -10);
  ctx.fill();

  // Red Bindi & Sindoor
  ctx.fillStyle = '#c4212c';
  ctx.beginPath();
  ctx.arc(15, -9, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Gold Tikli on forehead
  ctx.fillStyle = '#f3cb77';
  ctx.beginPath();
  ctx.arc(12, -17, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Gold Jhumka earring swinging slightly with wind
  ctx.save();
  ctx.translate(-7, 11);
  ctx.rotate(Math.sin(time * 4) * (0.08 + wind * 0.25));
  ctx.fillStyle = '#eec26b';
  ctx.beginPath();
  ctx.arc(0, 3, 2.4, 0, Math.PI * 2);
  ctx.moveTo(-4, 11);
  ctx.lineTo(0, 5);
  ctx.lineTo(4, 11);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Expressive kohl-lined eye with natural blink
  const blinkPhase = (time * 0.35) % 1;
  const isBlinking = blinkPhase > 0.965;
  const eyeClosed = behulaPose === 'celestial-pray' || isBlinking;

  ctx.strokeStyle = '#160f12';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  if (eyeClosed) {
    ctx.moveTo(7, -3);
    ctx.quadraticCurveTo(13, 0, 18, -3);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#fbf7ef';
    ctx.beginPath();
    ctx.ellipse(12.5, -3, 5, 2.8, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e1416';
    ctx.beginPath();
    ctx.arc(13.5, -3, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Eye sparkle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(14.3, -3.8, 0.75, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrow expression (furrowed in grief/storm, calm in prayer/hope)
  ctx.strokeStyle = '#191214';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  const browTilt = isStorm || crying ? -2.2 : 0.8;
  ctx.moveTo(6, -8 - browTilt * 0.5);
  ctx.quadraticCurveTo(12, -10 + browTilt * 0.4, 19, -7.5);
  ctx.stroke();

  // Glistening tear drop when crying
  if (crying) {
    const tearY = ((time * 22) % 18);
    ctx.fillStyle = `rgba(185, 228, 255, ${1 - tearY / 18})`;
    ctx.beginPath();
    ctx.arc(13, 1 + tearY, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lips
  ctx.strokeStyle = '#8b2e35';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  if (behulaPose === 'shock-strike') {
    ctx.ellipse(16, 11, 2.5, 2.2, 0, 0, Math.PI * 2);
  } else {
    ctx.moveTo(12, 11);
    ctx.quadraticCurveTo(16, behulaPose === 'awakening-joy' || behulaPose === 'reunited-sail' ? 13 : 10, 20, 11);
  }
  ctx.stroke();

  // Scene rim light on face
  if (palette.rimAlpha > 0.05) {
    ctx.strokeStyle = palette.rimColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(4, 1, 20, -1.2, 0.9);
    ctx.stroke();
  }

  ctx.restore(); // end head

  // Articulated Arms & Hands (pose-driven!)
  ctx.save();
  ctx.strokeStyle = '#c98c68';
  ctx.lineWidth = 11.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  let elbowX = 24;
  let elbowY = -36 + breathe;
  let handX = 56;
  let handY = -18 + breathe;

  if (behulaPose === 'bridal-calm') {
    elbowX = 18;
    elbowY = -34 + breathe;
    handX = 34;
    handY = -10 + breathe;
  } else if (behulaPose === 'shock-strike') {
    elbowX = 22;
    elbowY = -58 + breathe;
    handX = 14;
    handY = -92 + breathe; // hand near mouth/heart in shock
  } else if (behulaPose === 'grief-cradle' || behulaPose === 'sacred-hold') {
    elbowX = 34;
    elbowY = -28 + breathe;
    handX = 68;
    handY = 18; // holding Lakhindar's hand
  } else if (behulaPose === 'tender-shield') {
    elbowX = 36;
    elbowY = -62 + breathe;
    handX = 72;
    handY = -54 + breathe; // shielding his face / gently touching cheek
  } else if (behulaPose === 'storm-shield') {
    elbowX = 40;
    elbowY = -44 + breathe;
    handX = 78;
    handY = -12 + breathe; // bracing saree over Lakhindar against storm
  } else if (behulaPose === 'celestial-pray') {
    elbowX = 26;
    elbowY = -48 + breathe;
    handX = 32;
    handY = -88 + breathe; // anjali folded prayer hands
  } else if (behulaPose === 'awakening-joy' || behulaPose === 'reunited-sail') {
    elbowX = 36;
    elbowY = -52 + breathe;
    handX = 74;
    handY = -62 + breathe; // embracing Lakhindar
  }

  // Sleeve
  ctx.strokeStyle = '#8b1b25';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(4, -84 + breathe);
  ctx.lineTo((4 + elbowX) * 0.5, (-84 + breathe + elbowY) * 0.5);
  ctx.stroke();

  // Forearm & Hand
  ctx.strokeStyle = '#c98c68';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo((4 + elbowX) * 0.5, (-84 + breathe + elbowY) * 0.5);
  ctx.lineTo(elbowX, elbowY);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  // Traditional Bengali Shankha (white) + Pola (red) + Gold bangles on wrist
  ctx.save();
  const ang = Math.atan2(handY - elbowY, handX - elbowX);
  ctx.translate(handX - Math.cos(ang) * 7, handY - Math.sin(ang) * 7);
  ctx.rotate(ang + Math.PI / 2);
  ctx.strokeStyle = '#f8f5ec';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.lineTo(5, 0);
  ctx.stroke();
  ctx.strokeStyle = '#c8202c';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-5, 3);
  ctx.lineTo(5, 3);
  ctx.stroke();
  ctx.strokeStyle = '#f0c365';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-5, -3);
  ctx.lineTo(5, -3);
  ctx.stroke();
  ctx.restore();

  // Hand palm
  ctx.fillStyle = '#cf9470';
  ctx.beginPath();
  ctx.arc(handX, handY, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // end arms
  ctx.restore(); // end torso pivot

  // Lightning illumination flash highlight
  if (lightningFlash > 0.08) {
    ctx.save();
    ctx.globalAlpha = lightningFlash * 0.32;
    ctx.fillStyle = '#d4ebff';
    ctx.beginPath();
    ctx.ellipse(baseX, 515, 95, 130, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Computes scene-coherent rim & ambient color palette for character rendering.
 */
function getCharacterPalette(state) {
  const { stormIntensity, lightningFlash, sunriseGlow, celestialGlow, dawnWarmth } = state;
  if (lightningFlash > 0.25) {
    return { rimColor: 'rgba(210, 236, 255, 0.9)', rimAlpha: 0.9 };
  }
  if (celestialGlow > 0.35) {
    return { rimColor: 'rgba(255, 224, 145, 0.85)', rimAlpha: 0.85 };
  }
  if (sunriseGlow > 0.3) {
    return { rimColor: 'rgba(248, 198, 120, 0.78)', rimAlpha: 0.78 };
  }
  if (stormIntensity > 0.3) {
    return { rimColor: 'rgba(130, 175, 215, 0.6)', rimAlpha: 0.6 };
  }
  if (dawnWarmth > 0.3) {
    return { rimColor: 'rgba(240, 205, 145, 0.65)', rimAlpha: 0.65 };
  }
  return { rimColor: 'rgba(165, 210, 245, 0.55)', rimAlpha: 0.55 };
}

/**
 * Main entry point: draws Behula, Lakhindar, and (in Scene 01) the Serpent
 * onto a transparent 1024x768 canvas each frame.
 */
export function renderCharactersToCanvas(ctx, width, height, time, storyState) {
  ctx.clearRect(0, 0, width, height);

  const palette = getCharacterPalette(storyState);

  // Subtle divine aura behind characters during celestial resolution
  if (storyState.celestialGlow > 0.05) {
    ctx.save();
    const aura = ctx.createRadialGradient(512, 480, 20, 512, 480, 320);
    aura.addColorStop(0, `rgba(255, 226, 150, ${storyState.celestialGlow * 0.42})`);
    aura.addColorStop(0.6, `rgba(245, 188, 95, ${storyState.celestialGlow * 0.16})`);
    aura.addColorStop(1, 'rgba(245, 188, 95, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Draw Lakhindar first (beside/behind Behula's reach), then Behula, then Serpent
  drawLakhindar(ctx, time, storyState, palette);
  drawBehula(ctx, time, storyState, palette);
  drawSerpent(ctx, time, storyState.snakeVisibility, storyState.snakeStrikeProgress, palette);
}
