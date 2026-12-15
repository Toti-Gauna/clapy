import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, useClapy } from "../../system";
import {
  blockColors,
  clamp,
  CLIP_NONE,
  darkPaper,
  demoTimeline,
  demoWindow,
  farthestCorner,
  FilterDefs,
  gridOrigin,
  lerp,
  oddPx,
  PixelateFilter,
  rectsPath,
  rnd,
  seg,
  TransitionDemo,
  TransitionSfx,
  useCanvas,
  usePixelateReady,
  useSafeId,
  type Point,
  type PresentationProps,
} from "./_shared";

/**
 * «Portal de píxeles», the signature transition. The outgoing scene breaks into chunky pixels; a
 * ragged ring of palette-colored blocks opens from a seed point with the new scene inside it; blocks
 * fly outward and toward the camera while the new scene sharpens.
 *
 * Layers: the exiting scene gets a stepped pixelate filter. The entering scene (on top) is clipped
 * to the cells inside the ring, pixelated at first and sharpening, with a slight zoom-out. A canvas
 * on top draws the ring, the loose blocks ahead of it, a soft halo and the flying shards.
 */
export type PixelPortalOptions = {
  /** Where the portal opens, 0–1 of the frame. */
  seed: Point;
  /** Size of the pixel blocks, in u. */
  blockSize: number;
  sound: boolean;
};

export const PIXEL_PORTAL_DEFAULTS: PixelPortalOptions = { seed: { x: 0.5, y: 0.5 }, blockSize: 36, sound: true };

/** Recommended timing: 30 frames (1 s) at a constant rate; the curves are inside. */
export const pixelPortalTiming = linearTiming({ durationInFrames: 30 });

type Cell = {
  i: number;
  j: number;
  x: number;
  y: number;
  cx: number;
  cy: number;
  /** Ragged distance to the seed. */
  d: number;
  ang: number;
  r: number[];
  sub: number[];
  /** Progress at which the middle of the ring passes over the cell. */
  cross: number;
};

const OPEN_FROM = 0.05;
const OPEN_TO = 0.9;

function openCurve(t: number): number {
  // A quick pop open at the seed, then an accelerating sweep that lands softly past the edges.
  return 0.12 * EASE.out(seg(t, 0, 0.3)) + 0.88 * EASE.inOut(seg(t, 0.08, 1));
}

function front(p: number, B: number, rMax: number) {
  const t = seg(p, OPEN_FROM, OPEN_TO);
  const R = lerp(-2 * B, rMax, openCurve(t));
  const W = B * (1.2 + 3.4 * seg(p, OPEN_FROM, 0.34, EASE.out) - 1.6 * seg(p, 0.6, OPEN_TO));
  return { R, W };
}

/** Blocks of the scenes' pixelation by progress (1 = sharp). */
function exitBlock(p: number, B: number): number {
  if (p < 0.05) return 1;
  if (p < 0.1) return oddPx(B / 4);
  if (p < 0.16) return oddPx(B / 2);
  return B;
}
function enterBlock(p: number, B: number): number {
  if (p < 0.45) return B;
  if (p < 0.56) return oddPx(B * 0.55);
  if (p < 0.66) return oddPx(B * 0.3);
  if (p < 0.76 && B * 0.15 >= 4) return oddPx(B * 0.15);
  return 1;
}

type Block = { x: number; y: number; w: number; h: number; color: string; a: number; rot: number; line: number; z: number };

function PixelPortalPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<PixelPortalOptions>) {
  const { width: W, height: H, palette, u } = useClapy();
  usePixelateReady();
  const filterId = useSafeId("pp");
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const B = oddPx(passedProps.blockSize * u);
  const sx = passedProps.seed.x * W;
  const sy = passedProps.seed.y * H;
  const colors = blockColors(palette);
  const glow = darkPaper(palette);

  // Static grid: positions, ragged distances and random numbers for every cell.
  const geo = useMemo(() => {
    const ox = gridOrigin(W, B);
    const oy = gridOrigin(H, B);
    const cols = Math.ceil((W - ox) / B);
    const rows = Math.ceil((H - oy) / B);
    const J = 2.2 * B;
    const J2 = 1.6 * B;
    const ph1 = rnd("pp-wave", 1) * Math.PI * 2;
    const ph2 = rnd("pp-wave", 2) * Math.PI * 2;
    const cells: Cell[] = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = ox + i * B;
        const y = oy + j * B;
        const cx = x + B / 2;
        const cy = y + B / 2;
        const dist = Math.hypot(cx - sx, cy - sy);
        const ang = Math.atan2(cy - sy, cx - sx);
        const r = Array.from({ length: 18 }, (_, k) => rnd("pp", i, j, k));
        const sub = [0, 1, 2, 3].map((q) => rnd("pp-sub", i, j, q));
        const wave = 0.6 * Math.sin(5 * ang + ph1) + 0.4 * Math.sin(9 * ang + ph2);
        const d = dist + Math.min(1, dist / (5 * B)) * J * wave + (r[0] - 0.5) * J2 * Math.min(1, dist / (2 * B));
        cells.push({ i, j, x, y, cx, cy, d, ang, r, sub, cross: 1 });
      }
    }
    const rMax = farthestCorner(sx, sy, W, H) + J + J2 + 5 * B;
    // Progress at which the middle of the ring reaches each cell (the front only grows).
    const N = 240;
    const mids: number[] = [];
    for (let k = 0; k <= N; k++) {
      const f = front(k / N, B, rMax);
      mids.push(f.R - f.W / 2);
    }
    for (const c of cells) {
      let lo = 0;
      let hi = N;
      if (mids[N] < c.d) {
        c.cross = 2;
        continue;
      }
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (mids[m] >= c.d) hi = m;
        else lo = m;
      }
      c.cross = hi / N;
    }
    return { cells, cols, rows, rMax };
  }, [W, H, B, sx, sy]);

  const active = p > 0 && p < 1;

  // Per frame: which cells show the new scene (clip) and which blocks to draw.
  const frameState = useMemo(() => {
    if (!entering || !active) return null;
    const { R, W: band } = front(p, B, geo.rMax);
    const inner = R - band;
    const slot = Math.floor((p * T) / 2);
    const pick = (v: number) => colors[Math.min(colors.length - 1, Math.floor(v * colors.length))];
    const h1 = Math.floor(B / 2);
    const clip: Array<[number, number, number, number]> = [];
    const halo: Block[] = [];
    const blocks: Block[] = [];
    const shards: Block[] = [];
    let allInside = true;
    let runStart = -1;
    let runRow = -1;
    let runEnd = 0;
    const closeRun = () => {
      if (runStart >= 0) clip.push([runStart, runRow, runEnd - runStart, B]);
      runStart = -1;
    };
    for (const c of geo.cells) {
      if (c.i === 0) closeRun();
      if (c.d < inner) {
        if (runStart < 0) {
          runStart = c.x;
          runRow = c.y;
        }
        runEnd = c.x + B;
      } else {
        closeRun();
        allInside = false;
        if (c.d < R) {
          // The ring: 2×2 sub-blocks that are new scene, palette blocks or still the old scene.
          const k = clamp((R - c.d) / band);
          const pNew = Math.pow(k, 1.5);
          const pOld = 0.5 * (1 - k) * (1 - k);
          for (let q = 0; q < 4; q++) {
            const qx = q % 2;
            const qy = q >> 1;
            const x = c.x + qx * h1;
            const y = c.y + qy * h1;
            const w = qx ? B - h1 : h1;
            const h = qy ? B - h1 : h1;
            const rq = c.sub[q];
            if (rq < pNew) clip.push([x, y, w, h]);
            else if (rq <= 1 - pOld) {
              const flick = c.r[2] < 0.3 ? rnd("pp-f", c.i, c.j, q, slot) : c.r[1];
              blocks.push({ x, y, w, h, color: pick(flick), a: 1, rot: 0, line: 0, z: 0 });
            }
          }
          if (c.r[3] > 0.84 && k > 0.12 && k < 0.88) {
            blocks.push({ x: c.x, y: c.y, w: B, h: B, color: pick(c.r[4]), a: 1, rot: 0, line: 0, z: 0 });
          }
          if (glow && (c.i + c.j) % 2 === 0 && c.r[7] < 0.6) {
            const g = 1 - Math.abs(k - 0.5) * 2;
            halo.push({ x: c.cx - 1.5 * B, y: c.cy - 1.5 * B, w: 3 * B, h: 3 * B, color: pick(c.r[5]), a: 0.16 * g, rot: 0, line: 0, z: 0 });
          }
        } else if (c.d < R + 2.6 * B && p > 0.04) {
          // Loose pixels breaking off ahead of the ring.
          const k2 = 1 - (c.d - R) / (2.6 * B);
          if (c.r[5] < 0.34 * Math.pow(k2, 1.4)) {
            const q = Math.floor(c.r[6] * 4);
            const qx = q % 2;
            const qy = q >> 1;
            blocks.push({
              x: c.x + qx * h1,
              y: c.y + qy * h1,
              w: qx ? B - h1 : h1,
              h: qy ? B - h1 : h1,
              color: pick(c.r[1]),
              a: 1,
              rot: 0,
              line: 0,
              z: 0,
            });
          }
          if (c.r[6] < 0.09 * k2) blocks.push({ x: c.x, y: c.y, w: B, h: B, color: pick(c.r[4]), a: 1, rot: 0, line: 0, z: 0 });
        }
      }
      // Shards: some cells throw a block outward and toward the camera when the ring passes. They
      // stay axis-aligned, opaque and snapped to a sub-grid, like pixels, and blink out at the end.
      if (c.r[8] < 0.14) {
        const life = 0.2 + 0.3 * c.r[9];
        const a = (p - c.cross - 0.03 * c.r[10]) / life;
        if (a >= 0 && a <= 0.78 + 0.22 * c.r[14] && p < 0.9 + 0.07 * c.r[16]) {
          const dir = c.ang + (c.r[10] - 0.5) * 0.9;
          const travel = B * (1.5 + 7 * c.r[11]) * EASE.out(a);
          const z = 1 + (0.5 + 2.4 * c.r[12]) * Math.pow(a, 1.6);
          const push = 1 + 0.16 * (z - 1);
          const q = Math.max(1, B / 3);
          const snap = (v: number) => Math.round(v / q) * q;
          const px = snap(sx + (c.cx - sx) * push + Math.cos(dir) * travel);
          const py = snap(sy + (c.cy - sy) * push + Math.sin(dir) * travel);
          const size = Math.max(q, snap(B * (c.r[13] < 0.45 ? 0.5 : 0.75 + 0.35 * c.r[13]) * z));
          shards.push({
            x: px,
            y: py,
            w: size,
            h: size,
            color: pick(c.r[15]),
            a: 1,
            rot: 0,
            line: c.r[17] < 0.1 ? Math.max(2, 0.12 * B) : 0,
            z,
          });
        }
      }
    }
    closeRun();
    shards.sort((m, n) => m.z - n.z);
    return { clip: allInside ? null : clip, halo, blocks, shards };
  }, [entering, active, p, B, geo, T, colors, glow, sx, sy]);

  const canvasRef = useCanvas(
    (ctx) => {
      if (!frameState) return;
      for (const b of frameState.halo) {
        ctx.globalAlpha = b.a;
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.w, b.h);
      }
      ctx.globalAlpha = 1;
      for (const b of frameState.blocks) {
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.w, b.h);
      }
      for (const s of frameState.shards) {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.globalAlpha = clamp(s.a);
        if (s.line > 0) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.line;
          ctx.strokeRect(-s.w / 2 + s.line / 2, -s.h / 2 + s.line / 2, s.w - s.line, s.h - s.line);
        } else {
          ctx.fillStyle = s.color;
          ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
        }
        ctx.restore();
      }
    },
    [frameState],
  );

  const block = entering ? enterBlock(p, B) : exitBlock(p, B);
  const pixelate = active && block > 1;
  const zoom = entering ? 1 + 0.1 * (1 - EASE.out(seg(p, 0.1, 1))) : 1;
  const clipPath = entering ? (p >= 1 ? undefined : frameState ? (frameState.clip ? (frameState.clip.length ? `path("${rectsPath(frameState.clip)}")` : CLIP_NONE) : undefined) : CLIP_NONE) : undefined;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath }}>
        <AbsoluteFill
          style={{
            transform: zoom !== 1 ? `scale(${zoom})` : undefined,
            transformOrigin: `${sx}px ${sy}px`,
            filter: pixelate ? `url(#${filterId})` : undefined,
          }}
        >
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
      <FilterDefs>{pixelate ? <PixelateFilter id={filterId} cell={block} width={W} height={H} /> : null}</FilterDefs>
      {entering && active ? <canvas ref={canvasRef} width={W} height={H} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "glitch", at: 1, volume: 0.45 },
          { name: "whoosh", at: 0.55 * T - 19, volume: 0.7 },
          { name: "hit", at: 0.3 * T, volume: 0.75 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The pixel portal as a @remotion/transitions presentation. */
export function pixelPortal(options: Partial<PixelPortalOptions> = {}): TransitionPresentation<PixelPortalOptions> {
  return { component: PixelPortalPresentation, props: { ...PIXEL_PORTAL_DEFAULTS, ...options } };
}

function PixelPortalDemo(props: PixelPortalOptions) {
  return <TransitionDemo presentation={pixelPortal(props)} timing={pixelPortalTiming} />;
}

const T = 30;
export const pixelPortalEntry = defineEntry<PixelPortalOptions>({
  id: "tr-pixel-portal",
  category: "transitions",
  title: "Portal de píxeles",
  description:
    "La transición insignia: la escena que sale se rompe en píxeles, un anillo dentado de bloques de color se abre desde un punto con la escena nueva adentro, los bloques vuelan hacia la cámara y la imagen nueva se enfoca.",
  component: PixelPortalDemo,
  defaultProps: PIXEL_PORTAL_DEFAULTS,
  propsDoc: {
    seed: "Punto donde se abre el portal, de 0 a 1 ({ x: 0.5, y: 0.5 } es el centro). Ponelo sobre lo importante de la escena que entra.",
    blockSize: "Tamaño de los bloques de píxel, en u (36 por defecto; 24 es más fino, 60 más grueso).",
    sound: "Si suenan el glitch, el whoosh y el golpe en los cuadros justos de la transición.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 13,
  timeline: demoTimeline(T, 0.12, 0.82),
  palette: "cinetica",
  sounds: ["glitch", "whoosh", "hit"],
  tags: ["píxeles", "portal", "glitch", "anillo", "partículas", "insignia"],
  tips: [
    "Funciona mejor entre dos escenas muy distintas (un título y una cámara, una pantalla y una cara): el anillo de color tapa el corte.",
    "Poné la semilla sobre la cara o el objeto de la escena nueva, así lo primero que se ve adentro del portal es lo importante.",
    "Usalo una o dos veces por video, en los cambios de tema; para cortes rápidos dentro del mismo tema, mejor un corte glitch o un empuje.",
  ],
});

