import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RiverWater } from './RiverWater';
import { WoodenRaft } from './WoodenRaft';
import { AtmosphericEnvironment } from './AtmosphericEnvironment';

/**
 * Smoothly interpolates the 3D cinema camera along storyboard keyframes
 * and adds organic handheld/wave drift & storm shake.
 */
function CameraDirector({ storyRef }) {
  const { camera } = useThree();
  const targetLook = useRef(new THREE.Vector3(0, 1.2, 0));

  useFrame((state, delta) => {
    const s = storyRef.current;
    if (!s) return;
    const elapsed = state.clock.elapsedTime;
    const damp = 1 - Math.exp(-delta * 2.4);

    // Subtle organic breathing + storm shake
    const stormShakeX = Math.sin(elapsed * 13) * 0.045 * s.stormIntensity;
    const stormShakeY = Math.cos(elapsed * 11) * 0.035 * s.stormIntensity;
    const gentleDriftX = Math.sin(elapsed * 0.45) * 0.12;
    const gentleDriftY = Math.cos(elapsed * 0.35) * 0.07;

    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      s.cameraPos[0] + gentleDriftX + stormShakeX,
      damp
    );
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      s.cameraPos[1] + gentleDriftY + stormShakeY,
      damp
    );
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, s.cameraPos[2], damp);

    targetLook.current.set(s.cameraLookAt[0], s.cameraLookAt[1], s.cameraLookAt[2]);
    camera.lookAt(targetLook.current);

    if (Math.abs(camera.fov - s.cameraFov) > 0.05) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, s.cameraFov, damp);
      camera.updateProjectionMatrix();
    }

    // Subtle Dutch tilt during peak storm
    const targetRoll = Math.sin(elapsed * 0.9) * 0.035 * s.stormIntensity;
    camera.rotation.z += targetRoll;
  });

  return null;
}

function SceneFogAndClearColor({ storyRef }) {
  const { scene } = useThree();
  const bgColor = useRef(new THREE.Color('#030710'));

  useFrame(() => {
    const s = storyRef.current;
    if (!s) return;
    if (s.celestialGlow > 0.3) {
      bgColor.current.set('#1f1a24').lerp(new THREE.Color('#403025'), s.celestialGlow * 0.7);
    } else if (s.sunriseGlow > 0.2) {
      bgColor.current.set('#0a1524').lerp(new THREE.Color('#3b2820'), s.sunriseGlow * 0.85);
    } else if (s.lightningFlash > 0.2) {
      bgColor.current.set('#060b14').lerp(new THREE.Color('#3d5475'), s.lightningFlash * 0.55);
    } else {
      bgColor.current.set('#030812');
    }
    scene.background = bgColor.current;
    if (scene.fog) {
      scene.fog.color.copy(bgColor.current);
      scene.fog.near = 14 - s.stormIntensity * 4;
      scene.fog.far = 56 - s.stormIntensity * 14;
    }
  });

  return <fog attach="fog" args={['#030812', 14, 56]} />;
}

export function CinematicStage({ storyRef }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 2.5, 9.2], fov: 44, near: 0.1, far: 140 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <SceneFogAndClearColor storyRef={storyRef} />
      <CameraDirector storyRef={storyRef} />
      <Suspense fallback={null}>
        <AtmosphericEnvironment storyRef={storyRef} />
        <RiverWater storyRef={storyRef} />
        <WoodenRaft storyRef={storyRef} />
      </Suspense>
    </Canvas>
  );
}
