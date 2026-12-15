import type { ReactNode } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { FakeCamera, useDemoHidden } from "../../demo";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, progress, useClapy } from "../../system";
import {
  brightest,
  clamp,
  darkest,
  EM,
  FilterDefs,
  FxRoot,
  GRAY_MATRIX,
  GrainLayer,
  lerp,
  LUMA,
  num,
  r1,
  scanlines,
  useFineDetail,
  useSafeId,
} from "./_shared";

export type VhsProps = {
  /** How worn the tape looks, 0 to 1. */
  intensity: number;
  /** Text on the top left, next to the play triangle ("" hides it). */
  label: string;
  /** Recording date on the bottom left ("" hides it). */
  date: string;
  /** Recording time under the date; "hh:mm:ss" ticks every second ("" hides it). */
  time: string;
  seed: number;
};

/** "21:45:07" + n seconds → "21:45:12". Texts that are not a time stay as they are. */
function tick(time: string, add: number): string {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(time.trim());
  if (!m) return time;
  const total = (Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3] ?? 0) + Math.floor(add)) % 86400;
  const p2 = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(total / 3600);
  const hh = m[1].length === 1 ? String(h) : p2(h);
  const mm = p2(Math.floor((total % 3600) / 60));
  return m[3] !== undefined ? `${hh}:${mm}:${p2(total % 60)}` : `${hh}:${mm}`;
}

const f4 = (v: number) => v.toFixed(4);

/** feColorMatrix rows that keep half of each channel's difference from the luma, around 0.5. */
const CHROMA_MATRIX = [0, 1, 2]
  .map((i) => LUMA.map((w, j) => f4((i === j ? 0.5 : 0) - 0.5 * w)).join(" ") + " 0 0.5")
  .join("  ")
  .concat("  0 0 0 1 0");

/**
 * VHS tape look: the colors bleed and lag to the right of the brightness (low chroma resolution),
 * the picture is soft and jitters sideways, a band of torn lines rolls down every few seconds,
 * head-switching noise frays the bottom edge, and scanlines, snow and a mono on-screen display
 * (PLAY with a play triangle, a made-up date and a ticking time) finish it. `children` (the
 * footage) goes inside, through one SVG filter.
 */
export function Vhs({ intensity, label, date, time, seed = 0, children }: VhsProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, u, ut, box, palette, font, orientation } = useClapy();
  const id = useSafeId("fxvhs");
  const I = clamp(num(intensity, 0.7));
  const light = brightest(palette);
  const dark = darkest(palette);
  const rnd = (...k: Array<string | number>) => random(`fx-vhs-${seed}-${k.join("-")}`);

  // Displacement map, in px: S covers the biggest tear (±S/2).
  const tear = (10 + 26 * I) * u;
  const S = 2 * tear;
  const toByte = (dx: number) => Math.round(255 * clamp(0.5 + dx / S));
  // Whole-picture jitter: a constant tremble plus a rare jump, sideways and (rarer) vertical.
  const jx = (rnd("jx", frame) - 0.5) * 1.4 * u * I + (rnd("jump", frame) < 0.05 ? (rnd("jd", frame) - 0.5) * 7 * u * I : 0);
  const jy = rnd("bounce", frame) < 0.035 ? Math.round((rnd("by", frame) - 0.5) * 4 * u * I) : 0;

  // Tracking band: rolls down once every 4.2 s and is gone between passes.
  const cycle = 4.2 * fps;
  const ph = (((frame + seed * 41) % cycle) + cycle) % cycle / cycle;
  const travel = (ph - 0.22) / 0.62;
  const bandOn = I > 0.02 && travel > 0 && travel < 1;
  const cy = lerp(-0.1 * H, 1.1 * H, clamp(travel));
  const flutter = 0.65 + 0.35 * rnd("fl", frame);
  const span = (c: number, h: number) => {
    const top = Math.max(0, Math.round(c - h / 2));
    const bottom = Math.min(H, Math.round(c + h / 2));
    return { y: top, height: bottom - top };
  };
  const wide = span(cy, 0.13 * H);
  const core = span(cy + 0.01 * H, 0.04 * H);
  const noisy = span(cy + 0.01 * H, 0.075 * H);
  const head = span(H - (0.009 + 0.006 * I) * H, (0.018 + 0.012 * I) * H);
  const noiseSeed = (k: number) => (Math.abs(Math.round(seed)) * 131 + frame * 7 + k) % 100000;

  // One opaque piece of the displacement map: rows shifted by noise (amplitude a, bias b in px).
  const mapPiece = (key: string, salt: number, r: { y: number; height: number }, freqY: number, freqX: number, a: number, b: number) => {
    if (r.height < 1) return null;
    const region = { x: 0, y: r.y, width: W, height: r.height };
    const g = 2.6 * a;
    return [
      <feTurbulence key={`${key}t`} type="fractalNoise" baseFrequency={`${freqX} ${freqY}`} numOctaves={2} seed={noiseSeed(salt)} {...region} result={`${key}n`} />,
      <feComponentTransfer key={`${key}c`} in={`${key}n`} {...region} result={key}>
        <feFuncR type="linear" slope={f4(g)} intercept={f4(0.5 - 0.5 * g + b / S)} />
        <feFuncG type="linear" slope={0} intercept={0.502} />
        <feFuncB type="linear" slope={0} intercept={0} />
        <feFuncA type="linear" slope={0} intercept={1} />
      </feComponentTransfer>,
    ];
  };

  // Bright dashes of noise in the torn lines.
  const streaks = (key: string, salt: number, r: { y: number; height: number }, amount: number) => {
    if (r.height < 1 || amount <= 0) return null;
    const region = { x: 0, y: r.y, width: W, height: r.height };
    const k = 10 * amount;
    return [
      <feTurbulence key={`${key}t`} type="fractalNoise" baseFrequency={`${r1(1000 / (46 * u)) / 1000} ${r1(100 / (1.2 * u)) / 100}`} numOctaves={2} seed={noiseSeed(salt)} {...region} result={`${key}n`} />,
      <feColorMatrix key={`${key}a`} in={`${key}n`} type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${f4(k)} 0 0 0 ${f4(-k * 0.63)}`} {...region} result={`${key}m`} />,
      <feFlood key={`${key}f`} floodColor={light} {...region} result={`${key}c`} />,
      <feComposite key={`${key}o`} in={`${key}c`} in2={`${key}m`} operator="in" {...region} result={key} />,
    ];
  };

  const sat = 1 - 0.18 * I;
  const lumaBlur = r1((0.3 + 1.4 * I) * u);
  const chromaBlur = r1((1.5 + 7 * I) * u);
  const chromaLag = r1((1 + 4 * I) * u);
  const on = I > 0.01;

  // Fine overlays fade out when the render is too small to show them (previews), instead of aliasing.
  const linePeriod = Math.max(2, Math.round(3 * u));
  const lines = useFineDetail(linePeriod);
  const hum = ((frame / (3.4 * fps)) % 1) * 1.4 - 0.2;

  // On-screen display, inside the safe area.
  const osdSize = Math.min(44 * ut, (box.width * (orientation === "portrait" ? 0.62 : 0.4)) / (Math.max(6, label.length + 2, date.length, time.length) * EM.mono));
  const shadow = Math.max(1, Math.round(2.5 * u));
  const textStyle = {
    fontFamily: font.mono,
    fontWeight: 700,
    fontSize: osdSize,
    lineHeight: 1.15,
    letterSpacing: "0.06em",
    color: light,
    textShadow: `${shadow}px ${shadow}px 0 ${dark}, 0 0 ${r1(6 * u)}px ${alpha(dark, 0.5)}`,
    whiteSpace: "pre" as const,
  };
  const shownTime = time.trim() ? tick(time, frame / fps) : "";
  const tri = osdSize * 0.74;

  return (
    <FxRoot>
      <AbsoluteFill style={{ filter: on ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
      <FilterDefs>
        {on ? (
          <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            {/* Displacement map: neutral (plus the jitter), the rolling band and the head-switch rows. */}
            <feFlood floodColor={`rgb(${toByte(jx)}, ${toByte(jy)}, 128)`} result="m0" />
            {bandOn && mapPiece("mw", 11, wide, r1(100 / (5 * u)) / 100, 0, 0.22 * flutter, 3 * u * I)}
            {bandOn && mapPiece("mc", 23, core, r1(100 / (2.4 * u)) / 100, 0, flutter, 8 * u * I)}
            {mapPiece("mh", 37, head, r1(100 / (1.6 * u)) / 100, r1(1000 / (90 * u)) / 1000, 0.35, -tear * 0.55)}
            <feMerge result="map">
              <feMergeNode in="m0" />
              {bandOn && wide.height >= 1 && <feMergeNode in="mw" />}
              {bandOn && core.height >= 1 && <feMergeNode in="mc" />}
              {head.height >= 1 && <feMergeNode in="mh" />}
            </feMerge>
            <feDisplacementMap in="SourceGraphic" in2="map" scale={r1(S)} xChannelSelector="R" yChannelSelector="G" result="disp" />
            {/* Soft luma, and chroma at a fraction of the resolution, lagging to the right. */}
            <feColorMatrix in="disp" type="matrix" values={GRAY_MATRIX} result="y" />
            <feGaussianBlur in="y" stdDeviation={`${lumaBlur} 0`} result="ys" />
            <feColorMatrix in="disp" type="matrix" values={CHROMA_MATRIX} result="c" />
            <feGaussianBlur in="c" stdDeviation={`${chromaBlur} ${r1(0.6 * u)}`} result="cb" />
            <feOffset in="cb" dx={chromaLag} dy={0} result="co" />
            <feFlood floodColor="rgb(128, 128, 128)" result="gray" />
            <feMerge result="cfull">
              <feMergeNode in="gray" />
              <feMergeNode in="co" />
            </feMerge>
            <feComposite in="ys" in2="cfull" operator="arithmetic" k2={1} k3={f4(2 * sat)} k4={f4(-sat)} result="rec" />
            {/* Lifted blacks and softer whites. */}
            <feComponentTransfer in="rec" result="tone">
              <feFuncR type="linear" slope={f4(1 - 0.1 * I)} intercept={f4(0.045 * I)} />
              <feFuncG type="linear" slope={f4(1 - 0.1 * I)} intercept={f4(0.045 * I)} />
              <feFuncB type="linear" slope={f4(1 - 0.1 * I)} intercept={f4(0.045 * I)} />
            </feComponentTransfer>
            {/* Torn edges show the dark of the palette, only where there is footage. */}
            <feFlood floodColor={dark} result="bg" />
            <feMerge result="full">
              <feMergeNode in="bg" />
              <feMergeNode in="tone" />
            </feMerge>
            <feComposite in="full" in2="SourceGraphic" operator="in" result="vhs" />
            {bandOn && streaks("sw", 53, noisy, 0.8 * I * flutter)}
            {streaks("sh", 71, head, 0.8 * I)}
            <feMerge>
              <feMergeNode in="vhs" />
              {bandOn && noisy.height >= 1 && <feMergeNode in="sw" />}
              {head.height >= 1 && <feMergeNode in="sh" />}
            </feMerge>
          </filter>
        ) : null}
      </FilterDefs>
      {on && (
        <>
          {/* Hum bar: a faint dark band that rolls down slowly. */}
          <AbsoluteFill
            style={{
              background: `linear-gradient(180deg, transparent ${r1((hum - 0.12) * 100)}%, ${alpha(dark, 0.09 * I)} ${r1(hum * 100)}%, transparent ${r1((hum + 0.12) * 100)}%)`,
            }}
          />
          {lines > 0 && <div style={scanlines(dark, linePeriod, Math.max(1, Math.round(linePeriod / 3)), 0.22 * I * lines)} />}
          <GrainLayer frame={frame} seed={seed + 5} size={1.6} amount={0.28 * I} light={light} dark={dark} tile={300} octaves={1} blend="screen" />
        </>
      )}
      {/* On-screen display. */}
      {label.trim() && (
        <div style={{ position: "absolute", left: box.x, top: box.y, display: "flex", alignItems: "center", gap: osdSize * 0.4 }}>
          <span style={textStyle}>{label.trim()}</span>
          <svg width={tri} height={tri} viewBox="0 0 10 10" style={{ overflow: "visible", filter: `drop-shadow(${shadow}px ${shadow}px 0 ${dark})` }}>
            <path d="M1 0.4 L9.6 5 L1 9.6 Z" fill={light} />
          </svg>
        </div>
      )}
      {(date.trim() || shownTime) && (
        <div style={{ position: "absolute", left: box.x, bottom: H - box.y - box.height, display: "flex", flexDirection: "column" }}>
          {shownTime && <span style={textStyle}>{shownTime}</span>}
          {date.trim() && <span style={textStyle}>{date.trim()}</span>}
        </div>
      )}
    </FxRoot>
  );
}

function VhsDemo(props: VhsProps) {
  const frame = useCurrentFrame();
  const hidden = useDemoHidden();
  // Before/after: the tape look comes in over the first second, then the display shows up.
  const k = hidden ? 1 : progress(frame, 6, 18, EASE.inOut);
  const osd = hidden || frame >= 20;
  return (
    <Vhs {...props} intensity={props.intensity * k} label={osd ? props.label : ""} date={osd ? props.date : ""} time={osd ? props.time : ""}>
      <FakeCamera />
    </Vhs>
  );
}

export const vhsEntry = defineEntry<VhsProps>({
  id: "fx-vhs",
  category: "fx",
  title: "VHS",
  description:
    "Look de cinta VHS: el color se corre y se desfasa, la imagen tiembla de costado, una franja de líneas rotas baja cada tanto y abajo se deshilacha el borde. Suma líneas de barrido, nieve y el texto en pantalla con PLAY, fecha y hora. La toma va adentro.",
  component: VhsDemo,
  defaultProps: { intensity: 0.75, label: "PLAY", date: "14 MAR 1996", time: "21:45:07", seed: 0 },
  propsDoc: {
    intensity: "Qué tan gastada se ve la cinta, de 0 a 1.",
    label: "Texto de arriba a la izquierda, al lado del triángulo de play. Vacío lo oculta.",
    date: "Fecha de abajo a la izquierda (inventala). Vacío la oculta.",
    time: "Hora debajo de la fecha; si es hh:mm:ss avanza cada segundo. Vacío la oculta.",
    seed: "Semilla del ruido: cambiala para que dos clips no tiemblen igual.",
  },
  durationInFrames: 150,
  stillFrame: 84,
  palette: "amarillo-negro",
  tags: ["vhs", "cinta", "retro", "noventas", "analógico", "glitch", "look"],
  tips: [
    "Envolvé tu toma: <Vhs><OffthreadVideo src={…} /></Vhs>. Para recuerdos o un flashback, con intensity 0,5 alcanza.",
    "Cambiá label por «REW» o «PAUSA» y poné tu propia fecha; dejá los textos vacíos si querés solo la textura.",
    "Queda mejor con tomas de cámara en mano y colores cálidos. Sumá fx-film-grain suave si querés todavía más textura.",
  ],
});
