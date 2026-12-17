import { useEffect, useMemo, useRef } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { SkillGalleryCard } from '../../data/communityData';

/*
 * WebGL2 Cylindrical Barrel Carousel (adapted cleanly from Originkit BarrelCarousel)
 * Renders all Skill Category cards wrapped around a 3D cylindrical barrel using
 * a single TEXTURE_2D_ARRAY, vertex-shader cylinder warp, foreshortening,
 * velocity-coupled motion shutter blur, and background-matched depth wash.
 */

const REF_W = 728;
const REF_H = 754;
const TEX_W = 1024;
const TEX_H = 1280;
const LOD_BIAS = '-0.5';
const TILT_CAM = 1400;

const CARD_GAP = 28;
const GRID_X = 96;
const GRID_Y = 16;

const DRAG_OMEGA = 34;
const SNAP_OMEGA = 9.5;
const STEP = 1 / 120;

const DISPLAY_FONT =
  '"Bricolage Grotesque Variable", "Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO_FONT = '"IBM Plex Mono", ui-monospace, SFMono-Regular, Consolas, monospace';

const FOCUS_RING =
  '[data-carousel-root]:focus-visible{outline:1px solid rgba(255,255,255,0.32)!important;outline-offset:-2px}';

export interface CarouselPlacement {
  x?: number;
  y?: number;
  angle?: number;
  tilt?: number;
}

const DEFAULT_PLACEMENT: Required<CarouselPlacement> = { x: 0, y: 0, angle: 0, tilt: 0 };

const DEFAULT_ADVANCED = {
  cardWash: 0.16,
  turnWash: 0.37,
  washFrom: 0.33,
};

type Advanced = Partial<typeof DEFAULT_ADVANCED>;

export interface SkillBarrelCarouselProps {
  cards: SkillGalleryCard[];
  background?: string;
  washBackground?: string;
  spacing?: number;
  cardWidth?: number;
  cardHeight?: number;
  radius?: number;
  placement?: CarouselPlacement;
  curve?: number;
  perspective?: number;
  sideWash?: number;
  motionBlur?: number;
  dragSensitivity?: number;
  scrollSensitivity?: number;
  autoplay?: boolean;
  autoplayDelay?: number;
  jumpRequest?: { index: number; nonce: number } | null;
  advanced?: Advanced;
  style?: CSSProperties;
}

function roundBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
): void {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Paints one Skill Category card onto TEX_W x TEX_H buffer styled in the card's logical coordinate space (w x h). */
function paintSkillCard(
  ctx: CanvasRenderingContext2D,
  card: SkillGalleryCard,
  w: number,
  h: number
): void {
  const sx = TEX_W / w;
  const sy = TEX_H / h;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';

  // Base dark obsidian gradient + accent radial light
  const baseGrad = ctx.createLinearGradient(0, 0, 0, TEX_H);
  baseGrad.addColorStop(0, '#191c23');
  baseGrad.addColorStop(1, '#0d0f13');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  ctx.setTransform(sx, 0, 0, sy, 0, 0);

  // Accent radial glow top-right
  const glow = ctx.createRadialGradient(w * 0.85, h * 0.14, 0, w * 0.85, h * 0.14, w * 0.85);
  glow.addColorStop(0, hexToRgba(card.accent, 0.24));
  glow.addColorStop(0.55, hexToRgba(card.accent, 0.06));
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Secondary subtle bottom-left ambient wash
  const glow2 = ctx.createRadialGradient(w * 0.15, h * 0.88, 0, w * 0.15, h * 0.88, w * 0.7);
  glow2.addColorStop(0, hexToRgba(card.accent, 0.12));
  glow2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, w, h);

  // Subtle blueprint grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.038)';
  ctx.lineWidth = 1;
  for (let gx = 28; gx < w; gx += 28) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 28; gy < h; gy += 28) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Hairline inner border frame
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.4;
  roundBox(ctx, 1.5, 1.5, w - 3, h - 3, 14);
  ctx.stroke();

  const pad = 26;

  // Top badge: "01 / SKILL"
  const badgeText = `${card.index} / SKILL`;
  ctx.font = `500 13px ${MONO_FONT}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const badgeW = ctx.measureText(badgeText).width + 22;
  ctx.fillStyle = hexToRgba(card.accent, 0.14);
  roundBox(ctx, pad, pad, badgeW, 30, 6);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(card.accent, 0.45);
  ctx.lineWidth = 1.1;
  roundBox(ctx, pad, pad, badgeW, 30, 6);
  ctx.stroke();

  ctx.fillStyle = card.accent;
  ctx.fillText(badgeText, pad + 11, pad + 16);

  // Accent dot right corner
  ctx.beginPath();
  ctx.arc(w - pad - 6, pad + 15, 5, 0, Math.PI * 2);
  ctx.fillStyle = card.accent;
  ctx.fill();

  // Large faded index numeral top-right aesthetic accent
  ctx.font = `600 66px ${DISPLAY_FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,0.055)';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText(card.index, w - pad, pad + 42);
  ctx.textAlign = 'left';

  // Category Title
  ctx.font = `600 31px ${DISPLAY_FONT}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'top';
  const titleLines = wrapLines(ctx, card.category, w - pad * 2);
  let titleY = pad + 56;
  for (const line of titleLines) {
    ctx.fillText(line, pad, titleY);
    titleY += 36;
  }

  // Subtle divider line below title
  const divY = titleY + 12;
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, divY);
  ctx.lineTo(w - pad, divY);
  ctx.stroke();

  // Architectural domain summary copy
  let summaryEndY = divY + 16;
  if (card.summary) {
    ctx.font = `400 14.5px ${DISPLAY_FONT}`;
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.textBaseline = 'top';
    const summaryLines = wrapLines(ctx, card.summary, w - pad * 2);
    for (const sLine of summaryLines) {
      ctx.fillText(sLine, pad, summaryEndY);
      summaryEndY += 20;
    }
  }

  // Skill Pills layout in lower half
  const pillH = 34;
  const pillGapX = 9;
  const pillGapY = 10;
  ctx.font = `500 14px ${MONO_FONT}`;
  ctx.textBaseline = 'middle';

  let px = pad;
  // Measure total pill rows so they anchor cleanly
  const rows: Array<Array<{ label: string; w: number }>> = [[]];
  for (const skill of card.skills) {
    const label = skill;
    const sw = Math.min(w - pad * 2, ctx.measureText(label).width + 24);
    const curRow = rows[rows.length - 1];
    const usedW = curRow.reduce((sum, it) => sum + it.w + pillGapX, 0);
    if (curRow.length > 0 && usedW + sw > w - pad * 2) {
      rows.push([{ label, w: sw }]);
    } else {
      curRow.push({ label, w: sw });
    }
  }

  const totalPillsH = rows.length * pillH + (rows.length - 1) * pillGapY;
  const footH = 26;
  let py = Math.max(summaryEndY + 16, h - pad - footH - totalPillsH - 18);

  for (const row of rows) {
    px = pad;
    for (const pill of row) {
      ctx.fillStyle = 'rgba(255,255,255,0.065)';
      roundBox(ctx, px, py, pill.w, pillH, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1;
      roundBox(ctx, px, py, pill.w, pillH, 7);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillText(pill.label, px + 12, py + pillH / 2 + 1, pill.w - 24);
      px += pill.w + pillGapX;
    }
    py += pillH + pillGapY;
  }

  // Bottom footer bar text
  ctx.font = `400 12px ${MONO_FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`${card.skills.length} CORE CAPABILITIES`, pad, h - pad);

  ctx.textAlign = 'right';
  ctx.fillStyle = hexToRgba(card.accent, 0.85);
  ctx.fillText('PRODUCTION STACK', w - pad, h - pad);
  ctx.textAlign = 'left';

  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// -------------------------------------------------------------------- shaders

const VS_HEAD = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uView;
uniform vec2 uCentre;
uniform vec4 uPlace;
uniform vec2 uShift;
vec4 toClip(vec2 p) {
    vec2 q = vec2(uPlace.x * p.x - uPlace.y * p.y, uPlace.y * p.x + uPlace.x * p.y);
    float w = 1.0 - q.y * uPlace.z / ${TILT_CAM.toFixed(1)};
    q.y *= uPlace.w;
    vec2 o = uCentre + uShift;
    return vec4(2.0 * (q.x + o.x * w) / uView.x - w, w - 2.0 * (q.y + o.y * w) / uView.y, 0.0, w);
}
`;

const FS_HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;
uniform sampler2DArray uTex;
uniform float uLayer;
uniform vec4 uCrop;
uniform vec2 uSize;
uniform float uRadius;
uniform float uAlpha;
out vec4 outColor;
float rrect(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec2 cropUv(vec2 uv) { return uCrop.xy + uv * uCrop.zw; }
float cardCover(vec2 uv) {
    float d = rrect((uv - 0.5) * uSize, uSize * 0.5, uRadius);
    float w = max(length(vec2(dFdx(d), dFdy(d))), 1e-4);
    return clamp(-d / w, 0.0, 1.0);
}
`;

const MESH_VS =
  VS_HEAD +
  `
in vec2 aP;
uniform vec2 uSize;
uniform vec4 uPose;
uniform vec2 uDrum;
out vec2 vUv;
out float vPhi;
void main() {
    vUv = aP + 0.5;
    vec2 s = aP * uSize;
    float phi = clamp((uPose.x + s.x) / uDrum.x, -1.5708, 1.5708);
    float z = uDrum.x * (1.0 - cos(phi));
    float k = uDrum.y / (uDrum.y + z);
    vec2 p = vec2(uDrum.x * sin(phi), s.y) * k;
    vPhi = phi;
    gl_Position = toClip(p);
}
`;

const MESH_FS =
  FS_HEAD +
  `
in vec2 vUv;
in float vPhi;
uniform float uBlur;
uniform vec4 uWash;
uniform vec3 uWashTo;
void main() {
    float cover = cardCover(vUv);
    if (cover <= 0.0) discard;
    vec2 uv = cropUv(vUv);
    vec3 col;
#ifdef BLUR
    col = vec3(0.0);
    for (int i = 0; i < BLUR; i++) {
        float t = float(i) / float(BLUR - 1) - 0.5;
        col += texture(uTex, vec3(uv.x + t * uBlur, uv.y, uLayer), BLUR < 9 ? 1.2 : 0.0).rgb;
    }
    col /= float(BLUR);
#else
    col = texture(uTex, vec3(uv, uLayer), ${LOD_BIAS}).rgb;
#endif
    col = mix(col, uWashTo, clamp(uWash.x * (uWash.y + uWash.z * max(abs(vPhi) - uWash.w, 0.0)), 0.0, 1.0));
    float a = cover * uAlpha;
    outColor = vec4(col * a, a);
}
`;

type Uniforms = Record<string, WebGLUniformLocation | null>;

interface Prog {
  id: WebGLProgram;
  loc: Uniforms;
  last: Record<string, Float64Array>;
}

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

function makeProgram(
  gl: WebGL2RenderingContext,
  vs: string,
  fs: string,
  defines: string,
  attribs: string[]
): Prog | null {
  const inject = (src: string) =>
    src.replace('precision highp float;', `precision highp float;\n${defines}`);
  const v = compile(gl, gl.VERTEX_SHADER, inject(vs));
  const f = compile(gl, gl.FRAGMENT_SHADER, inject(fs));
  const id = gl.createProgram();
  if (!v || !f || !id) return null;
  gl.attachShader(id, v);
  gl.attachShader(id, f);
  attribs.forEach((a, i) => gl.bindAttribLocation(id, i, a));
  gl.linkProgram(id);
  if (!gl.getProgramParameter(id, gl.LINK_STATUS)) {
    return null;
  }
  gl.deleteShader(v);
  gl.deleteShader(f);
  return { id, loc: {}, last: {} };
}

function slot(gl: WebGL2RenderingContext, p: Prog, name: string): Float64Array {
  let s = p.last[name];
  if (!s) {
    p.loc[name] = gl.getUniformLocation(p.id, name);
    s = p.last[name] = new Float64Array(4).fill(NaN);
  }
  return s;
}

function set1(gl: WebGL2RenderingContext, p: Prog, name: string, a: number): void {
  const s = slot(gl, p, name);
  if (s[0] === a) return;
  s[0] = a;
  gl.uniform1f(p.loc[name], a);
}

function set2(gl: WebGL2RenderingContext, p: Prog, name: string, a: number, b: number): void {
  const s = slot(gl, p, name);
  if (s[0] === a && s[1] === b) return;
  s[0] = a;
  s[1] = b;
  gl.uniform2f(p.loc[name], a, b);
}

function set3(
  gl: WebGL2RenderingContext,
  p: Prog,
  name: string,
  a: number,
  b: number,
  c: number
): void {
  const s = slot(gl, p, name);
  if (s[0] === a && s[1] === b && s[2] === c) return;
  s[0] = a;
  s[1] = b;
  s[2] = c;
  gl.uniform3f(p.loc[name], a, b, c);
}

function set4(
  gl: WebGL2RenderingContext,
  p: Prog,
  name: string,
  a: number,
  b: number,
  c: number,
  d: number
): void {
  const s = slot(gl, p, name);
  if (s[0] === a && s[1] === b && s[2] === c && s[3] === d) return;
  s[0] = a;
  s[1] = b;
  s[2] = c;
  s[3] = d;
  gl.uniform4f(p.loc[name], a, b, c, d);
}

function seti(gl: WebGL2RenderingContext, p: Prog, name: string, a: number): void {
  const s = slot(gl, p, name);
  if (s[0] === a) return;
  s[0] = a;
  gl.uniform1i(p.loc[name], a);
}

function parseColour(input: string): [number, number, number, number] {
  if (typeof document === 'undefined') return [0.067, 0.067, 0.067, 1];
  const c = document.createElement('canvas').getContext('2d');
  if (!c) return [0.067, 0.067, 0.067, 1];
  c.fillStyle = '#000';
  c.fillStyle = input;
  c.fillRect(0, 0, 1, 1);
  const d = c.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255];
}

function whenFontReady(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return Promise.resolve();
  const timeout = new Promise<void>((r) => window.setTimeout(r, 800));
  return Promise.race([document.fonts.ready.then(() => undefined), timeout]);
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function resolveFx(
  curve: number,
  perspective: number,
  sideWash: number,
  motionBlur: number,
  advanced: Advanced | undefined
) {
  const adv = { ...DEFAULT_ADVANCED, ...advanced };
  return {
    radius: 488 * (5 / Math.max(curve, 0.2)),
    camera: 1117 * (5 / Math.max(perspective, 0.2)),
    wash: sideWash / 5,
    cardWash: adv.cardWash,
    turnWash: adv.turnWash,
    washFrom: adv.washFrom,
    shutter: motionBlur / 5,
  };
}

type Fx = ReturnType<typeof resolveFx>;

interface LiveProps {
  cards: SkillGalleryCard[];
  spacing: number;
  cardWidth: number;
  cardHeight: number;
  radius: number;
  placement: Required<CarouselPlacement>;
  dragSensitivity: number;
  scrollSensitivity: number;
  autoplay: boolean;
  autoplayDelay: number;
  bg: [number, number, number, number];
  fx: Fx;
}

export function SkillBarrelCarousel({
  cards,
  background = 'transparent',
  washBackground = '#111111',
  spacing = 5.4,
  cardWidth = 360,
  cardHeight = 450,
  radius = 16,
  placement,
  curve = 4.6,
  perspective = 5.2,
  sideWash = 5.2,
  motionBlur = 5,
  dragSensitivity = 5,
  scrollSensitivity = 5,
  autoplay = true,
  autoplayDelay = 2.6,
  jumpRequest,
  advanced,
  style,
}: SkillBarrelCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wakeRef = useRef<() => void>(() => undefined);
  const autoRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    if (!jumpRequest) return;
    const api = rootRef.current as (HTMLDivElement & { carouselJump?: (idx: number) => void }) | null;
    api?.carouselJump?.(jumpRequest.index);
  }, [jumpRequest]);

  const place = { ...DEFAULT_PLACEMENT, ...placement };
  const cardKey = cards.map((c) => `${c.id}:${c.skills.join(',')}`).join('|');
  const bg = useMemo(() => parseColour(washBackground), [washBackground]);
  const fx = resolveFx(curve, perspective, sideWash, motionBlur, advanced);

  const live = useRef<LiveProps | null>(null);
  live.current = {
    cards,
    spacing,
    cardWidth,
    cardHeight,
    radius,
    placement: place,
    dragSensitivity,
    scrollSensitivity,
    autoplay,
    autoplayDelay,
    bg,
    fx,
  };

  useEffect(() => autoRef.current(), [autoplay, autoplayDelay]);

  const liveKey = JSON.stringify([
    cards.length,
    spacing,
    cardWidth,
    cardHeight,
    radius,
    place,
    bg,
    fx,
  ]);
  useEffect(() => wakeRef.current(), [liveKey]);

  const paintRef = useRef<{ cards: SkillGalleryCard[]; cardKey: string; w: number; h: number } | null>(
    null
  );
  paintRef.current = { cards, cardKey, w: cardWidth, h: cardHeight };
  const repaintRef = useRef<() => void>(() => undefined);
  useEffect(() => repaintRef.current(), [cardKey, cardWidth, cardHeight]);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    const rootEl = rootRef.current;
    if (!canvasEl || !rootEl) return;
    const canvas: HTMLCanvasElement = canvasEl;
    const root: HTMLDivElement = rootEl;

    const glOrNull = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    });
    if (!glOrNull) return;
    const gl = glOrNull;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const stillMotion = () => !!reduced?.matches;

    let pos = 0;
    let vel = 0;
    let target = 0;
    let dragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartPos = 0;
    let dragNowX = 0;
    let dragNowY = 0;
    let dragScale = 1;
    let dragStartAt = 0;
    let lastWheel = 0;
    let wheelActive = false;
    let visible = true;
    let hidden = document.hidden;
    let viewW = 1;
    let viewH = 1;
    let cssK = 1;
    let cssW = 1;
    let cssH = 1;
    let shown = 1;
    let pendingSize = true;
    let lost = false;

    let tex: WebGLTexture | null = null;
    let progs: Record<string, Prog | null> = {};
    let gridVao: WebGLVertexArrayObject | null = null;
    let gridIndices = 0;
    const layerReady: boolean[] = [];

    const scratch = document.createElement('canvas');
    scratch.width = TEX_W;
    scratch.height = TEX_H;
    const scratchCtx = scratch.getContext('2d', { willReadFrequently: true });

    let layers = 0;
    function allocateCards(): void {
      const want = Math.max(1, live.current?.cards.length ?? 1);
      if (tex) gl.deleteTexture(tex);
      tex = gl.createTexture();
      layers = want;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      const levels = Math.floor(Math.log2(Math.max(TEX_W, TEX_H))) + 1;
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, TEX_W, TEX_H, want);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
      if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      layerReady.length = 0;
      for (let i = 0; i < want; i++) layerReady.push(false);
    }

    function buildGL(): boolean {
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

      progs = {
        drum: makeProgram(gl, MESH_VS, MESH_FS, '', ['aP']),
        drumBlur: makeProgram(gl, MESH_VS, MESH_FS, '#define BLUR 9', ['aP']),
        drumBlurLite: makeProgram(gl, MESH_VS, MESH_FS, '#define BLUR 4', ['aP']),
      };
      if (Object.values(progs).some((p) => !p)) return false;

      const gx = GRID_X + 1;
      const gy = GRID_Y + 1;
      const verts = new Float32Array(gx * gy * 2);
      for (let j = 0; j < gy; j++) {
        for (let i = 0; i < gx; i++) {
          verts[(j * gx + i) * 2] = i / GRID_X - 0.5;
          verts[(j * gx + i) * 2 + 1] = j / GRID_Y - 0.5;
        }
      }
      const idx = new Uint16Array(GRID_X * GRID_Y * 6);
      let n = 0;
      for (let j = 0; j < GRID_Y; j++) {
        for (let i = 0; i < GRID_X; i++) {
          const a = j * gx + i;
          idx[n++] = a;
          idx[n++] = a + 1;
          idx[n++] = a + gx;
          idx[n++] = a + 1;
          idx[n++] = a + gx + 1;
          idx[n++] = a + gx;
        }
      }
      gridIndices = n;
      gridVao = gl.createVertexArray();
      gl.bindVertexArray(gridVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

      gl.bindVertexArray(null);
      allocateCards();
      return true;
    }

    function upload(source: TexImageSource, layer: number, width: number, height: number): void {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.texSubImage3D(
        gl.TEXTURE_2D_ARRAY,
        0,
        0,
        0,
        layer,
        width,
        height,
        1,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        source
      );
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      layerReady[layer] = true;
    }

    let paintQueue: number[] = [];
    let paintedKey = '';
    let fontReady = false;

    function queueAll(): void {
      const cur = paintRef.current;
      if (!cur) return;
      const n = Math.max(1, cur.cards.length);
      if (n !== layers) allocateCards();
      paintedKey = `${cur.cardKey}|${cur.w}|${cur.h}`;
      paintQueue = [];
      const start = ((Math.round(pos) % n) + n) % n;
      for (let i = 0; i < n; i++) {
        const a = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
        paintQueue.push((((start + a) % n) + n) % n);
      }
      wake();
    }

    function paintNext(): void {
      const cur = paintRef.current;
      if (!cur || !scratchCtx) return;
      const layer = paintQueue.shift();
      if (layer === undefined) return;
      const item = cur.cards[layer % cur.cards.length];
      if (!item) return;
      paintSkillCard(scratchCtx, item, cur.w, cur.h);
      upload(scratch, layer, TEX_W, TEX_H);
    }

    function measure(): void {
      const cw = root.clientWidth;
      const ch = root.clientHeight;
      if (cw < 1 || ch < 1) return;
      cssW = cw;
      cssH = ch;
      cssK = Math.min(cw / REF_W, ch / REF_H);
      const r = root.getBoundingClientRect();
      const ratio = r.width / cw;
      const next = Math.min(2, Math.max(1, ratio));
      if (Math.abs(next - shown) / shown > 0.05) shown = next;
      pendingSize = true;
      wake();
    }

    const QUALITY = [1, 0.85, 0.72, 0.6];
    let quality = 0;

    function applySize(): void {
      pendingSize = false;
      let pr =
        Math.max(2, Math.min(window.devicePixelRatio || 1, 2) * shown) * QUALITY[quality];
      const cap = 4.2e6;
      const area = cssW * cssH * pr * pr;
      if (area > cap) pr *= Math.sqrt(cap / area);
      const bw = Math.max(1, Math.round(cssW * pr));
      const bh = Math.max(1, Math.round(cssH * pr));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      gl.viewport(0, 0, bw, bh);
      viewW = cssW / cssK;
      viewH = cssH / cssK;
    }

    function bindCommon(p: Prog, props: LiveProps, cw: number, ch: number): void {
      gl.useProgram(p.id);
      const pl = props.placement;
      const ang = (pl.angle * Math.PI) / 180;
      const tilt = (pl.tilt * Math.PI) / 180;
      set2(gl, p, 'uView', viewW, viewH);
      set2(gl, p, 'uCentre', viewW / 2, viewH / 2);
      set4(gl, p, 'uPlace', Math.cos(ang), Math.sin(ang), Math.sin(tilt), Math.cos(tilt));
      set2(gl, p, 'uShift', (pl.x / 100) * viewW, (pl.y / 100) * viewH);
      set2(gl, p, 'uSize', cw, ch);
      set1(gl, p, 'uRadius', Math.min(props.radius, Math.min(cw, ch) / 2));
    }

    function drawScene(props: LiveProps): void {
      const fx = props.fx;
      const cw = props.cardWidth;
      const ch = props.cardHeight;
      const n = Math.max(1, layers);
      const base = Math.round(pos);
      const pitch = cw + CARD_GAP * (props.spacing / 5);
      const blurPx = stillMotion() ? 0 : (Math.abs(vel) * pitch * fx.shutter) / 30;
      const p = (
        blurPx > 0.35 ? (quality > 0 ? progs.drumBlurLite : progs.drumBlur) : progs.drum
      ) as Prog;
      const ba = props.bg[3];
      bindCommon(p, props, cw, ch);
      seti(gl, p, 'uTex', 0);
      set1(gl, p, 'uAlpha', 1);
      set1(gl, p, 'uBlur', blurPx / cw);
      set3(
        gl,
        p,
        'uWashTo',
        1 + (props.bg[0] - 1) * ba,
        1 + (props.bg[1] - 1) * ba,
        1 + (props.bg[2] - 1) * ba
      );
      set2(gl, p, 'uDrum', fx.radius, fx.camera);
      gl.bindVertexArray(gridVao);
      let reach = 2;
      for (; reach < 12; reach++) {
        const phi = (pitch * (reach - 0.5)) / fx.radius;
        if (phi > 1.5708) break;
        const k = fx.camera / (fx.camera + fx.radius * (1 - Math.cos(phi)));
        if (fx.radius * Math.sin(phi) * k > viewW / 2) break;
      }
      for (let a = reach; a >= 0; a--) {
        for (let s = -1; s <= 1; s += 2) {
          if (a === 0 && s > 0) continue;
          const i = base + a * s;
          const d = i - pos;
          const layer = ((i % n) + n) % n;
          if (!layerReady[layer]) continue;
          set1(gl, p, 'uLayer', layer);
          set4(gl, p, 'uCrop', 0, 0, 1, 1);
          set4(
            gl,
            p,
            'uWash',
            fx.wash,
            fx.cardWash * clamp01((Math.abs(d) - 0.1) / 0.6),
            fx.turnWash,
            fx.washFrom
          );
          set4(gl, p, 'uPose', pitch * d, 0, 0, 0);
          gl.drawElements(gl.TRIANGLES, gridIndices, gl.UNSIGNED_SHORT, 0);
        }
      }
    }

    let raf = 0;
    let running = false;
    let lastTick = 0;
    let lastMotion = 0;
    let carry = 0;
    let dirty = true;

    const gaps = new Float64Array(9);
    let gapAt = 0;
    let gapN = 0;
    let tick = 0;
    let every = 1;
    let bench = 0;
    let slowSince = 0;
    let probeAt = 0;
    let probeBase = 0;
    let bannedUntil = 0;
    let banLength = 30000;
    let quickSince = 0;
    let climbedAt = 0;
    let drawnAt = 0;
    const medianScratch = new Float64Array(9);

    function median(): number {
      const c = Math.min(gapN, gaps.length);
      if (!c) return 16.7;
      const tmp = medianScratch;
      for (let i = 0; i < c; i++) tmp[i] = gaps[i];
      for (let i = 1; i < c; i++) {
        const v = tmp[i];
        let j = i - 1;
        while (j >= 0 && tmp[j] > v) {
          tmp[j + 1] = tmp[j];
          j--;
        }
        tmp[j + 1] = v;
      }
      return tmp[c >> 1];
    }

    function ladder(now: number, gap: number): void {
      const late = gap > Math.min(every * bench, 33.4) * 1.3;
      if (probeAt && now > probeAt) {
        if (gap > probeBase * 0.87 && quality > 0) {
          quality -= 1;
          pendingSize = true;
          bannedUntil = now + 30000;
        }
        probeAt = 0;
        slowSince = 0;
        return;
      }
      if (!late) {
        slowSince = 0;
        if (!quickSince) quickSince = now;
        if (quality > 0 && now > bannedUntil && now - quickSince > 4000) {
          quality -= 1;
          pendingSize = true;
          quickSince = 0;
          climbedAt = now;
        }
        return;
      }
      quickSince = 0;
      if (now < bannedUntil || quality >= QUALITY.length - 1) return;
      if (!slowSince) slowSince = now;
      if (now - slowSince > 500 && !probeAt) {
        if (climbedAt && now - climbedAt < 3000) {
          bannedUntil = now + banLength;
          banLength *= 2;
        }
        probeBase = gap;
        quality += 1;
        pendingSize = true;
        probeAt = now + 1500;
      }
    }

    function dragPosition(props: LiveProps): number {
      const ang = (props.placement.angle * Math.PI) / 180;
      const along =
        (dragNowX - dragStartX) * Math.cos(ang) + (dragNowY - dragStartY) * Math.sin(ang);
      return dragStartPos - along * dragScale * (props.dragSensitivity / 5);
    }

    function stepMotion(dt: number, props: LiveProps): boolean {
      if (stillMotion()) {
        pos = dragging ? dragPosition(props) : target;
        vel = 0;
        return dragging;
      }
      carry = Math.min(carry + dt, 0.1);
      const follow = dragging ? DRAG_OMEGA : SNAP_OMEGA;
      while (carry >= STEP) {
        carry -= STEP;
        if (dragging) target = dragPosition(props);
        const force = follow * follow * (target - pos) - 2 * follow * vel;
        vel += force * STEP;
        pos += vel * STEP;
      }
      if (!dragging && !wheelActive && Math.abs(target - pos) < 4e-4 && Math.abs(vel) < 4e-3) {
        pos = target;
        vel = 0;
        return false;
      }
      return true;
    }

    function frame(now: number): void {
      raf = 0;
      if (!running) return;
      const props = live.current;
      if (!props || lost || !visible || hidden) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);

      const rawGap = lastTick ? now - lastTick : 16.7;
      lastTick = now;
      if (rawGap > 0 && rawGap < 250) {
        gaps[gapAt] = rawGap;
        gapAt = (gapAt + 1) % gaps.length;
        gapN++;
      }
      const period = median();
      if (!bench || period < bench) bench = period;
      bench += (period - bench) * 0.02;
      const x = 16.7 / Math.max(bench, 1);
      if (x < every - 0.1 || x >= every + 1.1) every = Math.max(1, Math.floor(x + 0.1));
      tick = (tick + 1) % every;
      const onBeat = tick === 0;

      const dt = lastMotion ? Math.min((now - lastMotion) / 1000, 0.05) : 1 / 60;
      lastMotion = now;

      if (wheelActive && now - lastWheel > 140) {
        wheelActive = false;
        target = Math.round(target);
      }

      const active = stepMotion(dt, props);
      const painting = paintQueue.length > 0;

      if (painting) {
        paintNext();
        dirty = true;
      }

      const due = dirty || pendingSize || active;
      if ((active ? onBeat : true) && due) {
        if (pendingSize) applySize();
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        drawScene(props);

        dirty = false;
        if (active && drawnAt) ladder(now, now - drawnAt);
        drawnAt = now;
      }

      if (!active && !painting && !dirty && !pendingSize) {
        running = false;
        lastMotion = 0;
        drawnAt = 0;
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }

    function wake(): void {
      dirty = true;
      if (running || lost || !visible || hidden) return;
      running = true;
      lastTick = 0;
      if (!raf) raf = requestAnimationFrame(frame);
    }
    wakeRef.current = wake;

    let autoTimer = 0;
    function restartAuto(): void {
      window.clearTimeout(autoTimer);
      autoTimer = 0;
      const props = live.current;
      if (!props || !props.autoplay || stillMotion()) return;
      autoTimer = window.setTimeout(() => {
        autoTimer = 0;
        if (!dragging && !wheelActive && visible && !hidden && !lost) {
          target = Math.round(target) + 1;
          wake();
        }
        restartAuto();
      }, Math.max(1, props.autoplayDelay) * 1000);
    }
    autoRef.current = restartAuto;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const props = live.current;
      if (!props) return;
      if (e.pointerType === 'mouse') e.preventDefault();
      const r = root.getBoundingClientRect();
      const worldPerPx = viewW / Math.max(1, r.width);
      dragScale = worldPerPx / 300;
      dragging = true;
      dragStartX = dragNowX = e.clientX;
      dragStartY = dragNowY = e.clientY;
      dragStartAt = performance.now();
      dragStartPos = pos;
      target = pos;
      root.setPointerCapture?.(e.pointerId);
      root.style.cursor = 'grabbing';
      wake();
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      if (e.pointerType === 'mouse' && e.buttons === 0) {
        onUp();
        return;
      }
      dragNowX = e.clientX;
      dragNowY = e.clientY;
      wake();
    };

    const noNativeDrag = (e: Event) => e.preventDefault();

    const onUp = (e?: Event) => {
      if (!dragging) return;
      dragging = false;
      root.style.cursor = 'grab';
      restartAuto();
      const props = live.current;
      const pe = e as PointerEvent | undefined;
      const moved = Math.hypot(dragNowX - dragStartX, dragNowY - dragStartY);
      if (
        props &&
        pe &&
        pe.type === 'pointerup' &&
        moved < 6 &&
        performance.now() - dragStartAt < 500
      ) {
        const r = root.getBoundingClientRect();
        const pl = props.placement;
        const cx = r.left + r.width / 2 + (pl.x / 100) * r.width;
        const cy = r.top + r.height / 2 + (pl.y / 100) * r.height;
        const ang = (pl.angle * Math.PI) / 180;
        const along = (pe.clientX - cx) * Math.cos(ang) + (pe.clientY - cy) * Math.sin(ang);
        target = Math.round(dragStartPos) + (along >= 0 ? 1 : -1);
        wake();
        return;
      }
      target = Math.round(pos + vel * 0.14);
      wake();
    };

    const onWheel = (e: WheelEvent) => {
      const props = live.current;
      if (!props || props.scrollSensitivity <= 0) return;
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (horizontal) e.preventDefault();
      const delta = horizontal ? e.deltaX : e.deltaY;
      target += (delta / 420) * (props.scrollSensitivity / 5);
      wheelActive = true;
      lastWheel = performance.now();
      restartAuto();
      wake();
    };

    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const onRestored = () => {
      lost = false;
      tex = null;
      if (buildGL()) {
        pendingSize = true;
        queueAll();
      }
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) wake();
    };

    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', onUp);
    root.addEventListener('lostpointercapture', onUp);
    root.addEventListener('wheel', onWheel, { passive: false });
    root.addEventListener('dragstart', noNativeDrag);
    root.addEventListener('selectstart', noNativeDrag);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);
    document.addEventListener('visibilitychange', onVisibility);

    const keyTarget = root as HTMLElement & {
      carouselStep?: (dir: number) => void;
      carouselJump?: (layerIdx: number) => void;
    };
    keyTarget.carouselStep = (dir: number) => {
      target = Math.round(target) + dir;
      restartAuto();
      wake();
    };
    keyTarget.carouselJump = (layerIdx: number) => {
      const n = Math.max(1, layers);
      const curRounded = Math.round(target);
      const curMod = ((curRounded % n) + n) % n;
      let delta = layerIdx - curMod;
      if (delta > n / 2) delta -= n;
      if (delta < -n / 2) delta += n;
      target = curRounded + delta;
      restartAuto();
      wake();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(root);
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) wake();
    });
    io.observe(root);

    let cancelled = false;
    if (buildGL()) {
      measure();
      whenFontReady().then(() => {
        if (cancelled) return;
        fontReady = true;
        queueAll();
      });
      restartAuto();
    }

    let repaint = 0;
    repaintRef.current = () => {
      const cur = paintRef.current;
      if (!cur || !fontReady) return;
      if (`${cur.cardKey}|${cur.w}|${cur.h}` === paintedKey) return;
      window.clearTimeout(repaint);
      repaint = window.setTimeout(() => {
        if (!cancelled) queueAll();
      }, 120);
    };

    return () => {
      cancelled = true;
      running = false;
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(repaint);
      window.clearTimeout(autoTimer);
      autoRef.current = () => undefined;
      repaintRef.current = () => undefined;
      ro.disconnect();
      io.disconnect();
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointercancel', onUp);
      root.removeEventListener('lostpointercapture', onUp);
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('dragstart', noNativeDrag);
      root.removeEventListener('selectstart', noNativeDrag);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      document.removeEventListener('visibilitychange', onVisibility);
      wakeRef.current = () => undefined;
    };
  }, []);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const step = (
      rootRef.current as (HTMLDivElement & { carouselStep?: (dir: number) => void }) | null
    )?.carouselStep;
    step?.(e.key === 'ArrowLeft' ? -1 : 1);
  };

  return (
    <div
      ref={rootRef}
      data-carousel-root=""
      tabIndex={0}
      onKeyDown={onKeyDown}
      role="region"
      aria-roledescription="carousel"
      aria-label="Skills barrel carousel. Click either side, drag, scroll or use arrow keys."
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        outline: 'none',
        background,
        cursor: 'grab',
        touchAction: 'pan-y',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        ...style,
      }}
    >
      <style>{FOCUS_RING}</style>
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
}
