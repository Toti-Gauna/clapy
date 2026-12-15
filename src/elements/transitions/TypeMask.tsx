import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, useClapy } from "../../system";
import { useFontsReady } from "../text/_shared";
import {
  brightest,
  clamp,
  darkest,
  demoTimeline,
  demoWindow,
  FILL,
  FilterDefs,
  lerp,
  r1,
  seg,
  TransitionDemo,
  TransitionSfx,
  useSafeId,
  type PresentationProps,
} from "./_shared";
import { cleanWord, r3, smooth, useWordMetrics, WORD_CAP, WORD_FONT, type Letter } from "./_shared-b";

/**
 * Word portal: a giant word in condensed type pops up in the middle of the old scene with the new
 * scene showing through its letters, then the camera dives into one of the letters until its stroke
 * swallows the frame. The letters are an SVG <clipPath> made of <text>, applied to the new scene.
 */
export type TypeMaskOptions = {
  /** The word that opens the portal. One short word reads best. */
  word: string;
  /** A thin outline around the letters, so the word reads over any footage. */
  outline: boolean;
  sound: boolean;
};

export const TYPE_MASK_DEFAULTS: TypeMaskOptions = { word: "AHORA", outline: true, sound: true };

/** Recommended timing: 32 frames. */
export const typeMaskTiming = linearTiming({ durationInFrames: 32 });

/** The dive starts here (before it, the word pops in and grows slowly). */
const DIVE_FROM = 0.28;
/** The stroke covers the whole frame from here on. */
const DIVE_TO = 0.95;

type Anchor = { x: number; y: number; r: number };

/**
 * The point of the word to dive into: inside the thickest stroke near the middle of the word (the
 * center of the biggest circle that fits in a letter, with a bias towards the center). It is found
 * once per word on a small canvas, with a chamfer distance transform. Units: em, from the left end
 * of the word and its baseline; `r` is the radius of that circle.
 */
function findAnchor(letters: Letter[], width: number, ready: boolean): Anchor {
  const fallback: Anchor = { x: width / 2, y: -WORD_CAP / 2, r: 0.05 };
  if (!ready || typeof document === "undefined" || letters.length === 0) return fallback;
  const S = 160;
  const pad = 8;
  const asc = 1.25;
  const desc = 0.4;
  const cw = Math.ceil((width + 0.2) * S) + 2 * pad;
  const ch = Math.ceil((asc + desc) * S) + 2 * pad;
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return fallback;
  ctx.fillStyle = "#000";
  ctx.font = `${WORD_FONT.weight} ${S}px "${WORD_FONT.family}"`;
  const base = pad + asc * S;
  for (const l of letters) ctx.fillText(l.ch, pad + l.x * S, base);
  const img = ctx.getImageData(0, 0, cw, ch).data;
  const n = cw * ch;
  const d = new Float32Array(n);
  for (let i = 0; i < n; i++) d[i] = img[i * 4 + 3] > 127 ? 1e6 : 0;
  const D = Math.SQRT2;
  for (let y = 1; y < ch - 1; y++) {
    for (let x = 1; x < cw - 1; x++) {
      const i = y * cw + x;
      if (d[i] === 0) continue;
      d[i] = Math.min(d[i], d[i - 1] + 1, d[i - cw] + 1, d[i - cw - 1] + D, d[i - cw + 1] + D);
    }
  }
  for (let y = ch - 2; y > 0; y--) {
    for (let x = cw - 2; x > 0; x--) {
      const i = y * cw + x;
      if (d[i] === 0) continue;
      d[i] = Math.min(d[i], d[i + 1] + 1, d[i + cw] + 1, d[i + cw + 1] + D, d[i + cw - 1] + D);
    }
  }
  const cx = pad + (width * S) / 2;
  const half = (width * S) / 2;
  const midY = base - (WORD_CAP / 2) * S;
  let best = -1;
  let bx = cx;
  let by = midY;
  let bd = 0;
  for (let y = 1; y < ch - 1; y++) {
    for (let x = 1; x < cw - 1; x++) {
      const v = d[y * cw + x];
      if (v <= 1) continue;
      const score = v * (1 - 0.5 * Math.min(1, Math.abs(x - cx) / half)) * (1 - 0.35 * Math.min(1, Math.abs(y - midY) / ((WORD_CAP / 2) * S)));
      if (score > best) {
        best = score;
        bx = x;
        by = y;
        bd = v;
      }
    }
  }
  if (best < 0) return fallback;
  return { x: (bx - pad) / S, y: (by - base) / S, r: Math.max(0.01, (bd - 1) / S) };
}

function TypeMaskPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<TypeMaskOptions>) {
  const { width: W, height: H, u, palette, box, isPortrait } = useClapy();
  const id = useSafeId("typemask");
  const ready = useFontsReady();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const text = cleanWord(passedProps.word, "AHORA");
  const [metrics] = useWordMetrics([text]);
  const anchor = useMemo(() => findAnchor(metrics.letters, metrics.width, ready), [metrics, ready]);

  // Fit the word to the width (and keep the capitals under a share of the height).
  const maxW = Math.min(box.width, W * 0.86);
  const F = Math.min(maxW / metrics.width, (H * (isPortrait ? 0.3 : 0.46)) / WORD_CAP);
  const x0 = W / 2 - (metrics.width * F) / 2;
  const y0 = H / 2 + (WORD_CAP * F) / 2;
  const ax = x0 + anchor.x * F;
  const ay = y0 + anchor.y * F;
  // Scale at which the stroke around the anchor covers the whole frame.
  const s1 = (Math.hypot(W, H) / 2 / (anchor.r * F * 0.92)) * 1.06;

  /** Word transform at progress q: pop-in growth, then an accelerating dive into the anchor. */
  const wordAt = (q: number) => {
    const grow = 0.84 + 0.16 * EASE.out(seg(q, 0, 0.3));
    const z = Math.pow(seg(q, DIVE_FROM, DIVE_TO), 2.3);
    const s = grow * Math.exp(Math.log(s1) * z);
    const drift = smooth(z, 0, 0.85);
    return { s, cx: lerp(ax, W / 2, drift), cy: lerp(ay, H / 2, drift) };
  };

  const n = metrics.letters.length;
  const stagger = Math.min(0.028, 0.14 / Math.max(1, n));
  const letterTransform = (i: number, l: Letter, q: number, wt: { s: number; cx: number; cy: number }) => {
    // Each letter grows up from the baseline, one after another.
    const t = EASE.out(seg(q, i * stagger, i * stagger + 0.16));
    const ky = Math.max(0.001, t);
    const kx = 0.8 + 0.2 * t;
    const px = x0 + (l.x + l.w / 2) * F;
    const py = y0;
    return (
      `translate(${r1(wt.cx)} ${r1(wt.cy)}) scale(${r3(wt.s)}) translate(${r1(-ax)} ${r1(-ay)}) ` +
      `translate(${r1(px)} ${r1(py)}) scale(${r3(kx)} ${r3(ky)}) translate(${r1(-px)} ${r1(-py)})`
    );
  };
  const letters = (q: number, props: Record<string, unknown>, outline = false) => {
    const wt = wordAt(q);
    return metrics.letters.map((l, i) =>
      l.ch === " " || (outline && q < i * stagger + 0.012) ? null : (
        <text
          key={i}
          x={r1(x0 + l.x * F)}
          y={r1(y0)}
          fontFamily={WORD_FONT.family}
          fontWeight={WORD_FONT.weight}
          fontSize={r1(F)}
          transform={letterTransform(i, l, q, wt)}
          {...props}
        >
          {l.ch}
        </text>
      ),
    );
  };

  if (!entering) {
    // The old scene stays behind: a slow push-in and a little shade so the portal pops.
    const zoom = 1 + 0.07 * EASE.in(p);
    const shade = 0.2 * EASE.out(seg(p, 0.05, 0.45));
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ transform: active ? `scale(${r3(zoom)})` : undefined }}>{children}</AbsoluteFill>
        {active && shade > 0.005 ? <AbsoluteFill style={{ backgroundColor: alpha(darkest(palette), shade) }} /> : null}
      </AbsoluteFill>
    );
  }

  const wt = wordAt(p);
  const covered = p >= DIVE_TO;
  const zoomIn = 1 + 0.12 * (1 - EASE.out(seg(p, 0.05, 1)));
  const lineW = Math.max(1.5, 3.2 * u);
  // Multi palettes outline the letters with an accent; dúo palettes with the brighter color.
  const ink = palette.kind === "multi" ? accentAt(palette, 1) : brightest(palette);
  const edge = darkest(palette);
  const showOutline = passedProps.outline && active && !covered && wt.s < s1 * 0.6;

  return (
    <AbsoluteFill>
      <FilterDefs>
        {active && !covered ? (
          <clipPath id={id} clipPathUnits="userSpaceOnUse">
            {letters(p, {})}
          </clipPath>
        ) : null}
      </FilterDefs>
      <AbsoluteFill
        style={{
          clipPath: active && !covered ? `url(#${id})` : undefined,
          opacity: p <= 0 ? 0 : undefined,
        }}
      >
        <AbsoluteFill style={{ transform: active ? `scale(${r3(zoomIn)})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {showOutline ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {letters(p, { fill: "none", stroke: edge, strokeWidth: r3((lineW * 2.6) / wt.s), strokeLinejoin: "round" }, true)}
          {letters(p, { fill: "none", stroke: ink, strokeWidth: r3(lineW / wt.s), strokeLinejoin: "round" }, true)}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "swoosh", at: 0, volume: 0.5 },
          { name: "pop", at: 0.18 * T, volume: 0.35 },
          { name: "whoosh", at: 0.9 * T - 19, volume: 0.75 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The word portal as a @remotion/transitions presentation. */
export function typeMask(options: Partial<TypeMaskOptions> = {}): TransitionPresentation<TypeMaskOptions> {
  return { component: TypeMaskPresentation, props: { ...TYPE_MASK_DEFAULTS, ...options } };
}

function TypeMaskDemo(props: TypeMaskOptions) {
  return <TransitionDemo presentation={typeMask(props)} timing={typeMaskTiming} />;
}

const T = 32;
export const typeMaskEntry = defineEntry<TypeMaskOptions>({
  id: "tr-type-mask",
  category: "transitions",
  title: "Palabra portal",
  description:
    "Una palabra gigante en letra condensada aparece en el medio y deja ver la escena nueva a través de sus letras; después la cámara se zambulle en una letra hasta que el trazo llena el cuadro.",
  component: TypeMaskDemo,
  defaultProps: TYPE_MASK_DEFAULTS,
  propsDoc: {
    word: "La palabra que abre el portal. Va en mayúsculas y se ajusta al ancho: una sola palabra corta (4 a 8 letras) se lee mejor.",
    outline: "Si las letras llevan un filete fino alrededor, para que la palabra se lea sobre cualquier imagen.",
    sound: "Si suenan el swoosh de entrada, el pop de las letras y el whoosh de la zambullida.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 13,
  timeline: demoTimeline(T, 0.12, 0.88),
  palette: "amarillo-negro",
  sounds: ["swoosh", "pop", "whoosh"],
  tags: ["palabra", "tipografía", "máscara", "portal", "texto", "zoom"],
  tips: [
    "Usá una palabra que anticipe lo que viene (AHORA, LUEGO, CAPÍTULO 2, el nombre del tema): se lee un instante y te lleva adentro.",
    "Las letras gruesas y anchas (A, H, M, O) dejan ver más de la escena nueva; con palabras de una o dos letras la zambullida es más corta y directa.",
    "Queda mejor si la escena nueva tiene algo interesante en el centro, que es lo primero que se ve por las letras.",
  ],
});
