'use client';

import { useEffect, useRef, type RefObject } from 'react';

/** how long one gust takes to carry the old photograph off and settle the new one (the design kit caps motion at 400 ms) */
const DURATION = 400;

const vertex = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  // uv runs from the top left, like the photograph
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

/**
 * A front of wind crosses the frame from the top right to the bottom left. Ahead of it the old photograph stands;
 * inside it the old one is carried down-wind and the new one blown in, both drawn out into streaks along the wind,
 * with thin gold lines where the streaks run hardest; behind it the new photograph stands still.
 * At p = 0 the output is exactly the old photograph, at p = 1 exactly the new one.
 */
const fragment = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec4 uFromFit;
uniform vec4 uToFit;
uniform float uP;
uniform float uTime;
uniform vec3 uGold;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec2 cover(vec2 uv, vec4 fit) { return uv * fit.xy + fit.zw; }

void main() {
  vec2 uv = vUv;
  float s = ((1.0 - uv.x) + uv.y) * 0.5;   /* along the wind: 0 top right, 1 bottom left */
  float q = (uv.x + uv.y) * 0.5;           /* across the wind */
  /* the front: broad, soft gusts across the wind */
  float g = noise(vec2(q * 9.0, s * 0.8 - uTime * 0.3)) * 0.7 + noise(vec2(q * 23.0, s * 1.6)) * 0.3;
  /* the streaks: fine and long, drawn out along the wind */
  float st = noise(vec2(q * 140.0, s * 1.2 - uTime * 0.8));
  float bend = sin(q * 6.0 + uTime * 0.4) * 0.04;
  const float W = 0.42;
  float front = mix(-0.22, 1.66, uP);   /* every pixel is wholly old at p = 0 and wholly new at p = 1 */
  float local = clamp((front - s - bend) / W + (g - 0.5) * 0.8, 0.0, 1.0);

  vec2 dir = vec2(-0.7071, 0.7071);        /* south-west, with uv running down */
  float amt = 0.05 + 0.09 * st;
  vec2 offOld = dir * local * amt;
  vec2 offNew = dir * (1.0 - local) * amt;
  /* a short smear along the wind where the front is, so the air reads as motion */
  float band = smoothstep(0.0, 0.5, local) * (1.0 - smoothstep(0.5, 1.0, local));
  vec2 smear = dir * band * 0.035;
  vec3 a = vec3(0.0), b = vec3(0.0);
  for (int k = 0; k < 5; k++) {
    float f = float(k) / 4.0 - 0.5;
    a += texture2D(uFrom, cover(uv - offOld + smear * f, uFromFit)).rgb;
    b += texture2D(uTo, cover(uv + offNew + smear * f, uToFit)).rgb;
  }
  a /= 5.0; b /= 5.0;
  vec3 col = mix(a, b, smoothstep(0.3, 0.7, local));

  float line = smoothstep(0.86, 0.98, st);
  col = mix(col, uGold, band * band * line * 0.9);
  gl_FragColor = vec4(col, 1.0);
}`;

type Texture = { tex: WebGLTexture; w: number; h: number };
type Gl = {
  gl: WebGLRenderingContext;
  uni: Record<'uFrom' | 'uTo' | 'uFromFit' | 'uToFit' | 'uP' | 'uTime' | 'uGold', WebGLUniformLocation | null>;
};

function setup(canvas: HTMLCanvasElement): Gl | null {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false });
  if (!gl) return null;
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src); gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = shader(gl.VERTEX_SHADER, vertex), fs = shader(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const at = (n: string) => gl.getUniformLocation(prog, n);
  const uni = { uFrom: at('uFrom'), uTo: at('uTo'), uFromFit: at('uFromFit'), uToFit: at('uToFit'), uP: at('uP'), uTime: at('uTime'), uGold: at('uGold') };
  gl.uniform1i(uni.uFrom, 0); gl.uniform1i(uni.uTo, 1);
  gl.uniform3f(uni.uGold, 216 / 255, 184 / 255, 120 / 255);
  return { gl, uni };
}

/** object-fit: cover, as a scale and offset on the texture coordinates */
function fit(frameW: number, frameH: number, t: Texture): [number, number, number, number] {
  const a = frameW / frameH, i = t.w / t.h;
  if (i > a) { const sx = a / i; return [sx, 1, (1 - sx) / 2, 0]; }
  const sy = i / a; return [1, sy, 0, (1 - sy) / 2];
}

/** a gust arrives at once and dies away slowly */
const ease = (t: number) => 1 - (1 - t) ** 2.4;

/**
 * Variant "gust": the photo frame changes photographs in a gust of the amihan instead of a wipe. The photograph
 * stack under the canvas shows `shown`; the canvas covers it only while a gust runs, and hands back with `onSettled`
 * once its last frame is exactly the new photograph. Without WebGL, or with reduced motion, `onSettled` is called at
 * once and the stack's own wipe runs.
 */
export function GustFrame({ active, shown, onSettled, frame, stop }: {
  active: string; shown: string; onSettled: (slug: string) => void; frame: RefObject<HTMLDivElement | null>;
  /** set here: ends a running gust at once and hides the canvas, so the photograph in hand can be the details
   *  dialog's morph source; the caller then shows that photograph itself */
  stop: RefObject<(() => void) | null>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef<{
    gl: Gl | null | undefined; textures: Map<string, Promise<Texture | null>>; running: boolean; stopped: boolean;
    want: string; shown: string;
  }>({ gl: undefined, textures: new Map(), running: false, stopped: false, want: active, shown });
  state.current.want = active;
  state.current.shown = shown;

  useEffect(() => {
    stop.current = () => {
      const s = state.current;
      if (!s.running) return;
      s.stopped = true;
      if (ref.current) delete ref.current.dataset.run;
    };
    return () => { stop.current = null; };
  }, [stop]);

  useEffect(() => {
    const s = state.current;
    const canvas = ref.current;
    if (!canvas || s.running || active === s.shown) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (s.gl === undefined && !calm) s.gl = setup(canvas);
    // the frame's own wipe stands down once the gust can run (v2.css)
    if (s.gl) canvas.dataset.ready = '';
    const g = s.gl;
    if (!g || calm || !canvas.offsetParent) { onSettled(active); return; }
    const { gl, uni } = g;

    /** a place's photograph as a texture, read from the frame's own <img> (lazy ones load here) */
    const texture = (slug: string) => {
      let t = s.textures.get(slug);
      if (!t) {
        const img = frame.current?.querySelector<HTMLImageElement>(`[data-slug="${slug}"] img`);
        const src = img?.currentSrc || img?.src;
        t = !src ? Promise.resolve(null) : (async () => {
          try {
            const im = new Image();
            im.src = src;
            await im.decode();
            const tex = gl.createTexture()!;
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            return { tex, w: im.naturalWidth, h: im.naturalHeight };
          } catch {
            // a photograph that will not decode or upload: that change falls back to a plain swap
            s.textures.delete(slug);
            return null;
          }
        })();
        s.textures.set(slug, t);
      }
      return t;
    };

    /** one gust from the photograph on show to the one in hand; then the next, if the reading line moved on */
    const gust = async (from: string, to: string) => {
      s.running = true; s.stopped = false;
      const [a, b] = await Promise.all([texture(from), texture(to)]);
      // stopped (the details dialog is opening from this photograph): the caller has already shown it
      if (s.stopped) { s.running = false; return; }
      if (!a || !b) {
        s.running = false; onSettled(to);
        // the reading line may have moved on while the photograph failed to load
        requestAnimationFrame(() => { if (s.want !== to && !s.running) gust(to, s.want); });
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.tex);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.tex);
      gl.uniform4fv(uni.uFromFit, fit(w, h, a));
      gl.uniform4fv(uni.uToFit, fit(w, h, b));
      const t0 = performance.now();
      await new Promise<void>((done) => {
        const draw = (now: number) => {
          if (s.stopped) { done(); return; }
          const t = Math.min(1, (now - t0) / DURATION);
          gl.uniform1f(uni.uP, ease(t));
          gl.uniform1f(uni.uTime, (now - t0) / 1000);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          if (t === 0 || canvas.dataset.run === undefined) canvas.dataset.run = '';
          if (t < 1) requestAnimationFrame(draw); else done();
        };
        requestAnimationFrame(draw);
      });
      if (s.stopped) { s.running = false; return; }
      onSettled(to);
      // the stack under the canvas now shows `to` as well: hand back after it has painted
      requestAnimationFrame(() => requestAnimationFrame(() => {
        delete canvas.dataset.run;
        s.running = false;
        if (s.want !== to) gust(to, s.want);
      }));
    };
    gust(s.shown, active);
  }, [active, frame, onSettled]);

  return <canvas ref={ref} className="v2-gust" aria-hidden="true" />;
}
