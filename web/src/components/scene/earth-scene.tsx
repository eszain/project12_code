"use client";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { OrbitControls, Stars } from "@react-three/drei";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";

const EARTH_TEXTURE = "/assets/earth/bluemarble-2048.png";
const EARTH_NIGHT_TEXTURE = "/assets/earth/earth_lights_2048.png";
const EARTH_CLOUD_TEXTURE = "/assets/earth/earth_clouds_1024.png";
const EARTH_NORMAL_TEXTURE = "/assets/earth/earth_normal_2048.jpg";
const SUN_DIRECTION = new THREE.Vector3(4, 2.5, 5).normalize();

// Day and night textures are tagged as sRGB, so the GPU already returns linear colour when they are
// sampled; no manual sRGB decode is needed. GLSL preprocessor directives (#include) must each start
// on their own line, so the shader is written one statement per line.
const EARTH_FRAGMENT_SHADER = /* glsl */ `
uniform sampler2D dayMap;
uniform sampler2D nightMap;
uniform sampler2D normalMap;
uniform vec3 sunDirection;
varying vec2 vUv;
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;

void main() {
  vec3 surfaceNormal = normalize(vWorldNormal);
  vec3 reference = abs(surfaceNormal.y) > 0.92 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 tangent = normalize(cross(reference, surfaceNormal));
  vec3 bitangent = normalize(cross(surfaceNormal, tangent));
  vec3 mapNormal = texture2D(normalMap, vUv).xyz * 2.0 - 1.0;
  surfaceNormal = normalize(surfaceNormal + (tangent * mapNormal.x + bitangent * mapNormal.y) * 0.055);
  float sun = dot(surfaceNormal, normalize(sunDirection));
  float dayAmount = smoothstep(-0.16, 0.32, sun);
  float daylight = 0.5 + max(sun, 0.0) * 0.64;
  vec3 dayColor = texture2D(dayMap, vUv).rgb;
  vec3 cityLights = texture2D(nightMap, vUv).rgb;
  float dayLuma = dot(dayColor, vec3(0.2126, 0.7152, 0.0722));
  float lightLuma = dot(cityLights, vec3(0.2126, 0.7152, 0.0722)) * 1.45;
  float illuminatedDay = dayLuma * daylight;
  float nightBase = dayLuma * 0.24;
  float mono = mix(nightBase + lightLuma * 0.75, illuminatedDay + lightLuma * 0.06, dayAmount);
  float limb = pow(1.0 - max(dot(surfaceNormal, normalize(cameraPosition - vWorldPosition)), 0.0), 2.2);
  mono += 0.14 * limb;
  gl_FragColor = vec4(vec3(mono), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function Atmosphere() {
  return (
    <mesh scale={1.035} renderOrder={2}>
      <sphereGeometry args={[1.25, 64, 64]} />
      <shaderMaterial
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.BackSide}
        vertexShader={`varying vec3 vWorldNormal; varying vec3 vWorldPosition; void main() { vWorldNormal = normalize(mat3(modelMatrix) * normal); vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`}
        fragmentShader={`varying vec3 vWorldNormal; varying vec3 vWorldPosition; void main() { vec3 viewDirection = normalize(cameraPosition - vWorldPosition); float facing = abs(dot(vWorldNormal, viewDirection)); float rim = pow(1.0 - facing, 3.4); float edgeFalloff = smoothstep(0.02, 0.92, rim); gl_FragColor = vec4(0.86, 0.88, 0.9, edgeFalloff * 0.34); }`}
      />
    </mesh>
  );
}

function CloudShell({ texture }: { texture: THREE.Texture }) {
  return (
    <mesh scale={1.014} renderOrder={1}>
      <sphereGeometry args={[1.25, 64, 64]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={{ map: { value: texture } }}
        vertexShader={`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`}
        fragmentShader={`uniform sampler2D map; varying vec2 vUv; void main() { vec4 cloud = texture2D(map, vUv); float alpha = smoothstep(0.08, 0.78, cloud.a) * 0.28; gl_FragColor = vec4(0.92, 0.92, 0.92, alpha); }`}
      />
    </mesh>
  );
}

type EarthDebugMode = "shader" | "day" | "night" | "cloud";

function Earth({ reducedMotion, debug }: { reducedMotion: boolean; debug: EarthDebugMode }) {
  const group = useRef<THREE.Group>(null);
  const [dayTexture, nightTexture, cloudTexture, normalTexture] = useLoader(THREE.TextureLoader, [EARTH_TEXTURE, EARTH_NIGHT_TEXTURE, EARTH_CLOUD_TEXTURE, EARTH_NORMAL_TEXTURE]);
  const uniforms = useMemo(() => ({
    dayMap: { value: dayTexture },
    nightMap: { value: nightTexture },
    normalMap: { value: normalTexture },
    sunDirection: { value: SUN_DIRECTION },
  }), [dayTexture, nightTexture, normalTexture]);

  useLayoutEffect(() => {
    const settings: [THREE.Texture, THREE.ColorSpace, number][] = [
      [dayTexture, THREE.SRGBColorSpace, 4],
      [nightTexture, THREE.SRGBColorSpace, 4],
      [cloudTexture, THREE.NoColorSpace, 1],
      [normalTexture, THREE.NoColorSpace, 4],
    ];
    for (const [texture, colorSpace, anisotropy] of settings) {
      texture.colorSpace = colorSpace;
      texture.anisotropy = anisotropy;
      texture.needsUpdate = true;
    }
  }, [dayTexture, nightTexture, cloudTexture, normalTexture]);

  useGSAP(() => {
    const target = group.current;
    if (!target || reducedMotion) return;
    gsap.fromTo(
      target.scale,
      { x: 0.76, y: 0.76, z: 0.76 },
      { x: 0.9, y: 0.9, z: 0.9, duration: 1.15, ease: "power3.out" },
    );
    gsap.fromTo(
      target.rotation,
      { y: -0.45 },
      { y: 0, duration: 1.25, ease: "power3.out" },
    );
  }, [reducedMotion]);

  useFrame((_, delta) => {
    if (group.current && !reducedMotion) group.current.rotation.y += delta * 0.055;
  });

  return (
    <group ref={group} scale={0.9}>
      <mesh>
        <sphereGeometry args={[1.25, 64, 64]} />
        {debug === "shader" ? (
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={`varying vec2 vUv; varying vec3 vWorldNormal; varying vec3 vWorldPosition; void main() { vUv = uv; vWorldNormal = normalize(mat3(modelMatrix) * normal); vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`}
            fragmentShader={EARTH_FRAGMENT_SHADER}
          />
        ) : (
          <meshBasicMaterial map={debug === "night" ? nightTexture : dayTexture} toneMapped={false} />
        )}
      </mesh>
      {(debug === "cloud" || debug === "shader") && <CloudShell texture={cloudTexture} />}
      <Atmosphere />
    </group>
  );
}

function OrbitalRing({ radius, tilt, speed, color, reducedMotion, opacity = 0.5 }: { radius: number; tilt: number; speed: number; color: string; reducedMotion: boolean; opacity?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => { if (ref.current && !reducedMotion) ref.current.rotation.z += delta * speed; });
  return <mesh ref={ref} rotation={[tilt, 0.2, 0]} renderOrder={0}><torusGeometry args={[radius, 0.003, 6, 160]} /><meshBasicMaterial color={color} transparent depthWrite={false} opacity={opacity * 0.82} /></mesh>;
}

function OrbitPoint({ radius, tilt, phase, speed, color, reducedMotion }: { radius: number; tilt: number; phase: number; speed: number; color: string; reducedMotion: boolean }) {
  const point = useRef<THREE.Mesh>(null);
  const angle = useRef(phase);
  useFrame((_, delta) => { if (!point.current) return; if (!reducedMotion) angle.current += delta * speed; point.current.position.set(Math.cos(angle.current) * radius, Math.sin(angle.current) * radius, 0); });
  return <group rotation={[tilt, 0.2, 0]}><mesh ref={point}><sphereGeometry args={[0.028, 12, 12]} /><meshBasicMaterial color={color} /></mesh></group>;
}

function Satellite({ reducedMotion, radius, tilt, phase, scale = 1 }: { reducedMotion: boolean; radius: number; tilt: number; phase: number; scale?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => { if (ref.current && !reducedMotion) ref.current.rotation.y += delta * 0.15; });
  return (
    <group ref={ref} rotation={[tilt, 0.18, phase]} scale={scale}>
      <group position={[radius, 0, 0]} rotation={[0.2, 0.1, -0.15]}>
        <mesh><boxGeometry args={[0.17, 0.13, 0.13]} /><meshStandardMaterial color="#e4e4e7" metalness={0.7} roughness={0.3} /></mesh>
        <mesh position={[0, 0, 0.072]}><boxGeometry args={[0.09, 0.075, 0.012]} /><meshStandardMaterial color="#a1a1aa" metalness={0.4} roughness={0.38} /></mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.25, 0, 0]}>
            <mesh><boxGeometry args={[0.29, 0.035, 0.13]} /><meshStandardMaterial color="#27272a" metalness={0.5} roughness={0.4} emissive="#18181b" emissiveIntensity={0.22} /></mesh>
            <mesh position={[0, -0.021, 0]}><boxGeometry args={[0.27, 0.006, 0.006]} /><meshBasicMaterial color="#d4d4d8" /></mesh>
            <mesh position={[0, 0.021, 0]}><boxGeometry args={[0.27, 0.006, 0.006]} /><meshBasicMaterial color="#d4d4d8" /></mesh>
          </group>
        ))}
        <mesh position={[0, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.009, 0.009, 0.22, 12]} /><meshStandardMaterial color="#f4f4f5" metalness={0.6} roughness={0.3} /></mesh>
        <mesh position={[0, 0.235, 0]}><sphereGeometry args={[0.022, 12, 12]} /><meshBasicMaterial color="#fafafa" /></mesh>
        <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.055, 0.015, 0.055, 20, 1, true]} /><meshStandardMaterial color="#d4d4d8" metalness={0.65} roughness={0.28} side={THREE.DoubleSide} /></mesh>
      </group>
    </group>
  );
}

function Debris({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => { if (ref.current && !reducedMotion) { ref.current.rotation.x += delta * 0.8; ref.current.rotation.y += delta * 0.5; } });
  return <mesh ref={ref} position={[-1.72, 0.26, 0.18]} rotation={[0.4, 0.3, 0.2]}><dodecahedronGeometry args={[0.055, 0]} /><meshStandardMaterial color="#a1a1aa" emissive="#27272a" emissiveIntensity={0.55} roughness={0.75} /></mesh>;
}

function ConjunctionMarker({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => { if (ref.current && !reducedMotion) ref.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2.4) * 0.045); });
  return (
    <group ref={ref} position={[1.48, -0.02, 0.2]}>
      <mesh><sphereGeometry args={[0.03, 16, 16]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 0, 0.01]}><boxGeometry args={[0.26, 0.012, 0.006]} /><meshBasicMaterial color="#d4d4d8" transparent opacity={0.48} /></mesh>
      <mesh position={[0, 0, 0.01]}><boxGeometry args={[0.012, 0.26, 0.006]} /><meshBasicMaterial color="#d4d4d8" transparent opacity={0.48} /></mesh>
      {[0.09, 0.145, 0.2].map((radius, index) => (
        <mesh key={radius} rotation={[Math.PI / 2, index * 0.15, 0]}><torusGeometry args={[radius, index === 0 ? 0.003 : 0.002, 8, 48]} /><meshBasicMaterial color={index === 2 ? "#e4e4e7" : "#a1a1aa"} transparent depthWrite={false} opacity={[0.8, 0.46, 0.24][index]} /></mesh>
      ))}
    </group>
  );
}

function detectWebgl() {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl") || canvas.getContext("experimental-webgl"));
}

function readDebugMode(): EarthDebugMode {
  const requested = new URLSearchParams(window.location.search).get("earthDebug");
  return requested === "day" || requested === "night" || requested === "cloud" ? requested : "shader";
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function EarthScene() {
  const [webgl] = useState(detectWebgl);
  const [earthDebug] = useState(readDebugMode);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const stageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!stageRef.current) return;
      gsap.set(stageRef.current, { filter: "grayscale(1)" });
    },
    { scope: stageRef },
  );

  if (!webgl) return <div className="scene-fallback" role="img" aria-label="Orbital visualization unavailable"><span className="fallback-orbit" /><span>Orbital visualization unavailable</span></div>;
  return (
    <div ref={stageRef} className="size-full">
      <Canvas camera={{ position: [0, 0, 5], fov: 48 }} dpr={[1, 1.35]} gl={{ antialias: true, alpha: true }} onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15; }}>
        <ambientLight intensity={0.65} color="#d4d4d8" />
        <hemisphereLight args={["#f4f4f5", "#09090b", 0.9]} />
        <directionalLight position={[4, 2.5, 5]} intensity={2.75} color="#fafafa" />
        <pointLight position={[-3, -1, 2]} intensity={0.28} color="#52525b" />
        <Stars radius={8} depth={5} count={560} factor={1.4} saturation={0} fade speed={reducedMotion ? 0 : 0.12} />
        <Earth reducedMotion={reducedMotion} debug={earthDebug} />
        <OrbitalRing radius={1.58} tilt={0.6} speed={0.14} color="#e4e4e7" reducedMotion={reducedMotion} />
        <OrbitalRing radius={1.86} tilt={-0.45} speed={-0.09} color="#a1a1aa" reducedMotion={reducedMotion} opacity={0.62} />
        <OrbitalRing radius={2.08} tilt={0.2} speed={0.06} color="#71717a" reducedMotion={reducedMotion} opacity={0.34} />
        <OrbitPoint radius={1.58} tilt={0.6} phase={0.4} speed={0.14} color="#fafafa" reducedMotion={reducedMotion} />
        <OrbitPoint radius={1.86} tilt={-0.45} phase={2.4} speed={-0.09} color="#d4d4d8" reducedMotion={reducedMotion} />
        <OrbitPoint radius={2.08} tilt={0.2} phase={4.4} speed={0.06} color="#a1a1aa" reducedMotion={reducedMotion} />
        <Satellite reducedMotion={reducedMotion} radius={1.86} tilt={0.57} phase={0.18} scale={0.95} />
        <Satellite reducedMotion={reducedMotion} radius={2.12} tilt={-0.42} phase={3.4} scale={0.72} />
        <Debris reducedMotion={reducedMotion} />
        <ConjunctionMarker reducedMotion={reducedMotion} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={!reducedMotion} autoRotateSpeed={0.25} />
      </Canvas>
    </div>
  );
}
