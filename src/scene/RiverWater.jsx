import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Shared wave height function so the wooden raft pitches accurately with the 3D water shader.
 */
export function sampleRiverWave(x, z, time, storm) {
  const amp = 0.045 + storm * 0.28;
  const speed = 1.15 + storm * 1.4;
  const w1 = Math.sin(x * 0.42 + time * speed) * Math.cos(z * 0.35 + time * speed * 0.8);
  const w2 = Math.sin(x * 0.85 - z * 0.6 + time * speed * 1.35) * 0.45;
  return (w1 + w2) * amp;
}

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uStorm;
  uniform float uDrift;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float amp = 0.045 + uStorm * 0.28;
    float speed = 1.15 + uStorm * 1.4;
    float flowZ = pos.y + uDrift;

    float w1 = sin(pos.x * 0.42 + uTime * speed) * cos(flowZ * 0.35 + uTime * speed * 0.8);
    float w2 = sin(pos.x * 0.85 - flowZ * 0.6 + uTime * speed * 1.35) * 0.45;
    float w3 = sin(pos.x * 1.9 + flowZ * 1.7 - uTime * (2.4 + uStorm * 2.0)) * 0.16;

    float elev = (w1 + w2 + w3) * amp;
    pos.z += elev;
    vElevation = elev;

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uStorm;
  uniform float uLightning;
  uniform float uSunrise;
  uniform float uCelestial;
  uniform float uDawn;
  uniform float uDrift;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 flowUv = vec2(vWorldPos.x * 0.18, vWorldPos.z * 0.18 - uDrift * 0.12);
    float r1 = noise(flowUv * 2.8 + vec2(uTime * 0.25, uTime * 0.35));
    float r2 = noise(flowUv * 5.6 - vec2(uTime * 0.4, uTime * 0.22));
    float ripple = (r1 * 0.6 + r2 * 0.4);

    // Base deep indigo/teal river palette
    vec3 nightDeep = vec3(0.015, 0.055, 0.105);
    vec3 nightShallow = vec3(0.04, 0.15, 0.21);
    vec3 stormColor = vec3(0.025, 0.06, 0.095);
    vec3 dawnColor = vec3(0.08, 0.19, 0.24);
    vec3 sunriseGold = vec3(0.32, 0.21, 0.13);
    vec3 celestialAmber = vec3(0.35, 0.26, 0.16);

    vec3 waterBase = mix(nightDeep, nightShallow, clamp(ripple * 0.9 + vElevation * 2.5, 0.0, 1.0));
    waterBase = mix(waterBase, dawnColor, uDawn * 0.65);
    waterBase = mix(waterBase, stormColor, uStorm * 0.75);
    waterBase = mix(waterBase, sunriseGold, uSunrise * 0.55);
    waterBase = mix(waterBase, celestialAmber, uCelestial * 0.6);

    // Moon / Sunrise shimmer corridor down center of the river
    float centerBand = exp(-abs(vWorldPos.x) * 0.19);
    float shimmer = smoothstep(0.56, 0.92, ripple + vElevation * 1.4) * centerBand;

    vec3 moonSpec = vec3(0.62, 0.80, 0.96);
    vec3 sunSpec = vec3(1.0, 0.78, 0.42);
    vec3 specColor = mix(moonSpec, sunSpec, clamp(uSunrise + uCelestial + uDawn * 0.4, 0.0, 1.0));

    vec3 finalColor = waterBase + specColor * shimmer * (0.42 + uSunrise * 0.55 - uStorm * 0.28);

    // Storm whitecaps & lightning reflection
    float foam = smoothstep(0.16, 0.32, vElevation) * uStorm * 0.5;
    finalColor += vec3(0.65, 0.80, 0.92) * foam;
    finalColor += vec3(0.75, 0.88, 1.0) * uLightning * (0.35 + ripple * 0.55);

    // Distance fade into horizon mist
    float dist = length(vWorldPos.xz);
    float horizonFade = smoothstep(14.0, 58.0, dist);
    vec3 mistCol = mix(vec3(0.03, 0.07, 0.14), vec3(0.42, 0.30, 0.19), clamp(uSunrise + uCelestial, 0.0, 1.0));
    mistCol = mix(mistCol, vec3(0.05, 0.08, 0.12), uStorm);
    finalColor = mix(finalColor, mistCol, horizonFade * 0.85);

    gl_FragColor = vec4(finalColor, 0.96);
  }
`;

export function RiverWater({ storyRef }) {
  const matRef = useRef();
  const driftAccumRef = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uStorm: { value: 0 },
      uLightning: { value: 0 },
      uSunrise: { value: 0 },
      uCelestial: { value: 0 },
      uDawn: { value: 0 },
      uDrift: { value: 0 },
    }),
    []
  );

  useFrame((state, delta) => {
    const s = storyRef.current;
    if (!matRef.current || !s) return;
    driftAccumRef.current += delta * s.raftDriftSpeed * 2.2;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    matRef.current.uniforms.uStorm.value = s.stormIntensity;
    matRef.current.uniforms.uLightning.value = s.lightningFlash;
    matRef.current.uniforms.uSunrise.value = s.sunriseGlow;
    matRef.current.uniforms.uCelestial.value = s.celestialGlow;
    matRef.current.uniforms.uDawn.value = s.dawnWarmth;
    matRef.current.uniforms.uDrift.value = driftAccumRef.current;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} receiveShadow>
      <planeGeometry args={[120, 120, 140, 140]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
      />
    </mesh>
  );
}
