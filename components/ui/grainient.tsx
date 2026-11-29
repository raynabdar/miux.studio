"use client";

import * as React from "react";
import * as THREE from "three";

export type GrainientType = "radial" | "linear" | "mesh";

export interface GrainientProps {
  colors?: string[];
  angle?: number;
  flow?: number;
  silk?: number;
  grainAmount?: number;
  type?: GrainientType;
  bands?: number;
  softness?: number;
  scale?: number;
  speed?: number;
  grainSize?: number;
  grainAnimated?: boolean;
  contrast?: number;
  saturation?: number;
  variation?: number;
  interactive?: boolean;
  stir?: number;
  clickSwirl?: boolean;
  intro?: boolean;
  lightMode?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_COLORS = ["#ffffff", "#ffe8da", "#ffd4a7", "#f97316", "#ffe8da"];
const MAX_COLORS = 8;

const VERTEX_SHADER = `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uAngle;
  uniform float uFlow;
  uniform float uSilk;
  uniform float uGrainAmount;
  uniform float uGrainSize;
  uniform float uGrainAnimated;
  uniform int uType;
  uniform float uBands;
  uniform float uSoftness;
  uniform float uScale;
  uniform float uContrast;
  uniform float uSaturation;
  uniform float uVariation;
  uniform float uInteractive;
  uniform float uStir;
  uniform float uIntro;
  uniform float uLightMode;
  uniform vec3 uColors[${MAX_COLORS}];
  uniform int uColorCount;
  uniform vec2 uMouse;
  uniform vec2 uMouseVel;
  uniform vec2 uSwirlPos;
  uniform float uSwirlAge;
  uniform float uHasSwirl;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash12(i);
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(13.7, 29.3);
      a *= 0.5;
    }
    return v;
  }

  vec3 samplePalette(float t) {
    float x = clamp(t, 0.0, 1.0) * float(uColorCount - 1);
    int idx = int(floor(x));
    float f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    vec3 c0 = uColors[0];
    vec3 c1 = uColors[0];
    for (int i = 0; i < ${MAX_COLORS}; i++) {
      if (i == idx) c0 = uColors[i];
      if (i == min(idx + 1, uColorCount - 1)) c1 = uColors[i];
    }
    return mix(c0, c1, f);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution.xy;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0) / max(uScale, 0.2);

    float rad = radians(uAngle);
    vec2 dir = vec2(cos(rad), sin(rad));
    vec2 ortho = vec2(-dir.y, dir.x);

    // Interactive pointer stir + click swirl
    if (uInteractive > 0.5) {
      vec2 mp = (uMouse - 0.5) * vec2(aspect, 1.0) / max(uScale, 0.2);
      vec2 md = p - mp;
      float mDist = length(md);
      float stirField = exp(-mDist * mDist * 5.0) * uStir;
      p += uMouseVel * stirField * 0.45;
      p += vec2(-md.y, md.x) * stirField * 0.12;
    }

    if (uHasSwirl > 0.5 && uSwirlAge >= 0.0 && uSwirlAge < 2.2) {
      vec2 sp = (uSwirlPos - 0.5) * vec2(aspect, 1.0) / max(uScale, 0.2);
      vec2 sd = p - sp;
      float sDist = length(sd);
      float wave = exp(-pow((sDist - uSwirlAge * 0.45) / 0.14, 2.0)) * exp(-uSwirlAge * 1.4);
      float ang = wave * 1.4;
      float ca = cos(ang);
      float sa = sin(ang);
      p = sp + mat2(ca, -sa, sa, ca) * sd;
    }

    float t = uTime * 0.28;
    vec2 seed = vec2(uVariation * 4.13, uVariation * 2.71);
    vec2 warp1 = vec2(
      fbm(p * 1.4 + seed + dir * t * uFlow),
      fbm(p * 1.4 + seed.yx - ortho * t * uFlow * 0.8 + vec2(3.1, 7.4))
    ) - 0.5;
    vec2 q = p + warp1 * (0.42 + uSilk * 0.65);

    vec2 warp2 = vec2(
      fbm(q * 2.1 - ortho * t * 0.55),
      fbm(q * 2.1 + dir * t * 0.48 + vec2(5.2, 1.9))
    ) - 0.5;
    q += warp2 * (0.18 + uSilk * 0.35);

    float coord = 0.0;
    if (uType == 0) {
      // radial — normalized to container half-extent so all colors fill full width & height at any aspect ratio
      float halfDiag = max(length(vec2(aspect, 1.0)) * 0.5 / max(uScale, 0.2), 0.35);
      float r = length(q * vec2(0.9, 1.0)) / halfDiag;
      coord = smoothstep(0.0, mix(0.65, 1.15, uSoftness), r);
    } else if (uType == 1) {
      // linear
      coord = 0.5 + dot(q, dir) * 0.55;
    } else {
      // mesh
      coord = fbm(q * 1.35 + vec2(t * 0.2));
    }

    float bandFreq = max(1.0, uBands);
    coord = clamp(coord * bandFreq - floor(coord * bandFreq * 0.999) * step(1.01, bandFreq), 0.0, 1.0);
    float smoothField = mix(coord, fbm(q * 1.6 + seed), 0.28 * uSoftness);

    vec3 col = samplePalette(smoothField);

    // Contrast & saturation
    col = (col - 0.5) * uContrast + 0.5;
    float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col = mix(vec3(luma), col, uSaturation);

    if (uLightMode > 0.5) {
      col = mix(vec3(0.965, 0.961, 0.941), col, 0.72);
    }

    // Film grain
    float grainSeed = uGrainAnimated > 0.5 ? floor(uTime * 18.0) * 0.37 : 0.0;
    vec2 grainCoord = floor(gl_FragCoord.xy / max(0.5, uGrainSize));
    float g = (hash12(grainCoord + grainSeed) - 0.5) * uGrainAmount;
    col += g;

    // Gentle intro settle
    col = mix(vec3(0.965, 0.961, 0.941), col, uIntro);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

export function Grainient({
  colors = DEFAULT_COLORS,
  angle = 55,
  flow = 0.8,
  silk = 0.66,
  grainAmount = 0.08,
  type = "radial",
  bands = 1,
  softness = 1,
  scale = 1,
  speed = 1.1,
  grainSize = 1.2,
  grainAnimated = true,
  contrast = 1.06,
  saturation = 1,
  variation = 0,
  interactive = true,
  stir = 0.9,
  clickSwirl = true,
  intro = true,
  lightMode = false,
  className,
  style,
}: GrainientProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isCoarse ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const paletteList = (colors.length ? colors : DEFAULT_COLORS).slice(0, MAX_COLORS);
    const colorUniforms = Array.from({ length: MAX_COLORS }, (_, i) => {
      const hex = paletteList[Math.min(i, paletteList.length - 1)] ?? "#ffffff";
      return new THREE.Color(hex);
    });

    const typeInt = type === "linear" ? 1 : type === "mesh" ? 2 : 0;

    const uniforms = {
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uAngle: { value: angle },
      uFlow: { value: flow },
      uSilk: { value: silk },
      uGrainAmount: { value: grainAmount },
      uGrainSize: { value: grainSize },
      uGrainAnimated: { value: grainAnimated ? 1 : 0 },
      uType: { value: typeInt },
      uBands: { value: bands },
      uSoftness: { value: softness },
      uScale: { value: scale },
      uContrast: { value: contrast },
      uSaturation: { value: saturation },
      uVariation: { value: variation },
      uInteractive: { value: interactive ? 1 : 0 },
      uStir: { value: stir },
      uIntro: { value: intro && !reducedMotion ? 0 : 1 },
      uLightMode: { value: lightMode ? 1 : 0 },
      uColors: { value: colorUniforms },
      uColorCount: { value: paletteList.length },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseVel: { value: new THREE.Vector2(0, 0) },
      uSwirlPos: { value: new THREE.Vector2(0.5, 0.5) },
      uSwirlAge: { value: 10 },
      uHasSwirl: { value: 0 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });
    scene.add(new THREE.Mesh(geometry, material));

    const updateSize = () => {
      if (!renderer) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w * dpr, h * dpr);
    };
    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const prevMouse = new THREE.Vector2(0.5, 0.5);
    let swirlStartTime = -10;
    let currentTime = 0;

    const toNorm = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      const x = (clientX - rect.left) / Math.max(1, rect.width);
      const y = 1 - (clientY - rect.top) / Math.max(1, rect.height);
      return [x, y] as const;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      const [x, y] = toNorm(e.clientX, e.clientY);
      if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
        targetMouse.set(x, y);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!clickSwirl || reducedMotion) return;
      const [x, y] = toNorm(e.clientX, e.clientY);
      if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
        uniforms.uSwirlPos.value.set(x, y);
        swirlStartTime = currentTime;
        uniforms.uHasSwirl.value = 1;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let inView = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.01 },
    );
    io.observe(container);

    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = (now - start) * 0.001;
      currentTime = reducedMotion ? 0 : elapsed * speed;
      uniforms.uTime.value = currentTime;

      if (intro && !reducedMotion) {
        uniforms.uIntro.value = Math.min(1, elapsed / 1.2);
      }

      prevMouse.copy(uniforms.uMouse.value);
      uniforms.uMouse.value.lerp(targetMouse, 0.12);
      uniforms.uMouseVel.value
        .copy(uniforms.uMouse.value)
        .sub(prevMouse)
        .multiplyScalar(14);
      uniforms.uSwirlAge.value = currentTime - swirlStartTime;

      if (inView) {
        renderer?.render(scene, camera);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      geometry.dispose();
      material.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [
    colors,
    angle,
    flow,
    silk,
    grainAmount,
    type,
    bands,
    softness,
    scale,
    speed,
    grainSize,
    grainAnimated,
    contrast,
    saturation,
    variation,
    interactive,
    stir,
    clickSwirl,
    intro,
    lightMode,
  ]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(145deg, #ffffff 0%, #ffe8da 45%, #ffd4a7 78%, #f97316 100%)",
        ...style,
      }}
    />
  );
}

export default Grainient;
