import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, onColor, pairAt, useClapy, type Palette } from "../../system";
import {
  clamp,
  CLIP_NONE,
  demoTimeline,
  demoWindow,
  FILL,
  r1,
  seg,
  TransitionDemo,
  TransitionSfx,
  useSafeId,
  type PresentationProps,
} from "./_shared";
import { cleanWord, r3, useWordMetrics, WORD_CAP, WORD_FONT } from "./_shared-b";

/**
 * Racing words: the frame splits into horizontal bands and, one after another, a long strip of a
 * palette color races through each band (alternating left and right) carrying a huge word repeated
 * along it. The strips rush in, hold for a moment while the words keep running, and rush out the
 * other side, leaving the new scene behind them.
 */
export type WordWipeOptions = {
  /** Words carried by the strips (2 or 3 short words; each band takes the next one). */
  words: string[];
  /** Number of bands. 0 = automatic (3 in landscape, up to 7 in vertical). */
  bands: number;
  /** Where the first band races to; the rest alternate. */
  direction: "left" | "right";
  sound: boolean;
};

export const WORD_WIPE_DEFAULTS: WordWipeOptions = { words: ["VAMOS", "AHORA", "YA"], bands: 0, direction: "right", sound: true };

/** Recommended timing: 32 frames. */
export const wordWipeTiming = linearTiming({ durationInFrames: 32 });

/** Share of the transition each band takes; the starts spread over the rest. */
const RUN = 0.72;
/** Tilt of the strip ends, in degrees. */
const TILT = 14;

/** Distance traveled (0 → 1): rush in, a slow drift while the band is covered, rush out. */
function travel(t: number): number {
  return 0.45 * EASE.out(seg(t, 0, 0.5)) + 0.1 * t + 0.45 * EASE.in(seg(t, 0.5, 1));
}

/**
 * Strip colors. Dúo palettes alternate, starting with paper. Multi palettes walk the accents,
 * skipping the first and third ones when there are more than three: scenes built with pairAt (like
 * the demo scenes) often use those as backgrounds, and a strip of the same color would vanish.
 */
function stripColors(p: Palette, i: number): { bg: string; fg: string } {
  if (p.kind === "duo") return pairAt(p, i + 1);
  const n = p.accents.length;
  const order = Array.from({ length: n }, (_, k) => k).filter((k) => n <= 3 || (k !== 0 && k !== 2));
  const bg = accentAt(p, order[i % order.length]);
  return { bg, fg: onColor(p, bg) };
}

/** Accented capitals rise above the cap height. */
const MARKED = /[ÁÉÍÓÚÑÜÀÈÌÒÙÂÊÎÔÛÄËÏÖ]/;

function WordWipePresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<WordWipeOptions>) {
  const { width: W, height: H, u, vmin, palette } = useClapy();
  const id = useSafeId("wordwipe");
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const list = (Array.isArray(passedProps.words) && passedProps.words.length ? passedProps.words : WORD_WIPE_DEFAULTS.words).slice(0, 8);
  const words = list.map((w) => cleanWord(w, "YA"));
  const metrics = useWordMetrics(words);

  const n = passedProps.bands > 0 ? Math.max(2, Math.min(9, Math.round(passedProps.bands))) : Math.max(3, Math.min(7, Math.round(H / (0.3 * vmin))));
  const bh = H / n;
  const slant = Math.tan((TILT * Math.PI) / 180) * bh;
  const L = 1.6 * W + slant;
  const total = W + L + slant;
  const accent = words.some((w) => MARKED.test(w));
  const cap = bh * (accent ? 0.6 : 0.68);
  const F = cap / WORD_CAP;
  const gap = 0.55 * F;
  const rule = Math.max(3, 9 * u);
  const firstRight = passedProps.direction !== "left";

  type Band = {
    i: number;
    dir: 1 | -1;
    y0: number;
    y1: number;
    /** Leading and trailing edge positions along the movement, at the band's middle. */
    qL: number;
    qT: number;
    t: number;
  };
  const bands: Band[] = [];
  for (let i = 0; i < n; i++) {
    const dir: 1 | -1 = (i % 2 === 0) === firstRight ? 1 : -1;
    const start = n > 1 ? ((1 - RUN) * i) / (n - 1) : 0;
    const t = seg(p, start, start + RUN);
    const lead = total * travel(t);
    const qL = lead - slant / 2;
    bands.push({ i, dir, y0: i * bh, y1: (i + 1) * bh, qL, qT: qL - L, t });
  }

  /** Screen x of a position along the movement of a band. */
  const sx = (b: Band, q: number) => (b.dir > 0 ? q : W - q);
  /**
   * A quad between two edges (q positions at the band middle), with tilted ends, as points. Always
   * clockwise on screen: the reveal pieces overlap, and with the nonzero rule two pieces of opposite
   * winding would cancel out where they overlap.
   */
  const quad = (b: Band, qa: number, qb: number, pad = 0): Array<[number, number]> => {
    const y0 = b.y0 - pad;
    const y1 = b.y1 + pad;
    const q: Array<[number, number]> = [
      [sx(b, qa + slant / 2), y0],
      [sx(b, qb + slant / 2), y0],
      [sx(b, qb - slant / 2), y1],
      [sx(b, qa - slant / 2), y1],
    ];
    return b.dir > 0 ? q : [q[1], q[0], q[3], q[2]];
  };
  const pts = (q: Array<[number, number]>) => q.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ");

  if (!entering) {
    const zoom = 1 + 0.03 * EASE.in(seg(p, 0, 0.6));
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ transform: active ? `scale(${r3(zoom)})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // The new scene shows behind the trailing edge of every strip. Neighbouring pieces overlap a
  // little, so no hairline of the old scene shows between them (also in scaled-down previews).
  const seam = 2 + 2 * u;
  let d = "";
  let all = true;
  for (const b of bands) {
    if (b.qT - slant / 2 >= W) {
      d += `M0 ${r1(b.y0 - seam)}H${W}V${r1(b.y1 + seam)}H0Z`;
      continue;
    }
    all = false;
    if (b.qT + slant / 2 <= 0) continue;
    const q = quad(b, -slant - 2, b.qT, seam);
    d += `M${q.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}Z`;
  }
  const clipPath = active ? (all ? undefined : d ? `path("${d}")` : CLIP_NONE) : undefined;
  const settle = 1 + 0.05 * (1 - EASE.out(seg(p, 0.3, 1)));

  const strips: ReactNode[] = [];
  if (active) {
    for (const b of bands) {
      if (b.qL + slant / 2 <= 0 || b.qT - slant / 2 >= W) continue;
      const { bg, fg } = stripColors(palette, b.i);
      const m = metrics[b.i % metrics.length];
      const ww = m.width * F;
      const period = ww + gap;
      // The words run a little faster than the strip, so they keep racing while it holds.
      const drift = 0.32 * W * b.t;
      const from = b.qT + ((drift % period) + period) % period - period;
      const baseline = (b.y0 + b.y1) / 2 + cap / 2 + (accent ? 0.06 * bh : 0);
      const items: ReactNode[] = [];
      for (let q = from, k = 0; q < b.qL + slant && k < 60; q += period, k++) {
        const left = b.dir > 0 ? q : W - q - ww;
        items.push(
          <text key={`w${k}`} x={r1(left)} y={r1(baseline)} fontFamily={WORD_FONT.family} fontWeight={WORD_FONT.weight} fontSize={r1(F)} fill={fg}>
            {m.text}
          </text>,
        );
        // A chevron pointing where the strip runs, between the words.
        const cq = q + ww + gap / 2;
        const ch = cap * 0.42;
        const cw = ch * 0.62;
        const cy = baseline - cap / 2;
        const tip = sx(b, cq + cw / 2);
        const back = sx(b, cq - cw / 2);
        const notch = sx(b, cq - cw / 2 + cw * 0.45);
        items.push(
          <polygon
            key={`c${k}`}
            points={`${r1(back)},${r1(cy - ch / 2)} ${r1(tip)},${r1(cy)} ${r1(back)},${r1(cy + ch / 2)} ${r1(notch)},${r1(cy)}`}
            fill={fg}
          />,
        );
      }
      const clip = `${id}-b${b.i}`;
      strips.push(
        <g key={b.i}>
          <defs>
            <clipPath id={clip}>
              <polygon points={pts(quad(b, b.qT, b.qL, 1 + u))} />
            </clipPath>
          </defs>
          <polygon points={pts(quad(b, b.qT, b.qL, 1 + u))} fill={bg} />
          <g clipPath={`url(#${clip})`}>{items}</g>
          {/* A rule of the figure color on the leading edge. */}
          <polygon points={pts(quad(b, b.qL - rule, b.qL, 1 + u))} fill={fg} />
        </g>,
      );
    }
  }

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath, opacity: p <= 0 ? 0 : undefined }}>
        <AbsoluteFill style={{ transform: active ? `scale(${r3(settle)})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {strips.length ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {strips}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "swoosh", at: -5, volume: 0.6 },
          { name: "swoosh", at: 0.32 * T - 6, volume: 0.45 },
          { name: "whoosh", at: 0.8 * T - 19, volume: 0.6 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The racing words as a @remotion/transitions presentation. */
export function wordWipe(options: Partial<WordWipeOptions> = {}): TransitionPresentation<WordWipeOptions> {
  return { component: WordWipePresentation, props: { ...WORD_WIPE_DEFAULTS, ...options } };
}

function WordWipeDemo(props: WordWipeOptions) {
  return <TransitionDemo presentation={wordWipe(props)} timing={wordWipeTiming} />;
}

const T = 32;
export const wordWipeEntry = defineEntry<WordWipeOptions>({
  id: "tr-word-wipe",
  category: "transitions",
  title: "Palabras en carrera",
  description:
    "Franjas de colores cruzan el cuadro en bandas alternadas, de un lado y del otro, llevando palabras enormes en letra condensada. Tapan la escena vieja, frenan un instante para que se lean y se van dejando la nueva detrás.",
  component: WordWipeDemo,
  defaultProps: WORD_WIPE_DEFAULTS,
  propsDoc: {
    words: "Las palabras que llevan las franjas, en mayúsculas: 2 o 3 palabras cortas. Cada banda toma la siguiente.",
    bands: "Cantidad de bandas. 0 es automático: 3 en horizontal y cuadrado, hasta 7 en vertical.",
    direction: "Hacia dónde corre la primera banda: right o left. Las demás alternan.",
    sound: "Si suenan los swooshes de entrada y el whoosh de salida.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 14,
  timeline: demoTimeline(T, 0.12, 0.9),
  palette: "cinetica",
  sounds: ["swoosh", "whoosh"],
  tags: ["palabras", "tipografía", "bandas", "barrido", "cinético", "franjas"],
  tips: [
    "Las palabras se leen un instante: elegí 2 o 3 que anuncien lo que viene (YA, AHORA, NUEVO) o que repitan el título de la escena.",
    "En vertical las bandas se multiplican y queda como un cartel en movimiento; si preferís menos texto, fijá bands en 3 o 4.",
    "Se luce con música rápida: poné el momento en que todo queda tapado (cerca de la mitad) sobre un golpe.",
  ],
});
