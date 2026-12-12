import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * 3D Layered Environment:
 * - Painterly Ghibli-inspired matte paintings (Palace, River Horizon, Celestial Realm)
 * - Volumetric Moonlight / Rising Sunrise / Twinkling Starfield
 * - Ancient Banyan Trees ("Bot Gach") & distant Champaknagar villagers with lanterns
 * - Fireflies, Storm Clouds, Lightning, Slanted Rain, and Golden Celestial Light Rays
 */
export function AtmosphericEnvironment({ storyRef }) {
  const [palaceTex, riverTex, celestialTex] = useTexture([
    '/art/palace-night.jpg',
    '/art/river-horizon.jpg',
    '/art/celestial-realm.jpg',
  ]);

  // Ensure crisp sRGB colors on matte textures
  useMemo(() => {
    [palaceTex, riverTex, celestialTex].forEach((t) => {
      if (t) t.colorSpace = THREE.SRGBColorSpace;
    });
  }, [palaceTex, riverTex, celestialTex]);

  const palaceMatRef = useRef();
  const riverMatRef = useRef();
  const celestialMatRef = useRef();
  const moonRef = useRef();
  const sunRef = useRef();
  const banyanGroupRef = useRef();
  const villagersGroupRef = useRef();
  const stormCloudsRef = useRef();
  const celestialRaysRef = useRef();
  const birdsGroupRef = useRef();

  const ambientRef = useRef();
  const dirLightRef = useRef();
  const lightningLightRef = useRef();

  // Firefly particles
  const fireflyCount = 170;
  const fireflyRef = useRef();
  const fireflyData = useMemo(() => {
    const positions = new Float32Array(fireflyCount * 3);
    const seeds = new Float32Array(fireflyCount);
    for (let i = 0; i < fireflyCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = 0.25 + Math.random() * 4.5;
      positions[i * 3 + 2] = -14 + Math.random() * 20;
      seeds[i] = Math.random() * 100;
    }
    return { positions, seeds };
  }, []);

  // Starfield particles
  const starCount = 1100;
  const starsRef = useRef();
  const starPositions = useMemo(() => {
    const arr = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 95;
      arr[i * 3 + 1] = 4.0 + Math.random() * 34;
      arr[i * 3 + 2] = -36 - Math.random() * 18;
    }
    return arr;
  }, []);

  // Slanted Monsoon Rain streaks
  const rainCount = 900;
  const rainRef = useRef();
  const rainSeeds = useMemo(() => {
    const pos = new Float32Array(rainCount * 6); // 2 vertices per streak
    const vel = new Float32Array(rainCount);
    for (let i = 0; i < rainCount; i++) {
      const x = (Math.random() - 0.5) * 28;
      const y = Math.random() * 16;
      const z = -10 + Math.random() * 18;
      pos[i * 6] = x;
      pos[i * 6 + 1] = y;
      pos[i * 6 + 2] = z;
      pos[i * 6 + 3] = x - 0.22;
      pos[i * 6 + 4] = y - 0.65;
      pos[i * 6 + 5] = z;
      vel[i] = 14 + Math.random() * 10;
    }
    return { pos, vel };
  }, []);

  // Banyan trees positioned along riverbanks
  const banyanSpecs = useMemo(
    () => [
      { x: -7.5, z: -12, scale: 1.35 },
      { x: 8.2, z: -18, scale: 1.5 },
      { x: -8.8, z: -28, scale: 1.4 },
      { x: 7.4, z: -34, scale: 1.25 },
    ],
    []
  );

  useFrame((state, delta) => {
    const s = storyRef.current;
    if (!s) return;
    const elapsed = state.clock.elapsedTime;

    // Matte backdrop opacities & subtle sky tinting
    if (palaceMatRef.current) {
      palaceMatRef.current.opacity = s.palaceOpacity * s.masterVisibility;
    }
    if (riverMatRef.current) {
      riverMatRef.current.opacity =
        s.riverHorizonOpacity * (1 - s.starryNightGlow * 0.55) * s.masterVisibility;
      // Darken river horizon matte in storm, warm in sunrise
      const stormDark = 1 - s.stormIntensity * 0.65 + s.lightningFlash * 0.5;
      riverMatRef.current.color.setRGB(
        stormDark * (1 + s.sunriseGlow * 0.35),
        stormDark * (1 + s.sunriseGlow * 0.15),
        stormDark * (1 + s.stormIntensity * 0.15)
      );
    }
    if (celestialMatRef.current) {
      celestialMatRef.current.opacity = s.celestialOpacity * s.masterVisibility;
    }

    // Moon & Rising Sun
    if (moonRef.current) {
      const moonVis = (1 - s.stormIntensity * 0.85) * (1 - s.sunriseGlow) * (1 - s.celestialGlow);
      moonRef.current.visible = moonVis > 0.04;
      moonRef.current.scale.setScalar(0.9 + Math.sin(elapsed * 0.8) * 0.03);
    }
    if (sunRef.current) {
      const sunVis = Math.max(s.sunriseGlow, s.celestialGlow * 0.85);
      sunRef.current.visible = sunVis > 0.04;
      sunRef.current.position.y = 2.2 + sunVis * 3.8;
      sunRef.current.scale.setScalar(1.2 + sunVis * 0.7);
    }

    // Starfield visibility
    if (starsRef.current) {
      const starVis =
        Math.max(0.28 * (1 - s.stormIntensity) * (1 - s.sunriseGlow), s.starryNightGlow) *
        s.masterVisibility;
      starsRef.current.material.opacity = starVis;
      starsRef.current.rotation.z = elapsed * 0.004;
    }

    // Fireflies drift
    if (fireflyRef.current) {
      const posAttr = fireflyRef.current.geometry.attributes.position;
      for (let i = 0; i < fireflyCount; i++) {
        const seed = fireflyData.seeds[i];
        posAttr.array[i * 3] += Math.sin(elapsed * 0.7 + seed) * delta * 0.28;
        posAttr.array[i * 3 + 1] += Math.cos(elapsed * 1.1 + seed) * delta * 0.18;
      }
      posAttr.needsUpdate = true;
      fireflyRef.current.material.opacity = s.fireflyIntensity * 0.85 * s.masterVisibility;
    }

    // Banyan trees drifting smoothly past during Scene 05
    if (banyanGroupRef.current) {
      banyanGroupRef.current.visible = s.banyanWeight > 0.02;
      banyanGroupRef.current.position.z = ((elapsed * 1.6) % 24) - 6;
      banyanGroupRef.current.children.forEach((tree) => {
        tree.scale.y = s.banyanWeight * 1.3;
      });
    }

    // Villagers watching from Champaknagar riverbank in Scene 02-03
    if (villagersGroupRef.current) {
      villagersGroupRef.current.visible = s.villagersWeight > 0.02;
      villagersGroupRef.current.position.z = -7 - (1 - s.villagersWeight) * 8;
    }

    // Storm clouds & rain
    if (stormCloudsRef.current) {
      stormCloudsRef.current.visible = s.stormIntensity > 0.03;
      stormCloudsRef.current.position.x = Math.sin(elapsed * 0.35) * 1.6;
    }

    if (rainRef.current) {
      rainRef.current.visible = s.rainIntensity > 0.03;
      if (s.rainIntensity > 0.03) {
        const pos = rainRef.current.geometry.attributes.position;
        for (let i = 0; i < rainCount; i++) {
          const speed = rainSeeds.vel[i] * (0.7 + s.stormIntensity * 0.7);
          let y = pos.array[i * 6 + 1] - speed * delta;
          let x = pos.array[i * 6] - speed * 0.25 * delta;
          if (y < 0) {
            y = 14 + Math.random() * 4;
            x = (Math.random() - 0.5) * 28;
          }
          pos.array[i * 6] = x;
          pos.array[i * 6 + 1] = y;
          pos.array[i * 6 + 3] = x - 0.22;
          pos.array[i * 6 + 4] = y - 0.7;
        }
        pos.needsUpdate = true;
        rainRef.current.material.opacity =
          s.rainIntensity * (0.38 + s.lightningFlash * 0.45) * s.masterVisibility;
      }
    }

    // Celestial golden rays
    if (celestialRaysRef.current) {
      celestialRaysRef.current.visible = s.celestialGlow > 0.03;
      celestialRaysRef.current.rotation.z = Math.sin(elapsed * 0.3) * 0.06;
    }

    // Birds gliding in dawn/banyan/sunrise scenes
    if (birdsGroupRef.current) {
      const birdVis = Math.max(s.dawnWarmth, s.banyanWeight, s.sunriseGlow);
      birdsGroupRef.current.visible = birdVis > 0.1;
      birdsGroupRef.current.position.x = ((elapsed * 1.4) % 24) - 12;
      birdsGroupRef.current.children.forEach((b, idx) => {
        b.rotation.z = Math.sin(elapsed * 5.5 + idx) * 0.25;
      });
    }

    // Dynamic Scene Lighting
    if (ambientRef.current) {
      ambientRef.current.intensity =
        (0.45 + s.dawnWarmth * 0.25 + s.sunriseGlow * 0.4 + s.celestialGlow * 0.55) *
        s.masterVisibility;
    }
    if (dirLightRef.current) {
      dirLightRef.current.intensity =
        (0.85 + s.sunriseGlow * 0.9 + s.celestialGlow * 1.1 - s.stormIntensity * 0.35) *
        s.masterVisibility;
      if (s.sunriseGlow > 0.25 || s.celestialGlow > 0.25) {
        dirLightRef.current.color.set('#ffd58a');
      } else if (s.stormIntensity > 0.3) {
        dirLightRef.current.color.set('#6f96c4');
      } else {
        dirLightRef.current.color.set('#a7cbff');
      }
    }
    if (lightningLightRef.current) {
      lightningLightRef.current.intensity = s.lightningFlash * 7.5 * s.masterVisibility;
    }
  });

  return (
    <group>
      <ambientLight ref={ambientRef} color="#6d8ab8" intensity={0.5} />
      <directionalLight ref={dirLightRef} position={[4, 9, -8]} color="#a7cbff" intensity={0.9} />
      <directionalLight ref={lightningLightRef} position={[-6, 12, -10]} color="#d8edff" intensity={0} />

      {/* Backdrop Matte 1: Champaknagar Moonlit Palace (Scenes 01-02) */}
      <mesh position={[0, 5.2, -18]}>
        <planeGeometry args={[34, 19.1]} />
        <meshBasicMaterial ref={palaceMatRef} map={palaceTex} transparent depthWrite={false} />
      </mesh>

      {/* Backdrop Matte 2: Ancient Bengal River Horizon (Scenes 03-07 & 09) */}
      <mesh position={[0, 6.2, -26]}>
        <planeGeometry args={[52, 29.2]} />
        <meshBasicMaterial ref={riverMatRef} map={riverTex} transparent depthWrite={false} />
      </mesh>

      {/* Backdrop Matte 3: Celestial Mythological Realm (Scene 08) */}
      <mesh position={[0, 5.8, -22]}>
        <planeGeometry args={[44, 24.7]} />
        <meshBasicMaterial ref={celestialMatRef} map={celestialTex} transparent depthWrite={false} />
      </mesh>

      {/* Glowing Full Moon */}
      <group ref={moonRef} position={[-4.5, 8.8, -24]}>
        <mesh>
          <circleGeometry args={[1.05, 32]} />
          <meshBasicMaterial color="#eff6ff" />
        </mesh>
        <mesh position={[0, 0, -0.05]}>
          <circleGeometry args={[2.3, 32]} />
          <meshBasicMaterial color="#7aa8e8" transparent opacity={0.18} />
        </mesh>
      </group>

      {/* Golden Rising Sun */}
      <group ref={sunRef} position={[0, 3.0, -23]} visible={false}>
        <mesh>
          <circleGeometry args={[1.45, 32]} />
          <meshBasicMaterial color="#ffe49e" />
        </mesh>
        <mesh position={[0, 0, -0.05]}>
          <circleGeometry args={[3.4, 32]} />
          <meshBasicMaterial color="#f5a849" transparent opacity={0.22} />
        </mesh>
      </group>

      {/* Celestial Golden Light Shafts (Scene 08) */}
      <group ref={celestialRaysRef} position={[0, 6.5, -2]} visible={false}>
        {[-1.4, 0, 1.4].map((rx, idx) => (
          <mesh key={idx} position={[rx, 0, -1]} rotation={[0, 0, rx * 0.14]}>
            <coneGeometry args={[1.9, 12, 16, 1, true]} />
            <meshBasicMaterial
              color="#ffe094"
              transparent
              opacity={0.14}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Starry Night Sky Particles */}
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={starCount}
            array={starPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#fff4d6"
          size={0.14}
          transparent
          opacity={0.35}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Distant Villagers with Warm Lanterns on Champaknagar Ghat (Scene 03) */}
      <group ref={villagersGroupRef} position={[-4.5, 0.35, -8]} visible={false}>
        {[-2.2, -1.5, -0.8, 0.2, 1.0].map((vx, i) => (
          <group key={i} position={[vx, 0, (i % 2) * 0.35]}>
            <mesh position={[0, 0.38, 0]}>
              <capsuleGeometry args={[0.11, 0.52, 4, 8]} />
              <meshStandardMaterial color="#181f2c" roughness={0.9} />
            </mesh>
            {i % 2 === 0 && (
              <mesh position={[0.16, 0.42, 0.1]}>
                <sphereGeometry args={[0.045, 8, 8]} />
                <meshBasicMaterial color="#ffca68" />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* Ancient Banyan Trees ("Bot Gach") along Riverbanks (Scene 05) */}
      <group ref={banyanGroupRef} visible={false}>
        {banyanSpecs.map((b, idx) => (
          <group key={idx} position={[b.x, 0, b.z]} scale={[b.scale, b.scale, b.scale]}>
            {/* Trunk */}
            <mesh position={[0, 1.8, 0]}>
              <cylinderGeometry args={[0.35, 0.65, 3.6, 8]} />
              <meshStandardMaterial color="#231c18" roughness={0.95} />
            </mesh>
            {/* Layered Canopy */}
            <mesh position={[0, 3.9, 0]}>
              <sphereGeometry args={[2.4, 12, 10]} />
              <meshStandardMaterial color="#122723" roughness={0.92} />
            </mesh>
            <mesh position={[-1.4, 3.4, 0.4]}>
              <sphereGeometry args={[1.6, 10, 8]} />
              <meshStandardMaterial color="#152e28" roughness={0.92} />
            </mesh>
            <mesh position={[1.4, 3.3, -0.3]}>
              <sphereGeometry args={[1.7, 10, 8]} />
              <meshStandardMaterial color="#10221e" roughness={0.92} />
            </mesh>
            {/* Hanging Aerial Roots (Jhuri) */}
            {[-1.1, -0.4, 0.5, 1.2].map((rx, rIdx) => (
              <mesh key={rIdx} position={[rx, 2.0, 0.35]}>
                <cylinderGeometry args={[0.03, 0.02, 3.0, 5]} />
                <meshStandardMaterial color="#2c241d" roughness={0.95} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Storm Cloud Banks (Scene 06) */}
      <group ref={stormCloudsRef} position={[0, 7.6, -12]} visible={false}>
        {[-7, -3.5, 0, 3.5, 7].map((cx, i) => (
          <mesh key={i} position={[cx, (i % 2) * 0.7, -i * 0.6]}>
            <sphereGeometry args={[3.2, 12, 10]} />
            <meshStandardMaterial color="#111927" roughness={1} transparent opacity={0.9} />
          </mesh>
        ))}
      </group>

      {/* Flying Birds Silhouettes */}
      <group ref={birdsGroupRef} position={[0, 5.2, -11]} visible={false}>
        {[-1.5, -0.6, 0.3, 1.2].map((bx, i) => (
          <mesh key={i} position={[bx, Math.sin(i) * 0.45, -i * 0.5]}>
            <boxGeometry args={[0.38, 0.03, 0.08]} />
            <meshBasicMaterial color="#131924" />
          </mesh>
        ))}
      </group>

      {/* Floating Fireflies */}
      <points ref={fireflyRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={fireflyCount}
            array={fireflyData.positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#ffe38c"
          size={0.11}
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Monsoon Rain Streaks */}
      <lineSegments ref={rainRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={rainCount * 2}
            array={rainSeeds.pos}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#b9d8ff" transparent opacity={0.45} depthWrite={false} />
      </lineSegments>
    </group>
  );
}
