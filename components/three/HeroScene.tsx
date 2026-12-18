'use client';

/* eslint-disable react-hooks/immutability --
 * React Three Fiber's render loop is built around mutation: useFrame callbacks
 * write to uniform values, materials and refs 60 times a second outside React's
 * render phase. The React Compiler immutability rule cannot see that boundary
 * and flags the documented R3F pattern. Everything below follows R3F's own
 * conventions (dispose geometry/material on unmount, refs for hot-path state).
 */

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from '@/components/providers/ThemeProvider';

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uBurst;

  attribute float aScale;
  attribute vec3 aRandom;

  varying float vDepth;

  mat3 rotX(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
  }

  mat3 rotY(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
  }

  void main() {
    vec3 p = position;
    float t = uTime;

    // Slow organic breathing along the radial direction.
    float wave = sin(p.x * 1.5 + t * 0.55) * sin(p.y * 1.7 - t * 0.42) * sin(p.z * 1.35 + t * 0.31);
    p += normalize(position + 0.0001) * wave * 0.16;

    // The cursor is a soft repulsion field in the z = 0 plane.
    vec3 cursor = vec3(uMouse.x * 2.6, uMouse.y * 1.7, 0.0);
    float push = smoothstep(1.9, 0.0, distance(p, cursor));
    p += normalize(p - cursor + 0.0001) * push * 0.22;

    // Konami burst — points scatter along their own random vector.
    p += aRandom * uBurst * 1.5;

    // Tilt toward the pointer plus a very slow idle drift.
    p = rotX(-uMouse.y * 0.3) * rotY(uMouse.x * 0.42 + t * 0.045) * p;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uPixelRatio / max(0.8, -mv.z);
    vDepth = clamp((-mv.z - 1.6) / 7.0, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;

  varying float vDepth;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.06, d);
    vec3 col = mix(uColorA, uColorB, 1.0 - vDepth);
    gl_FragColor = vec4(col, alpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

const PARTICLE_COUNT = 5200;
const CORE_SHARE = 0.06;
const SPHERE_SHARE = 0.66;

function buildGeometry(count: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const randoms = new Float32Array(count * 3);

  // Deterministic LCG: the scene looks identical on every load.
  let seed = 0x9e3779b9;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const coreEnd = Math.floor(count * CORE_SHARE);
  const sphereEnd = Math.floor(count * (CORE_SHARE + SPHERE_SHARE));

  for (let i = 0; i < count; i += 1) {
    let x: number;
    let y: number;
    let z: number;
    let scale: number;

    if (i < coreEnd) {
      // Dense bright core.
      const a = random() * Math.PI * 2;
      const b = Math.acos(2 * random() - 1);
      const r = Math.cbrt(random()) * 0.72;
      x = Math.sin(b) * Math.cos(a) * r;
      y = Math.cos(b) * r;
      z = Math.sin(b) * Math.sin(a) * r;
      scale = 0.35 + random() * 0.7;
    } else if (i < sphereEnd) {
      // Lumpy shell — a sphere pinched into a subtler band.
      const index = i - coreEnd;
      const t = index / (sphereEnd - coreEnd);
      const phi = 1 - t * 2;
      const ring = Math.sqrt(Math.max(0, 1 - phi * phi));
      const theta = goldenAngle * index;
      const band = 0.2 * Math.sin(phi * Math.PI * 2.1);
      const r = 1.62 + band + (random() - 0.5) * 0.3;
      x = Math.cos(theta) * ring * r;
      y = phi * r * 0.94;
      z = Math.sin(theta) * ring * r;
      scale = 0.5 + random() * 1.5;
    } else {
      // Tilted accretion ring.
      const a = random() * Math.PI * 2;
      const r = 2.35 + Math.pow(random(), 1.7) * 0.95;
      const rx = Math.cos(a) * r;
      const rz = Math.sin(a) * r;
      const ry = (random() - 0.5) * 0.12;
      const tilt = 0.34;
      x = rx * Math.cos(tilt) - ry * Math.sin(tilt);
      y = rx * Math.sin(tilt) + ry * Math.cos(tilt);
      z = rz;
      scale = 0.3 + random() * 1.05;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    scales[i] = scale;

    randoms[i * 3] = (random() - 0.5) * 2;
    randoms[i * 3 + 1] = (random() - 0.5) * 2;
    randoms[i * 3 + 2] = (random() - 0.5) * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 5);
  return geometry;
}

function ParticleField() {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const mouse = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const burst = useRef(0);
  const override = useRef(false);
  const viewport = useThree((state) => state.viewport);

  const geometry = useMemo(() => buildGeometry(PARTICLE_COUNT), []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uSize: { value: 27 },
      uPixelRatio: { value: 1 },
      uBurst: { value: 0 },
      uOpacity: { value: 1 },
      uColorA: { value: new THREE.Color('#c8ff3d') },
      uColorB: { value: new THREE.Color('#f2ffd6') },
    }),
    [],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
      }),
    [uniforms],
  );

  // Theme → particle palette and blend mode.
  // Additive light on a dark canvas looks like emitted light; on paper it would
  // wash out, so the light theme switches to dark ink particles with normal blending.
  useEffect(() => {
    if (isLight) {
      uniforms.uColorA.value.set('#3f5a00');
      uniforms.uColorB.value.set('#0c1204');
      uniforms.uOpacity.value = 0.55;
      material.blending = THREE.NormalBlending;
    } else {
      uniforms.uColorA.value.set('#c8ff3d');
      uniforms.uColorB.value.set('#f2ffd6');
      uniforms.uOpacity.value = 1;
      material.blending = THREE.AdditiveBlending;
    }
  }, [isLight, material, uniforms]);

  // Geometry and material are created outside React's tree — dispose on unmount.
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  // Pointer + Konami listeners live on window so the canvas never blocks the UI.
  useEffect(() => {
    let timer = 0;

    const onPointerMove = (event: PointerEvent) => {
      mouse.current.tx = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.ty = -((event.clientY / window.innerHeight) * 2 - 1);
    };

    const onOverride = () => {
      override.current = true;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        override.current = false;
      }, 8000);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') override.current = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('sr:override', onOverride);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('sr:override', onOverride);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);

    uniforms.uTime.value = (uniforms.uTime.value + step) % 1000;
    uniforms.uPixelRatio.value = viewport.dpr;

    const easing = Math.min(1, step * 3.4);
    mouse.current.x += (mouse.current.tx - mouse.current.x) * easing;
    mouse.current.y += (mouse.current.ty - mouse.current.y) * easing;
    uniforms.uMouse.value.set(mouse.current.x, mouse.current.y);

    const target = override.current ? 1 : 0;
    burst.current += (target - burst.current) * Math.min(1, step * (override.current ? 4.5 : 1.3));
    uniforms.uBurst.value = burst.current;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

function Quality() {
  const setDpr = useThree((state) => state.setDpr);

  return (
    <PerformanceMonitor
      onDecline={() => setDpr(1)}
      onFallback={() => setDpr(1)}
      onIncline={() => setDpr(Math.min(window.devicePixelRatio || 1, 1.75))}
    />
  );
}

/**
 * Offset the sculpture to the right of the headline. `viewport.width` is the
 * visible world width at z = 0, so the object keeps the same relative position
 * from laptop to ultrawide without hard-coding breakpoints.
 */
function SceneContent() {
  const width = useThree((state) => state.viewport.width);

  return (
    <group position={[Math.min(width * 0.17, 2.7), 0.05, 0]}>
      <ParticleField />
    </group>
  );
}

/**
 * Hero WebGL scene. Loaded with next/dynamic({ ssr: false }) from HeroVisual,
 * so three.js never reaches the server bundle or the initial JS payload.
 */
function subscribeVisibility(onStoreChange: () => void): () => void {
  document.addEventListener('visibilitychange', onStoreChange);
  return () => document.removeEventListener('visibilitychange', onStoreChange);
}

function getPageVisible(): boolean {
  return !document.hidden;
}

function getPageVisibleServer(): boolean {
  return true;
}

export default function HeroScene() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const pageVisible = useSyncExternalStore(subscribeVisibility, getPageVisible, getPageVisibleServer);

  // Pause the render loop when the hero scrolls out of view. The observer
  // callback only fires after mount, so no state is set synchronously here.
  useEffect(() => {
    const node = wrapperRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.02 },
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  const paused = !inView || !pageVisible;

  return (
    <div ref={wrapperRef} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={paused ? 'never' : 'always'}
        camera={{ position: [0, 0, 6.2], fov: 45, near: 0.1, far: 30 }}
        gl={{ antialias: false, alpha: true, stencil: false, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
        fallback={null}
        aria-hidden="true"
      >
        <Quality />
        <SceneContent />
      </Canvas>
    </div>
  );
}
