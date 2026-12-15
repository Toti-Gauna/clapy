import { noise2D } from "@remotion/noise";
import type { ReactNode } from "react";
import { random, useCurrentFrame } from "remotion";
import { FakeCamera, useDemoHidden } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, progress, useClapy } from "../../system";
import { brightest, clamp, darkest, FxRoot, num, r1, useSafeId } from "./_shared";

export type DustProps = {
  /** How much dust per frame, 0 to 1. */
  density: number;
  /** Vertical scratches at the same time, 0 to 4. */
  scratches: number;
  /** Hairs caught in the gate now and then. */
  hairs: boolean;
  seed: number;
};

const rnd = (...k: Array<string | number>) => random(k.join(":"));

/** An irregular, rounded blob (a speck of dust), stretched and turned, as an SVG path. */
function blob(cx: number, cy: number, rx: number, ry: number, rot: number, key: string): string {
  const n = 7;
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);
  const pts = Array.from({ length: n }, (_, j) => {
    const a = (j / n) * Math.PI * 2 + (rnd(key, j, "a") - 0.5) * 0.7;
    const k = 0.5 + 0.7 * rnd(key, j, "r");
    const x = Math.cos(a) * rx * k;
    const y = Math.sin(a) * ry * k;
    return [cx + x * cr - y * sr, cy + x * sr + y * cr];
  });
  const mid = (p: number[], q: number[]) => `${r1((p[0] + q[0]) / 2)} ${r1((p[1] + q[1]) / 2)}`;
  let d = `M${mid(pts[n - 1], pts[0])}`;
  for (let j = 0; j < n; j++) d += ` Q${r1(pts[j][0])} ${r1(pts[j][1])} ${mid(pts[j], pts[(j + 1) % n])}`;
  return `${d}Z`;
}

/** A curly strand (hair or fiber) from (x, y), `L` long, as a cubic Bézier path. */
function strand(x: number, y: number, L: number, key: string, wiggle: number): string {
  const a = rnd(key, "ang") * Math.PI * 2;
  const c1 = a + (rnd(key, "c1") - 0.5) * 2.6;
  const c2 = a + (rnd(key, "c2") - 0.5) * 2.6;
  const w = (k: string) => (rnd(key, k) - 0.5) * wiggle;
  const p1 = [x + (Math.cos(c1) * L) / 3 + w("w1"), y + (Math.sin(c1) * L) / 3 + w("w2")];
  const p2 = [x + (Math.cos(c2) * 2 * L) / 3 + w("w3"), y + (Math.sin(c2) * 2 * L) / 3 + w("w4")];
  const p3 = [x + Math.cos(a) * L + w("w5"), y + Math.sin(a) * L + w("w6")];
  return `M${r1(x)} ${r1(y)} C${r1(p1[0])} ${r1(p1[1])} ${r1(p2[0])} ${r1(p2[1])} ${r1(p3[0])} ${r1(p3[1])}`;
}

type Mark = { d: string; color: string; opacity: number; w?: number };

/**
 * Old-film dirt over the footage: fine dust and irregular specks that change every frame (mostly
 * dark, some light, like dirt on the print and on the negative), short fibers, now and then a big
 * blotch or a hair caught in the gate that stays a few frames and wiggles, and long vertical
 * scratches that run for a while, drift and flicker. All in the palette's dark and light colors.
 * `children` (the footage) goes underneath; without it, it is a transparent layer for any editor.
 */
export function Dust({ density, scratches, hairs, seed = 0, children }: DustProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, palette } = useClapy();
  const id = useSafeId("fxdust");
  const D = clamp(num(density, 0.5));
  const dark = darkest(palette);
  const light = brightest(palette);
  const s = `${seed}`;
  const f = frame;
  const pick = (key: string, darkShare = 0.7) => (rnd(key, "col") < darkShare ? dark : light);

  // 1. Dirt on this frame only.
  const marks: Mark[] = [];
  const fine = Math.round(D * (16 + 30 * rnd("dn", s, f)));
  for (let k = 0; k < fine; k++) {
    const key = `df-${s}-${f}-${k}`;
    const r = (0.7 + 1.4 * rnd(key, "r")) * u;
    marks.push({ d: blob(rnd(key, "x") * W, rnd(key, "y") * H, r, r, 0, key), color: pick(key), opacity: 0.5 + 0.4 * rnd(key, "o") });
  }
  const medium = Math.round(D * (4 + 12 * rnd("dm", s, f)));
  for (let k = 0; k < medium; k++) {
    const key = `dm-${s}-${f}-${k}`;
    const r = (2.4 + 5 * Math.pow(rnd(key, "r"), 1.6)) * u;
    const stretch = 1 + 1.6 * Math.pow(rnd(key, "st"), 2);
    marks.push({
      d: blob(rnd(key, "x") * W, rnd(key, "y") * H, r * stretch, r / Math.sqrt(stretch), rnd(key, "rot") * Math.PI, key),
      color: pick(key),
      opacity: 0.7 + 0.28 * rnd(key, "o"),
    });
  }
  if (rnd("db", s, f) < 0.3 * D) {
    const key = `db-${s}-${f}`;
    const r = (9 + 16 * rnd(key, "r")) * u;
    marks.push({
      d: blob(rnd(key, "x") * W, rnd(key, "y") * H, r * (1 + 0.6 * rnd(key, "st")), r, rnd(key, "rot") * Math.PI, key),
      color: pick(key, 0.8),
      opacity: 0.85,
    });
  }
  const fibers = Math.round(D * 4 * rnd("dfb", s, f));
  for (let k = 0; k < fibers; k++) {
    const key = `dfb-${s}-${f}-${k}`;
    const L = (10 + 34 * rnd(key, "len")) * u;
    marks.push({ d: strand(rnd(key, "x") * W, rnd(key, "y") * H, L, key, 8 * u), color: pick(key, 0.75), opacity: 0.75, w: (0.8 + 0.8 * rnd(key, "w")) * u });
  }

  // 2. Hairs: a chance per slot of 7 frames; a hair stays 2 to 5 frames and wiggles.
  if (hairs && D > 0) {
    for (const slot of [Math.floor(f / 7), Math.floor(f / 7) - 1]) {
      const key = `dh-${s}-${slot}`;
      if (rnd(key, "on") > 0.15 + 0.45 * D) continue;
      const start = slot * 7 + Math.floor(rnd(key, "st") * 4);
      const life = 2 + Math.floor(rnd(key, "life") * 4);
      if (f < start || f >= start + life) continue;
      // Hairs tend to hang in from the edges of the gate.
      const edge = rnd(key, "edge");
      const x = edge < 0.5 ? rnd(key, "x") * W : edge < 0.75 ? rnd(key, "x2") * W * 0.12 : W * (0.88 + 0.12 * rnd(key, "x3"));
      const y = edge < 0.5 ? (rnd(key, "top") < 0.5 ? rnd(key, "y") * H * 0.12 : H * (0.88 + 0.12 * rnd(key, "y2"))) : rnd(key, "y3") * H;
      const L = (60 + 170 * rnd(key, "len")) * u;
      marks.push({ d: strand(x, y, L, `${key}-${f}`, 7 * u), color: pick(key, 0.88), opacity: 0.8 + 0.18 * rnd(key, "o"), w: (1.2 + 1.3 * rnd(key, "w")) * u });
    }
  }

  // 3. Scratches: each track runs in stretches of 1 to 3 seconds with gaps between them.
  const tracks = Math.max(0, Math.min(4, Math.round(num(scratches, 2))));
  const lines: Mark[] = [];
  for (let j = 0; j < tracks; j++) {
    for (const sg of [Math.floor(f / 60), Math.floor(f / 60) - 1]) {
      const key = `dsc-${s}-${j}-${sg}`;
      const start = sg * 60 + Math.floor(rnd(key, "st") * 24);
      const len = 30 + Math.floor(rnd(key, "len") * 66);
      if (f < start || f >= start + len || rnd(key, "on") < 0.15) continue;
      if (rnd(key, "skip", f) < 0.1) continue;
      const age = f - start;
      const x = (0.05 + 0.9 * rnd(key, "x")) * W + (rnd(key, "dr") - 0.5) * 1.6 * u * age + noise2D(key, age * 0.3, 0) * 1.2 * u;
      const color = rnd(key, "col") < 0.7 ? light : dark;
      const w = (1 + 1.4 * rnd(key, "w")) * u;
      const level = 0.35 + 0.55 * rnd(key, "f", f);
      // Broken into stretches of uneven strength, with the odd gap.
      const parts = 6;
      for (let q = 0; q < parts; q++) {
        const k = rnd(key, "seg", q, Math.floor(f / 3));
        if (k < 0.12) continue;
        const y0 = (H * q) / parts;
        const y1 = (H * (q + 1)) / parts + 1;
        const x0 = x + noise2D(`${key}-bend`, q * 0.5, 0) * 0.8 * u;
        const x1 = x + noise2D(`${key}-bend`, (q + 1) * 0.5, 0) * 0.8 * u;
        const d = `M${r1(x0)} ${r1(y0)} L${r1(x1)} ${r1(y1)}`;
        lines.push({ d, color, opacity: level * (0.4 + 0.6 * k) * 0.3, w: w * 3.2 });
        lines.push({ d, color, opacity: level * (0.4 + 0.6 * k), w });
      }
    }
  }

  return (
    <FxRoot>
      {children}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <defs>
          {/* Dirt sits a hair out of focus. */}
          <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation={Math.max(0.35, 0.55 * u)} />
          </filter>
        </defs>
        {lines.map((l, i) => (
          <path key={`l${i}`} d={l.d} fill="none" stroke={l.color} strokeWidth={l.w} strokeLinecap="butt" opacity={l.opacity} />
        ))}
        <g filter={`url(#${id})`}>
          {marks.map((m, i) =>
            m.w ? (
              <path key={`m${i}`} d={m.d} fill="none" stroke={m.color} strokeWidth={m.w} strokeLinecap="round" opacity={m.opacity} />
            ) : (
              <path key={`m${i}`} d={m.d} fill={m.color} opacity={m.opacity} />
            ),
          )}
        </g>
      </svg>
    </FxRoot>
  );
}

function DustDemo(props: DustProps) {
  const frame = useCurrentFrame();
  const k = useDemoHidden() ? 1 : progress(frame, 8, 20, EASE.inOut);
  return (
    <Dust {...props} density={props.density * k} scratches={k < 0.5 ? 0 : props.scratches}>
      <FakeCamera />
    </Dust>
  );
}

export const dustEntry = defineEntry<DustProps>({
  id: "fx-dust",
  category: "fx",
  title: "Polvo y rayas",
  description:
    "Suciedad de película vieja: motas de polvo y pelusas que cambian en cada cuadro, pelos que se enganchan unos cuadros y rayas verticales que titilan, en los colores de la paleta. Va encima de la toma, o sola con fondo transparente.",
  component: DustDemo,
  defaultProps: { density: 0.6, scratches: 2, hairs: true, seed: 0 },
  propsDoc: {
    density: "Cuánta suciedad aparece por cuadro, de 0 a 1.",
    scratches: "Cuántas rayas verticales puede haber a la vez, de 0 a 4.",
    hairs: "Si cada tanto aparece un pelo enganchado en la ventanilla del proyector.",
    seed: "Semilla: cambia dónde cae cada mota y cada raya.",
  },
  durationInFrames: 120,
  stillFrame: 64,
  palette: "crema-tinta",
  tags: ["polvo", "rayas", "película vieja", "suciedad", "film", "overlay", "analógico"],
  tips: [
    "Envolvé tu toma: <Dust density={0.5}><OffthreadVideo src={…} /></Dust>, o exportalo solo con fondo transparente para ponerlo arriba de todo en tu editor.",
    "Con fx-film-grain y fx-color-grade en «lavado» o «noir» arma un look de película de archivo completo.",
    "Para algo sutil bajá density a 0,2 y dejá una sola raya; con density 1 queda como un rollo maltratado.",
  ],
});
