"use client";

import * as React from "react";
import * as THREE from "three";

export type PixelBlastVariant = "square" | "circle" | "triangle" | "diamond";
export type PixelBlastHoverEffect = "reveal" | "none";

export interface PixelBlastProps {
  variant?: PixelBlastVariant;
  pixelSize?: number;
  color?: string;
  accentColor?: string;
  patternScale?: number;
  patternDensity?: number;
  softness?: number;
  glow?: number;
  twinkle?: number;
  drift?: number;
  hoverEffect?: PixelBlastHoverEffect;
  enableRipples?: boolean;
  rippleSpeed?: number;
  rippleThickness?: number;
  rippleIntensityScale?: number;
  edgeFade?: number;
  lightMode?: boolean;
  speed?: number;
  transparent?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const MAX_RIPPLES = 10;

const VERTEX_SHADER = `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uPixelSize;
  uniform vec3 uColor;
  uniform vec3 uAccentColor;
  uniform float uPatternScale;
  uniform float uPatternDensity;
  uniform float uSoftness;
  uniform float uGlow;
  uniform float uTwinkle;
  uniform float uDrift;
  uniform float uHoverReveal;
  uniform float uEnableRipples;
  uniform float uRippleSpeed;
  uniform float uRippleThickness;
  uniform float uRippleIntensity;
  uniform float uEdgeFade;
  uniform float uLightMode;
  uniform int uShapeType;

  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform vec2 uRipplePos[${MAX_RIPPLES}];
  uniform float uRippleTime[${MAX_RIPPLES}];

  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * valueNoise(p);
      p = p * 2.03 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  float bayer4(vec2 coord) {
    vec2 c = mod(floor(coord), 4.0);
    int x = int(c.x);
    int y = int(c.y);
    int index = y * 4 + x;
    if (index == 0) return 0.0 / 16.0;
    if (index == 1) return 8.0 / 16.0;
    if (index == 2) return 2.0 / 16.0;
    if (index == 3) return 10.0 / 16.0;
    if (index == 4) return 12.0 / 16.0;
    if (index == 5) return 4.0 / 16.0;
    if (index == 6) return 14.0 / 16.0;
    if (index == 7) return 6.0 / 16.0;
    if (index == 8) return 3.0 / 16.0;
    if (index == 9) return 11.0 / 16.0;
    if (index == 10) return 1.0 / 16.0;
    if (index == 11) return 9.0 / 16.0;
    if (index == 12) return 15.0 / 16.0;
    if (index == 13) return 7.0 / 16.0;
    if (index == 14) return 13.0 / 16.0;
    return 5.0 / 16.0;
  }

  float shapeMask(vec2 uv, float coverage, float softness) {
    vec2 p = uv - 0.5;
    float edge = mix(0.02, 0.28, clamp(softness, 0.0, 1.0));
    float size = mix(0.22, 0.48, coverage);

    if (uShapeType == 1) {
      // circle
      float d = length(p);
      return 1.0 - smoothstep(size - edge, size + edge, d);
    } else if (uShapeType == 2) {
      // triangle
      vec2 q = vec2(abs(p.x), p.y + 0.14);
      float d = max(q.x * 0.866025 + q.y * 0.5, -q.y) - size * 0.65;
      return 1.0 - smoothstep(-edge, edge, d);
    } else if (uShapeType == 3) {
      // diamond
      float d = abs(p.x) + abs(p.y);
      return 1.0 - smoothstep(size - edge, size + edge, d);
    }
    // square
    float d = max(abs(p.x), abs(p.y));
    return 1.0 - smoothstep(size - edge, size + edge, d);
  }

  void main() {
    vec2 frag = gl_FragCoord.xy;
    float cellPx = max(2.0, uPixelSize * 3.0);
    vec2 cellId = floor(frag / cellPx);
    vec2 cellUv = fract(frag / cellPx);
    vec2 cellCenter = (cellId + 0.5) * cellPx;
    vec2 uv = cellCenter / uResolution;

    float minRes = min(uResolution.x, uResolution.y);
    vec2 sampleUv = (cellCenter - 0.5 * uResolution) / minRes;
    sampleUv *= uPatternScale * 2.1;
    sampleUv += vec2(uTime * uDrift * 0.18, -uTime * uDrift * 0.12);

    float baseField = fbm(sampleUv);
    float detail = fbm(sampleUv * 2.35 + vec2(uTime * 0.08));
    float field = mix(baseField, detail, 0.35);

    // Density + ordered Bayer dither for crisp retro-modern pixel blast texture
    float dither = bayer4(cellId);
    float densityBias = (uPatternDensity - 0.5) * 0.45;
    float threshold = clamp(field + densityBias, 0.0, 1.0);
    float activeMask = smoothstep(dither - 0.12, dither + 0.18, threshold);

    // Subtle twinkle per pixel
    float rnd = hash21(cellId);
    float twinkleWave = 0.5 + 0.5 * sin(uTime * (1.8 + rnd * 2.5) + rnd * 6.2831);
    float twinkleBoost = mix(1.0, 0.55 + twinkleWave * 0.85, uTwinkle);

    // Pointer hover reveal + interactive ripples
    float hoverBoost = 0.0;
    if (uHoverReveal > 0.5 && uPointerActive > 0.01) {
      float pDist = length((cellCenter - uPointer) / minRes);
      hoverBoost = smoothstep(0.32, 0.0, pDist) * uPointerActive * 0.85;
    }

    float rippleSum = 0.0;
    if (uEnableRipples > 0.5) {
      for (int i = 0; i < ${MAX_RIPPLES}; i++) {
        float t0 = uRippleTime[i];
        if (t0 < 0.0) continue;
        float age = uTime - t0;
        if (age < 0.0 || age > 2.6) continue;
        float rDist = length((cellCenter - uRipplePos[i]) / minRes);
        float radius = age * uRippleSpeed * 0.42;
        float ring = exp(-pow((rDist - radius) / max(0.025, uRippleThickness * 0.32), 2.0));
        float decay = exp(-age * 1.65);
        rippleSum += ring * decay * uRippleIntensity;
      }
    }

    float combined = clamp(activeMask * twinkleBoost + hoverBoost * 0.65 + rippleSum * 0.75, 0.0, 1.0);
    float shape = shapeMask(cellUv, combined, uSoftness);
    float alpha = combined * shape;

    // Color blend between base color and accent color on highlights/ripples/glow
    float accentMix = clamp(field * 0.65 + hoverBoost * 0.7 + rippleSum * 0.85, 0.0, 1.0);
    vec3 col = mix(uColor, uAccentColor, accentMix);
    col += uAccentColor * (uGlow * 0.45 * combined);

    // Light mode balances alpha so it reads airy and luminous on #F6F5F0
    alpha *= uLightMode > 0.5 ? 0.52 : 0.92;

    // Edge fade around perimeter
    if (uEdgeFade > 0.001) {
      float ex = min(uv.x, 1.0 - uv.x);
      float ey = min(uv.y, 1.0 - uv.y);
      float edgeMask = smoothstep(0.0, uEdgeFade * 0.65, ex) * smoothstep(0.0, uEdgeFade * 0.85, ey);
      alpha *= edgeMask;
    }

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

function shapeToInt(variant: PixelBlastVariant): number {
  switch (variant) {
    case "circle":
      return 1;
    case "triangle":
      return 2;
    case "diamond":
      return 3;
    case "square":
    default:
      return 0;
  }
}

export function PixelBlast({
  variant = "square",
  pixelSize = 3,
  color = "#ff9260",
  accentColor = "#ff7400",
  patternScale = 2,
  patternDensity = 1,
  softness = 0.6,
  glow = 0.4,
  twinkle = 0.25,
  drift = 0.2,
  hoverEffect = "reveal",
  enableRipples = true,
  rippleSpeed = 0.4,
  rippleThickness = 0.12,
  rippleIntensityScale = 1.5,
  edgeFade = 0.25,
  lightMode = true,
  speed = 0.5,
  transparent = true,
  className,
  style,
}: PixelBlastProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: transparent,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const ripplePositions = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector2(0, 0));
    const rippleTimes = new Array<number>(MAX_RIPPLES).fill(-10);
    let rippleCursor = 0;

    const uniforms = {
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uPixelSize: { value: pixelSize },
      uColor: { value: new THREE.Color(color) },
      uAccentColor: { value: new THREE.Color(accentColor) },
      uPatternScale: { value: patternScale },
      uPatternDensity: { value: patternDensity },
      uSoftness: { value: softness },
      uGlow: { value: glow },
      uTwinkle: { value: twinkle },
      uDrift: { value: drift },
      uHoverReveal: { value: hoverEffect === "reveal" ? 1 : 0 },
      uEnableRipples: { value: enableRipples ? 1 : 0 },
      uRippleSpeed: { value: rippleSpeed },
      uRippleThickness: { value: rippleThickness },
      uRippleIntensity: { value: rippleIntensityScale },
      uEdgeFade: { value: edgeFade },
      uLightMode: { value: lightMode ? 1 : 0 },
      uShapeType: { value: shapeToInt(variant) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerActive: { value: 0 },
      uRipplePos: { value: ripplePositions },
      uRippleTime: { value: rippleTimes },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent,
      depthWrite: false,
      depthTest: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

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

    let targetPointerActive = 0;
    const targetPointer = new THREE.Vector2(0, 0);
    let currentTime = 0;

    const mapClientToShader = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      const x = (clientX - rect.left) * dpr;
      const y = (rect.height - (clientY - rect.top)) * dpr;
      return [x, y] as const;
    };

    const onPointerMove = (e: PointerEvent) => {
      const [x, y] = mapClientToShader(e.clientX, e.clientY);
      targetPointer.set(x, y);
      targetPointerActive = 1;
    };

    const onPointerLeave = () => {
      targetPointerActive = 0;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!enableRipples) return;
      const [x, y] = mapClientToShader(e.clientX, e.clientY);
      ripplePositions[rippleCursor].set(x, y);
      rippleTimes[rippleCursor] = currentTime;
      rippleCursor = (rippleCursor + 1) % MAX_RIPPLES;
      targetPointer.set(x, y);
      targetPointerActive = 1;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });
    container.addEventListener("pointerdown", onPointerDown, { passive: true });

    let inView = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.01 },
    );
    io.observe(container);

    const startTime = performance.now();
    let rafId = 0;

    const renderFrame = (now: number) => {
      currentTime = reducedMotion ? 0 : ((now - startTime) * 0.001) * Math.max(0.1, speed * 2);
      uniforms.uTime.value = currentTime;
      uniforms.uPointer.value.lerp(targetPointer, 0.18);
      uniforms.uPointerActive.value += (targetPointerActive - uniforms.uPointerActive.value) * 0.12;

      if (inView) {
        renderer?.render(scene, camera);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("pointerdown", onPointerDown);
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
    variant,
    pixelSize,
    color,
    accentColor,
    patternScale,
    patternDensity,
    softness,
    glow,
    twinkle,
    drift,
    hoverEffect,
    enableRipples,
    rippleSpeed,
    rippleThickness,
    rippleIntensityScale,
    edgeFade,
    lightMode,
    speed,
    transparent,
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
        ...style,
      }}
    />
  );
}

export default PixelBlast;
