"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  uniform float uTransition;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec3 uBorderColor;
  varying vec2 vUv;

  vec4 permute(vec4 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  vec3 fade(vec3 t) { return t*t*t*(t*(t*6.0-15.0)+10.0); }

  float cnoise(vec3 P) {
    vec3 Pi0 = floor(P);
    vec3 Pi1 = Pi0 + vec3(1.0);
    Pi0 = mod(Pi0, 289.0);
    Pi1 = mod(Pi1, 289.0);
    vec3 Pf0 = fract(P);
    vec3 Pf1 = Pf0 - vec3(1.0);
    vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
    vec4 iy = vec4(Pi0.yy, Pi1.yy);
    vec4 iz0 = Pi0.zzzz;
    vec4 iz1 = Pi1.zzzz;

    vec4 ixy = permute(permute(ix) + iy);
    vec4 ixy0 = permute(ixy + iz0);
    vec4 ixy1 = permute(ixy + iz1);

    vec4 gx0 = ixy0 / 7.0;
    vec4 gy0 = fract(floor(gx0) / 7.0) - 0.5;
    gx0 = fract(gx0);
    vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
    vec4 sz0 = step(gz0, vec4(0.0));
    gx0 -= sz0 * (step(0.0, gx0) - 0.5);
    gy0 -= sz0 * (step(0.0, gy0) - 0.5);

    vec4 gx1 = ixy1 / 7.0;
    vec4 gy1 = fract(floor(gx1) / 7.0) - 0.5;
    gx1 = fract(gx1);
    vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
    vec4 sz1 = step(gz1, vec4(0.0));
    gx1 -= sz1 * (step(0.0, gx1) - 0.5);
    gy1 -= sz1 * (step(0.0, gy1) - 0.5);

    vec3 g000 = vec3(gx0.x,gy0.x,gz0.x);
    vec3 g100 = vec3(gx0.y,gy0.y,gz0.y);
    vec3 g010 = vec3(gx0.z,gy0.z,gz0.z);
    vec3 g110 = vec3(gx0.w,gy0.w,gz0.w);
    vec3 g001 = vec3(gx1.x,gy1.x,gz1.x);
    vec3 g101 = vec3(gx1.y,gy1.y,gz1.y);
    vec3 g011 = vec3(gx1.z,gy1.z,gz1.z);
    vec3 g111 = vec3(gx1.w,gy1.w,gz1.w);

    vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g100, g100), dot(g010, g010), dot(g110, g110)));
    g000 *= norm0.x;
    g100 *= norm0.y;
    g010 *= norm0.z;
    g110 *= norm0.w;
    vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g101, g101), dot(g011, g011), dot(g111, g111)));
    g001 *= norm1.x;
    g101 *= norm1.y;
    g011 *= norm1.z;
    g111 *= norm1.w;

    float n000 = dot(g000, Pf0);
    float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
    float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
    float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
    float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
    float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
    float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
    float n111 = dot(g111, Pf1);

    vec3 fade_xyz = fade(Pf0);
    float n_z = mix(mix(n000, n100, fade_xyz.x), mix(n010, n110, fade_xyz.x), fade_xyz.y);
    float n_dz = mix(mix(n001, n101, fade_xyz.x), mix(n011, n111, fade_xyz.x), fade_xyz.y);
    return 2.2 * mix(n_z, n_dz, fade_xyz.z);
  }

  void main() {
    // Canvas renders at 0.5x CSS resolution, so pixelSize 5.0 matches 10px CSS blocks with 4x–16x less GPU work.
    float pixelSize = 5.0;
    vec2 grid = max(uResolution / pixelSize, vec2(1.0));
    vec2 pixelatedUv = floor(vUv * grid) / grid;

    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 correctedUv = (pixelatedUv - 0.5) * vec2(aspect, 1.0) + 0.5;
    float maxDistance = length(vec2(aspect, 1.0)) * 0.5;

    vec2 displacedUv = correctedUv + cnoise(vec3(correctedUv * 5.0, uTime * 0.1));
    float strength = cnoise(vec3(displacedUv * 5.0, uTime * 0.2));

    float d = length(correctedUv - 0.5);
    float normalizedDistance = d / maxDistance;

    float radialGradient = normalizedDistance * 12.5 + (1.0 - uTransition) * 2.0 - 15.0 * uTransition;
    float rawStrength = strength + radialGradient;
    strength = clamp(rawStrength, 0.0, 1.0);

    float edge = smoothstep(0.0, 0.7, rawStrength) * smoothstep(2.5, 0.7, rawStrength);
    edge *= min(uTransition * 5.0, 1.0);

    vec3 deepMidnightColor = uBorderColor * 0.015;
    vec3 richGlowingColor = uBorderColor * 1.5;
    vec3 edgeColor = mix(deepMidnightColor, richGlowingColor, sin(uTime * 1.5) * 0.5 + 0.5);

    vec3 baseBlack = vec3(0.0);
    vec3 planeColor = mix(baseBlack, edgeColor * 6.5, edge);
    float finalAlpha = max(strength, edge);

    gl_FragColor = vec4(planeColor, finalAlpha);
  }
`;

const PRELOAD_STORAGE_KEY = "miux_preloaded";
const AUTO_REVEAL_SECONDS = 8;
const WEBGL_DISSOLVE_MS = 1800;
const LITE_DISSOLVE_MS = 650;
const RENDER_SCALE = 0.5;

function isPcDevice(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(min-width: 1024px) and (hover: hover) and (pointer: fine)")
      .matches === true
  );
}

interface NetworkInfo {
  saveData?: boolean;
  effectiveType?: string;
}

interface DeviceNavigator extends Navigator {
  deviceMemory?: number;
  connection?: NetworkInfo;
}

function isLowEndDevice(): boolean {
  if (typeof window === "undefined") return true;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return true;
  const nav = navigator as DeviceNavigator;
  if (nav.connection?.saveData) return true;
  if (nav.connection?.effectiveType && /2g/i.test(nav.connection.effectiveType)) return true;
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4) return true;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) return true;
  if (window.matchMedia?.("(pointer: coarse)").matches && window.innerWidth < 768) return true;
  return false;
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function SitePreloader() {
  const [visible, setVisible] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [liteMode, setLiteMode] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(AUTO_REVEAL_SECONDS);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const revealStartRef = useRef<number | null>(null);
  const liteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const finish = useCallback(() => {
    if (liteTimerRef.current !== null) {
      clearTimeout(liteTimerRef.current);
      liteTimerRef.current = null;
    }
    setVisible(false);
    document.documentElement.classList.remove("miux-preload-pending");
    try {
      localStorage.setItem(PRELOAD_STORAGE_KEY, "true");
    } catch {}
  }, []);

  const handleReveal = useCallback(() => {
    if (revealStartRef.current !== null) return;
    try {
      localStorage.setItem(PRELOAD_STORAGE_KEY, "true");
    } catch {}
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    revealStartRef.current = performance.now();
    setIsRevealed(true);
    if (liteMode) {
      liteTimerRef.current = setTimeout(finish, LITE_DISSOLVE_MS);
    }
  }, [finish, liteMode]);

  useEffect(() => {
    try {
      if (!isPcDevice() || localStorage.getItem(PRELOAD_STORAGE_KEY) === "true") {
        document.documentElement.classList.remove("miux-preload-pending");
        return;
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads localStorage & hardware hints unavailable during SSR
      setLiteMode(isLowEndDevice());
      setSecondsLeft(AUTO_REVEAL_SECONDS);
      setVisible(true);
      document.documentElement.classList.remove("miux-preload-pending");
    } catch {
      document.documentElement.classList.remove("miux-preload-pending");
      setVisible(false);
    }
  }, []);

  // Basic 8-second auto-reveal timer so the dissolve effect triggers automatically if the user doesn't click.
  useEffect(() => {
    if (!visible || isRevealed) return;
    const intervalId = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    const timeoutId = setTimeout(() => {
      setSecondsLeft(0);
      handleReveal();
    }, AUTO_REVEAL_SECONDS * 1000);
    return () => {
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    };
  }, [visible, isRevealed, handleReveal]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " " || event.key === "Escape") {
        event.preventDefault();
        handleReveal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (liteTimerRef.current !== null) {
        clearTimeout(liteTimerRef.current);
        liteTimerRef.current = null;
      }
    };
  }, [visible, handleReveal]);

  // Only spin up lightweight raw WebGL1 during the actual dissolve on capable devices (zero idle GPU loop).
  useEffect(() => {
    if (!visible || !isRevealed || liteMode) return;
    const canvas = canvasRef.current;
    if (!canvas) {
      finish();
      return;
    }

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: true,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: "low-power",
    });
    if (!gl) {
      finish();
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vert || !frag || !program) {
      finish();
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      gl.deleteProgram(program);
      finish();
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uTransition = gl.getUniformLocation(program, "uTransition");
    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uBorderColor = gl.getUniformLocation(program, "uBorderColor");

    // #f97316 in normalized RGB
    gl.uniform3f(uBorderColor, 249 / 255, 115 / 255, 22 / 255);
    gl.clearColor(0, 0, 0, 0);

    const syncSize = () => {
      const w = Math.max(1, Math.round(window.innerWidth * RENDER_SCALE));
      const h = Math.max(1, Math.round(window.innerHeight * RENDER_SCALE));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uResolution, w, h);
    };

    syncSize();
    window.addEventListener("resize", syncSize, { passive: true });

    const startTime = revealStartRef.current ?? performance.now();
    let rafId = 0;
    let alive = true;

    const tick = (now: number) => {
      if (!alive) return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / WEBGL_DISSOLVE_MS);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, elapsed * 0.001);
      gl.uniform1f(uTransition, easeInOutQuad(progress));
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (progress >= 1) {
        finish();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      alive = false;
      window.removeEventListener("resize", syncSize);
      cancelAnimationFrame(rafId);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [visible, isRevealed, liteMode, finish]);

  if (!visible) return null;

  return (
    <div
      id="loader"
      role="status"
      aria-live="polite"
      onClick={handleReveal}
      className={`fixed inset-0 z-[10000] flex h-dvh w-full touch-manipulation items-center justify-center select-none ${
        isRevealed ? "pointer-events-none" : "pointer-events-auto cursor-pointer"
      }`}
    >
      <span className="sr-only">Loading Miux Studio — click anywhere to enter</span>

      {/* Solid CSS backdrop while idle or in low-end lite mode (zero idle WebGL/GPU cost) */}
      {(liteMode || !isRevealed) && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 z-[1] bg-black transition-[opacity,transform] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] ${
            isRevealed ? "scale-[1.03] opacity-0" : "scale-100 opacity-100"
          }`}
        >
          <div
            className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.22)_0%,transparent_58%)] transition-opacity duration-500 ${
              isRevealed ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      )}

      {/* Lightweight raw WebGL dissolve canvas mounted only during reveal on capable devices */}
      {!liteMode && isRevealed && (
        <canvas
          id="loader-canvas"
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 z-[1] h-full w-full"
        />
      )}

      <div
        className={`relative z-[2] flex cursor-pointer flex-col items-center gap-3 text-center text-white transition-all duration-500 ease-in-out ${
          isRevealed ? "-translate-y-[25px] opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        <span className="tabular-nums text-3xl font-light tracking-[0.14em] text-white/95">
          {String(secondsLeft).padStart(2, "0")}
        </span>
        <p className="text-xs tracking-[0.16em] text-white/60 uppercase">
          CLICK TO REVEAL
        </p>
      </div>
    </div>
  );
}

export default SitePreloader;
