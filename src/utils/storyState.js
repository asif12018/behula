import timelineData from '../data/timeline.json';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * clamp01(t);
const lerpVec3 = (a, b, t) => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

const LIGHTNING_CUES = [162.5, 168.4, 176.2, 180.5, 188.0, 192.0, 195.8, 202.0];

/**
 * Computes continuous interpolated cinematic state, lighting, camera targets,
 * and character expressions for any playback timestamp `t` (0..272s).
 */
export function getStoryState(t, audioEnergy = 0) {
  const scenes = timelineData.scenes;
  let activeScene = scenes[scenes.length - 1];
  for (let i = 0; i < scenes.length; i++) {
    if (t >= scenes[i].startTime && t < scenes[i].endTime) {
      activeScene = scenes[i];
      break;
    }
  }

  const sceneSpan = Math.max(0.1, activeScene.endTime - activeScene.startTime);
  const sceneProgress = clamp01((t - activeScene.startTime) / sceneSpan);

  // Active lyric & neighboring context
  let activeLyric = null;
  for (let i = 0; i < timelineData.lyrics.length; i++) {
    const l = timelineData.lyrics[i];
    if (t >= l.startTime && t <= l.endTime) {
      activeLyric = l;
      break;
    }
  }

  // Opening darkness reveal & final fade out
  const introReveal = smoothstep(0.4, 5.5, t);
  const outroFadeOut = 1 - smoothstep(268.0, 271.8, t);
  const masterVisibility = introReveal * outroFadeOut;

  // Environmental matte weights
  const palaceOpacity = 1 - smoothstep(45.5, 53.5, t);
  const riverHorizonOpacity =
    smoothstep(48.0, 54.0, t) * (1 - smoothstep(227.5, 232.0, t)) +
    smoothstep(242.0, 247.0, t) * 0.9;
  const celestialOpacity =
    smoothstep(226.5, 231.5, t) * (1 - smoothstep(242.5, 248.0, t));

  // Weather & atmospheric curves
  const stormBuildup = smoothstep(140.0, 165.0, t);
  const stormPeak = smoothstep(160.0, 174.0, t);
  const stormSubside = 1 - smoothstep(204.5, 216.0, t);
  const stormIntensity = clamp01(stormBuildup * 0.45 + stormPeak * 0.55) * stormSubside;

  const rainIntensity = smoothstep(155.0, 168.0, t) * (1 - smoothstep(204.0, 213.0, t));
  const banyanWeight = smoothstep(120.5, 125.0, t) * (1 - smoothstep(137.0, 142.0, t));
  const villagersWeight = smoothstep(49.0, 53.5, t) * (1 - smoothstep(76.0, 92.0, t));
  const dawnWarmth = smoothstep(105.0, 114.0, t) * (1 - smoothstep(138.0, 146.0, t));
  const sunriseGlow = smoothstep(206.0, 217.0, t) * (1 - smoothstep(228.0, 234.0, t));
  const celestialGlow = smoothstep(227.0, 233.0, t) * (1 - smoothstep(243.0, 248.0, t));
  const starryNightGlow = smoothstep(250.0, 263.0, t);

  // Lightning pulses synced with musical cues + energy spikes during storm
  let lightningFlash = 0;
  for (let i = 0; i < LIGHTNING_CUES.length; i++) {
    const dt = t - LIGHTNING_CUES[i];
    if (dt >= 0 && dt < 0.95) {
      const mainBolt = Math.exp(-dt * 8.5);
      const flicker = dt > 0.14 && dt < 0.42 ? Math.exp(-(dt - 0.18) * 14) * 0.7 : 0;
      lightningFlash = Math.max(lightningFlash, mainBolt + flicker);
    }
  }
  if (stormIntensity > 0.65 && audioEnergy > 0.72) {
    lightningFlash = Math.max(lightningFlash, (audioEnergy - 0.65) * 1.4);
  }
  lightningFlash = clamp01(lightningFlash);

  // Fireflies appear in calm moonlit & banyan & starry scenes, scatter in storm
  const fireflyIntensity =
    clamp01(
      smoothstep(4.0, 12.0, t) * (1 - stormIntensity * 0.95) * (1 - celestialGlow * 0.7)
    );

  // Snake animation window in Scene 01 (14s -> 30s)
  const snakeVisibility = smoothstep(13.5, 16.5, t) * (1 - smoothstep(29.0, 32.5, t));
  const snakeStrikeProgress = smoothstep(15.0, 25.2, t);

  // Raft presence (appears at riverbank 48s, floats smoothly from 53s onward)
  const raftVisibility = smoothstep(47.0, 51.5, t) * (1 - celestialGlow * 0.85);
  const raftDriftSpeed =
    t < 52.8 ? 0.0 : lerp(0.4, 1.35, stormIntensity) * (1 - celestialGlow * 0.7);

  // Character emotional states
  let behulaPose = 'bridal-calm';
  if (t >= 23.0 && t < 31.2) behulaPose = 'shock-strike';
  else if (t >= 31.2 && t < 46.5) behulaPose = 'grief-cradle';
  else if (t >= 46.5 && t < 53.0) behulaPose = 'vow-riverbank';
  else if (t >= 53.0 && t < 106.8) behulaPose = 'raft-journey';
  else if (t >= 106.8 && t < 122.4) behulaPose = 'tender-shield';
  else if (t >= 122.4 && t < 145.0) behulaPose = 'sacred-hold';
  else if (t >= 145.0 && t < 205.2) behulaPose = 'storm-shield';
  else if (t >= 205.2 && t < 228.5) behulaPose = 'horizon-hope';
  else if (t >= 228.5 && t < 235.5) behulaPose = 'celestial-pray';
  else if (t >= 235.5 && t < 243.5) behulaPose = 'awakening-joy';
  else if (t >= 243.5) behulaPose = 'reunited-sail';

  let lakhindarState = 'alive-bridal';
  if (t >= 24.5 && t < 30.5) lakhindarState = 'bitten-collapse';
  else if (t >= 30.5 && t < 234.5) lakhindarState = 'lifeless-covered';
  else if (t >= 234.5 && t < 242.5) lakhindarState = 'awakening';
  else if (t >= 242.5) lakhindarState = 'alive-reunited';

  // Camera choreography keyframes [position, lookAt, fov]
  const camKeyframes = [
    { t: 0, pos: [0, 2.5, 9.2], look: [0, 1.4, -2.0], fov: 44 },
    { t: 22, pos: [0.3, 1.8, 5.0], look: [0, 1.35, 0], fov: 40 },
    { t: 31, pos: [-0.9, 1.55, 3.6], look: [0, 1.15, 0], fov: 36 },
    { t: 48, pos: [1.3, 1.75, 5.2], look: [0, 1.1, 0], fov: 42 },
    // Scene 03: Push off behind raft, then sweep into wide aerial river shot
    { t: 54, pos: [1.5, 2.1, 6.2], look: [0, 1.1, -0.5], fov: 44 },
    { t: 75, pos: [-3.2, 3.8, 8.2], look: [0, 0.9, -1.0], fov: 46 },
    { t: 92, pos: [5.5, 6.4, 11.2], look: [0, 0.7, -2.0], fov: 48 },
    { t: 106, pos: [-4.2, 2.1, 4.6], look: [0, 1.15, 0], fov: 40 },
    // Scene 04: Side tracking along lonely river
    { t: 118, pos: [-3.0, 1.65, 3.3], look: [0.1, 1.25, 0], fov: 37 },
    // Scene 05: Banyan shelter close pan
    { t: 132, pos: [2.4, 1.85, 3.8], look: [0, 1.2, 0], fov: 38 },
    // Scene 06: Great storm dynamic rolling camera
    { t: 155, pos: [-2.2, 1.7, 5.2], look: [0, 1.1, 0], fov: 46 },
    { t: 178, pos: [2.6, 1.45, 4.4], look: [0, 1.1, 0], fov: 48 },
    { t: 196, pos: [-2.4, 1.5, 4.0], look: [0, 1.15, 0], fov: 46 },
    // Scene 07: Golden sunrise wide-angle
    { t: 215, pos: [4.8, 3.0, 8.8], look: [0, 1.1, -2.5], fov: 46 },
    // Scene 08: Celestial resolution ascending dolly
    { t: 231, pos: [0.4, 1.85, 5.4], look: [0, 1.5, -1.0], fov: 42 },
    { t: 240, pos: [0.0, 1.7, 3.4], look: [0, 1.35, 0], fov: 38 },
    // Scene 09: Reunited pull-away into vast starry night river
    { t: 247, pos: [0.8, 1.9, 4.6], look: [0, 1.15, 0], fov: 42 },
    { t: 266, pos: [0.0, 5.8, 15.5], look: [0, 1.4, -4.0], fov: 48 },
    { t: 272, pos: [0.0, 7.2, 19.0], look: [0, 1.8, -6.0], fov: 50 },
  ];

  let k0 = camKeyframes[0];
  let k1 = camKeyframes[camKeyframes.length - 1];
  for (let i = 0; i < camKeyframes.length - 1; i++) {
    if (t >= camKeyframes[i].t && t <= camKeyframes[i + 1].t) {
      k0 = camKeyframes[i];
      k1 = camKeyframes[i + 1];
      break;
    }
  }
  const kfSpan = Math.max(0.01, k1.t - k0.t);
  const kt = smoothstep(0, 1, (t - k0.t) / kfSpan);
  const cameraPos = lerpVec3(k0.pos, k1.pos, kt);
  const cameraLookAt = lerpVec3(k0.look, k1.look, kt);
  const cameraFov = lerp(k0.fov, k1.fov, kt);

  // Close-up emotional portrait windows (overlaid seamlessly with soft cinema DOF)
  let closeupMode = 'none';
  let closeupWeight = 0;
  if (t >= 31.5 && t < 44.5) {
    closeupMode = 'grief-tears';
    closeupWeight = smoothstep(31.5, 33.2, t) * (1 - smoothstep(42.5, 44.5, t));
  } else if (t >= 111.0 && t < 121.5) {
    closeupMode = 'tender-face';
    closeupWeight = smoothstep(111.0, 112.8, t) * (1 - smoothstep(119.5, 121.5, t));
  } else if (t >= 129.0 && t < 137.0) {
    closeupMode = 'holding-hand';
    closeupWeight = smoothstep(129.0, 130.6, t) * (1 - smoothstep(135.2, 137.0, t));
  } else if (t >= 182.0 && t < 194.5) {
    closeupMode = 'storm-resolve';
    closeupWeight = smoothstep(182.0, 183.8, t) * (1 - smoothstep(192.5, 194.5, t));
  } else if (t >= 235.2 && t < 243.2) {
    closeupMode = 'celestial-awakening';
    closeupWeight = smoothstep(235.2, 237.0, t) * (1 - smoothstep(241.5, 243.2, t));
  }

  // Final title & subtitle reveal
  const finaleTitleOpacity = smoothstep(257.5, 262.0, t) * (1 - smoothstep(268.5, 271.8, t));

  return {
    t,
    activeScene,
    sceneProgress,
    activeLyric,
    masterVisibility,
    palaceOpacity,
    riverHorizonOpacity,
    celestialOpacity,
    stormIntensity,
    rainIntensity,
    banyanWeight,
    villagersWeight,
    dawnWarmth,
    sunriseGlow,
    celestialGlow,
    starryNightGlow,
    lightningFlash,
    fireflyIntensity,
    snakeVisibility,
    snakeStrikeProgress,
    raftVisibility,
    raftDriftSpeed,
    behulaPose,
    lakhindarState,
    cameraPos,
    cameraLookAt,
    cameraFov,
    closeupMode,
    closeupWeight,
    finaleTitleOpacity,
  };
}
