import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { renderCharactersToCanvas } from '../characters/drawCharacters';
import { sampleRiverWave } from './RiverWater';

/**
 * 3D Wooden Raft ("Bhela") + Bridal Chamber transition dais + live 1024x768
 * animated Behula, Lakhindar & Serpent CanvasTexture anchored in 3D space.
 */
export function WoodenRaft({ storyRef }) {
  const groupRef = useRef();
  const lampLightRef = useRef();
  const charPlaneRef = useRef();
  const chamberRef = useRef();
  const raftMeshGroupRef = useRef();

  // Offscreen high-res canvas for crisp 60fps skeletal/painterly character animation
  const { canvas, ctx, texture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 768;
    const context = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { canvas: c, ctx: context, texture: tex };
  }, []);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  // Raft log positions (7 traditional lashed banana/bamboo/wood logs)
  const logOffsets = useMemo(() => [-0.84, -0.56, -0.28, 0, 0.28, 0.56, 0.84], []);

  useFrame((state) => {
    const s = storyRef.current;
    if (!s || !groupRef.current) return;
    const elapsed = state.clock.elapsedTime;

    // Update live 2D character painting
    renderCharactersToCanvas(ctx, canvas.width, canvas.height, elapsed, s);
    texture.needsUpdate = true;

    // Sample river wave buoyancy when on raft (t >= 48s)
    const onWater = s.raftVisibility;
    const waveY = sampleRiverWave(0, 0, elapsed, s.stormIntensity) * onWater;
    const waveSlopeX =
      (sampleRiverWave(0.6, 0, elapsed, s.stormIntensity) -
        sampleRiverWave(-0.6, 0, elapsed, s.stormIntensity)) *
      0.38 *
      onWater;
    const waveSlopeZ =
      (sampleRiverWave(0, 0.6, elapsed, s.stormIntensity) -
        sampleRiverWave(0, -0.6, elapsed, s.stormIntensity)) *
      0.32 *
      onWater;

    // Gentle storm surge translation
    const stormSurgeX = Math.sin(elapsed * 1.4) * 0.14 * s.stormIntensity;
    groupRef.current.position.set(stormSurgeX, 0.12 + waveY, 0);
    groupRef.current.rotation.set(waveSlopeZ, 0, -waveSlopeX);

    // Toggle Bridal Chamber dais (Scenes 01-02) vs Wooden Raft (Scenes 02-09)
    if (chamberRef.current) {
      chamberRef.current.visible = s.palaceOpacity > 0.02;
      chamberRef.current.position.y = -0.05 - (1 - s.palaceOpacity) * 0.6;
    }
    if (raftMeshGroupRef.current) {
      raftMeshGroupRef.current.visible = s.raftVisibility > 0.02;
      raftMeshGroupRef.current.scale.setScalar(0.92 + s.raftVisibility * 0.08);
    }

    // Billboard character plane slightly toward camera so characters never look paper-thin
    if (charPlaneRef.current) {
      const camPos = state.camera.position;
      const angleY = Math.atan2(camPos.x - groupRef.current.position.x, camPos.z - groupRef.current.position.z);
      charPlaneRef.current.rotation.y = angleY * 0.65;
    }

    // Flickering pradip oil-lamp warm glow
    if (lampLightRef.current) {
      const flicker = 0.88 + Math.sin(elapsed * 11) * 0.08 + Math.cos(elapsed * 17) * 0.05;
      const stormDim = 1 - s.stormIntensity * 0.65;
      lampLightRef.current.intensity = 1.65 * flicker * stormDim * s.masterVisibility;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.12, 0]}>
      {/* Scene 01-02 Bridal Chamber Dais (Basor Ghor) */}
      <group ref={chamberRef}>
        <mesh position={[0, -0.08, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.22, 2.8]} />
          <meshStandardMaterial color="#3c231c" roughness={0.85} />
        </mesh>
        {/* Crimson woven bridal carpet */}
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[3.5, 0.03, 2.0]} />
          <meshStandardMaterial color="#61151d" roughness={0.9} />
        </mesh>
        {/* Brass Pradip Oil Lamps flanking the chamber */}
        {[-1.55, 1.55].map((xPos, idx) => (
          <group key={idx} position={[xPos, 0.09, 0.62]}>
            <mesh>
              <cylinderGeometry args={[0.07, 0.1, 0.08, 12]} />
              <meshStandardMaterial color="#b98a3b" metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.09, 0]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshBasicMaterial color="#ffcf70" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Traditional Bengali Wooden Raft ("Bhela") */}
      <group ref={raftMeshGroupRef}>
        {logOffsets.map((zOff, i) => (
          <mesh
            key={i}
            position={[0, -0.02, zOff]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.13, 0.12, 3.65 + (i % 2 === 0 ? 0.18 : 0), 12]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#5c3c24' : '#4a2f1c'}
              roughness={0.88}
              metalness={0.05}
            />
          </mesh>
        ))}

        {/* Cross lashings & woven bamboo mat */}
        {[-1.15, 1.15].map((xBeam, idx) => (
          <mesh key={idx} position={[xBeam, 0.09, 0]} castShadow>
            <boxGeometry args={[0.14, 0.07, 1.92]} />
            <meshStandardMaterial color="#3b2415" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 0.11, 0]} receiveShadow>
          <boxGeometry args={[2.35, 0.035, 1.52]} />
          <meshStandardMaterial color="#8a6c43" roughness={0.92} />
        </mesh>

        {/* Traditional Brass Oil Lamp (Pradip) at bow of raft */}
        <group position={[-1.32, 0.16, 0.42]}>
          <mesh>
            <cylinderGeometry args={[0.055, 0.08, 0.06, 12]} />
            <meshStandardMaterial color="#c99540" metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <sphereGeometry args={[0.038, 8, 8]} />
            <meshBasicMaterial color="#ffd57a" />
          </mesh>
        </group>
      </group>

      {/* Warm flicker light on Behula & Lakhindar */}
      <pointLight
        ref={lampLightRef}
        position={[-1.2, 0.75, 0.85]}
        color="#ffbe6b"
        distance={6.5}
        decay={2}
      />

      {/* Live 3D-integrated Animated Characters Plane */}
      <mesh ref={charPlaneRef} position={[0, 1.38, 0]}>
        <planeGeometry args={[4.4, 3.3]} />
        <meshBasicMaterial
          map={texture}
          transparent
          alphaTest={0.02}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
