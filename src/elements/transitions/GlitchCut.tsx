import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, useClapy, type Palette } from "../../system";
import {
  blockColors,
  brightest,
  clamp,
  darkest,
  demoWindow,
  DuotonePrimitives,
  duoRamp,
  FILL,
  FilterDefs,
  rnd,
  TransitionDemo,
  TransitionSfx,
  useSafeId,
  type PresentationProps,
} from "./_shared";

/**
 * Glitch cut, 12 frames: the old scene tears into offset slices with misregistered two-color copies,
 * a flash frame, a hard cut onto the new scene printed in inverted duotone, and the glitch settles.
 * One SVG filter per scene (no copies of the scene), plus a few flat bars of corrupt data on top.
 */
export type GlitchCutOptions = {
  /** Horizontal slices that tear per frame. */
  slices: number;
  /** Largest sideways offset of a slice, in u. */
  shift: number;
  sound: boolean;
};

export const GLITCH_CUT_DEFAULTS: GlitchCutOptions = { slices: 7, shift: 90, sound: true };

/** Recommended timing: 12 frames (it is meant to be short: 10 to 14). */
export const glitchCutTiming = linearTiming({ durationInFrames: 12 });

type Band = { y: number; h: number };

function bands(key: string, count: number, H: number, minH: number, maxH: number): Band[] {
  return Array.from({ length: count }, (_, k) => {
    const h = H * (minH + (maxH - minH) * Math.pow(rnd(key, k, "h"), 1.6));
    return { y: rnd(key, k, "y") * (H - h), h };
  });
}

function GlitchFilter({
  id,
  W,
  H,
  frame,
  side,
  intensity,
  invert,
  slices,
  shift,
  palette,
}: {
  id: string;
  W: number;
  H: number;
  frame: number;
  side: string;
  intensity: number;
  invert: boolean;
  slices: number;
  shift: number;
  palette: Palette;
}) {
  const key = `${side}-${frame}`;
  const S = Math.max(1, shift);
  const th = duoRamp(palette);
  const tears = bands(`gl-t-${key}`, slices, H, 0.015, 0.13).map((b, k) => {
    const big = rnd("gl-big", key, k) < 0.3 ? 1 : 0.35;
    const dx = (rnd("gl-dx", key, k) * 2 - 1) * S * intensity * big;
    // Displacement data (not a visible color): red 128 = no shift.
    const r = Math.round(255 * clamp(0.5 + dx / (2 * S)));
    return { ...b, color: `rgb(${r},128,128)` };
  });
  const g1 = bands(`gl-g1-${key}`, 2 + Math.round(2 * intensity), H, 0.02, 0.16);
  const g2 = bands(`gl-g2-${key}`, 1 + Math.round(2 * intensity), H, 0.02, 0.1);
  const off1 = (0.12 + 0.3 * rnd("gl-o1", key)) * S * intensity;
  const off2 = -(0.1 + 0.25 * rnd("gl-o2", key)) * S * intensity;
  const multi = palette.kind === "multi";
  const c1 = multi ? accentAt(palette, frame) : palette.ink;
  const c2 = multi ? accentAt(palette, frame + 2) : palette.ink;
  const mask = (list: Band[], name: string) => (
    <>
      {list.map((b, k) => (
        <feFlood key={k} x={0} y={b.y} width={W} height={b.h} result={`${name}${k}`} />
      ))}
      <feMerge result={name}>
        {list.map((_, k) => (
          <feMergeNode key={k} in={`${name}${k}`} />
        ))}
      </feMerge>
    </>
  );
  return (
    <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feFlood floodColor="rgb(128,128,128)" result="neutral" />
      {tears.map((t, k) => (
        <feFlood key={k} x={0} y={t.y} width={W} height={t.h} floodColor={t.color} result={`tear${k}`} />
      ))}
      <feMerge result="map">
        <feMergeNode in="neutral" />
        {tears.map((_, k) => (
          <feMergeNode key={k} in={`tear${k}`} />
        ))}
      </feMerge>
      <feDisplacementMap in="SourceGraphic" in2="map" scale={2 * S} xChannelSelector="R" yChannelSelector="G" result="torn" />
      <feFlood floodColor={palette.paper} result="hole" />
      <feMerge result="base">
        <feMergeNode in="hole" />
        <feMergeNode in="torn" />
      </feMerge>
      {invert ? (
        <DuotonePrimitives input="base" result="out" dark={brightest(palette)} light={darkest(palette)} ramp={th} />
      ) : (
        <>
          <DuotonePrimitives input="base" result="duo1" dark={palette.paper} light={c1} ramp={th} />
          <feOffset in="duo1" dx={off1} dy={0} result="duo1o" />
          {mask(g1, "m1")}
          <feComposite in="duo1o" in2="m1" operator="in" result="ghost1" />
          <DuotonePrimitives input="base" result="duo2" dark={c2} light={palette.paper} ramp={th} />
          <feOffset in="duo2" dx={off2} dy={0} result="duo2o" />
          {mask(g2, "m2")}
          <feComposite in="duo2o" in2="m2" operator="in" result="ghost2" />
          <feMerge>
            <feMergeNode in="base" />
            <feMergeNode in="ghost1" />
            <feMergeNode in="ghost2" />
          </feMerge>
        </>
      )}
    </filter>
  );
}

function GlitchCutPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<GlitchCutOptions>) {
  const { width: W, height: H, u, palette } = useClapy();
  const id = useSafeId("glitch");
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const frame = Math.min(T - 1, Math.floor(p * T + 1e-6));
  const cut = Math.floor(T / 2);
  const flashFrame = cut - 1;
  const mine = entering ? frame >= cut : frame < cut;
  const intensity = entering ? 1 - (frame - cut) / Math.max(1, T - cut) : Math.min(1, frame / Math.max(1, flashFrame));
  const glitching = active && mine && intensity > 0.02;
  const invert = entering && frame === cut;

  // Flat bars of corrupt data and the flash frame, drawn once (entering side, on top).
  const overlay = () => {
    const level = frame < cut ? frame / Math.max(1, flashFrame) : 1 - (frame - cut) / Math.max(1, T - cut);
    const colors = blockColors(palette);
    const n = Math.round(2 + 6 * level);
    const items = [];
    if (frame === flashFrame) {
      items.push(<rect key="flash" x={0} y={0} width={W} height={H} fill={brightest(palette)} />);
      for (let k = 0; k < 3; k++) {
        const h = H * (0.02 + 0.1 * rnd("gl-fb", k));
        items.push(<rect key={`fb${k}`} x={0} y={rnd("gl-fy", k) * (H - h)} width={W} height={h} fill={darkest(palette)} />);
      }
      return items;
    }
    for (let k = 0; k < n; k++) {
      const h = (3 + 22 * Math.pow(rnd("gl-bh", frame, k), 2)) * u;
      const w = W * (0.05 + 0.45 * rnd("gl-bw", frame, k));
      const x = rnd("gl-bx", frame, k) * (W - w * 0.5) - w * 0.25;
      const y = rnd("gl-by", frame, k) * H;
      const color = colors[Math.floor(rnd("gl-bc", frame, k) * colors.length)];
      items.push(<rect key={`b${k}`} x={x} y={y} width={w} height={h} fill={color} />);
    }
    // A run of small blocks, like a corrupted row of pixels.
    const bs = (14 + 18 * rnd("gl-rs", frame)) * u;
    const count = Math.round(4 + 8 * rnd("gl-rn", frame) * level);
    const rx = rnd("gl-rx", frame) * (W - count * bs);
    const ry = rnd("gl-ry", frame) * (H - bs);
    for (let k = 0; k < count; k++) {
      if (rnd("gl-rk", frame, k) < 0.25) continue;
      items.push(<rect key={`r${k}`} x={rx + k * bs} y={ry} width={bs} height={bs} fill={colors[Math.floor(rnd("gl-rc", frame, k) * colors.length)]} />);
    }
    return items;
  };

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          filter: glitching ? `url(#${id})` : undefined,
          visibility: active && !mine ? "hidden" : entering && p <= 0 ? "hidden" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      <FilterDefs>
        {glitching ? (
          <GlitchFilter
            id={id}
            W={W}
            H={H}
            frame={frame}
            side={side}
            intensity={invert ? 1 : intensity}
            invert={invert}
            slices={Math.max(1, Math.round(passedProps.slices))}
            shift={passedProps.shift * u}
            palette={palette}
          />
        ) : null}
      </FilterDefs>
      {entering && active && frame > 0 ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {overlay()}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "glitch", at: 0, volume: 0.6 },
          { name: "hit", at: flashFrame, volume: 0.5 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The glitch cut as a @remotion/transitions presentation. */
export function glitchCut(options: Partial<GlitchCutOptions> = {}): TransitionPresentation<GlitchCutOptions> {
  return { component: GlitchCutPresentation, props: { ...GLITCH_CUT_DEFAULTS, ...options } };
}

function GlitchCutDemo(props: GlitchCutOptions) {
  return <TransitionDemo presentation={glitchCut(props)} timing={glitchCutTiming} />;
}

const T = 12;
const W0 = demoWindow(T).start;
export const glitchCutEntry = defineEntry<GlitchCutOptions>({
  id: "tr-glitch-cut",
  category: "transitions",
  title: "Corte glitch",
  description:
    "Un corte de 12 cuadros con error digital: la imagen se desgarra en franjas corridas, aparecen copias desfasadas en dos colores, un destello y la escena nueva entra impresa en negativo antes de asentarse.",
  component: GlitchCutDemo,
  defaultProps: GLITCH_CUT_DEFAULTS,
  propsDoc: {
    slices: "Cantidad de franjas que se corren en cada cuadro.",
    shift: "Corrimiento máximo de una franja, en u.",
    sound: "Si suenan el glitch y el golpe del destello.",
  },
  durationInFrames: 90,
  stillFrame: W0 + 4,
  timeline: [W0 + 2, W0 + 4, W0 + 5, W0 + 6, W0 + 8],
  palette: "cian-negro",
  sounds: ["glitch", "hit"],
  tags: ["glitch", "error", "digital", "corte", "rgb"],
  tips: [
    "Es un corte, no un pase largo: usalo para cambios bruscos, remates o saltos de tema.",
    "Combina con textos y overlays de estética tecnológica; no lo uses en momentos emotivos o lentos.",
  ],
});
