import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, pop, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, textWidth100, useFontsReady, type TextFont } from "../text/_shared";
import { beatLen, capMetrics, glyphWidths, readableAccent, wobble } from "./_shared";

export type OrbitProps = {
  /** Big word or number in the middle. */
  center: string;
  /** Phrase that runs around the outer ring (repeated to close the circle). */
  outer: string;
  /** Phrase on the inner ring, turning the other way. */
  inner: string;
  bpm: number;
  sound: boolean;
};

const OUTER = fontSpec("display", true, { weight: 700, tracking: 0 });
const INNER = fontSpec("mono", true, { weight: 700, tracking: 0 });
const CENTER = fontSpec("condensed", true, { tracking: 0.01 });
const T0 = 4;

type Slot = { ch: string; deg: number; sep: boolean };

/**
 * Lays a phrase around a circle of radius `r` (baseline), repeated as many times as fits, with a
 * dot between repeats and the leftover space spread evenly. Returns the angle of every glyph.
 */
function ringSlots(text: string, font: TextFont, size: number, r: number, ready: boolean): { slots: Slot[]; size: number } {
  const chars = [
    ...String(text ?? "")
      .toUpperCase()
      .trim(),
  ];
  if (chars.length === 0 || r <= 0) return { slots: [], size };
  const w100 = glyphWidths(chars, font, ready);
  const sep100 = 90;
  const circ = 2 * Math.PI * r;
  let s = size;
  let L = ((w100.reduce((a, b) => a + b, 0) + sep100) * s) / 100;
  if (L > circ) {
    s = (s * circ) / L;
    L = circ;
  }
  const reps = Math.max(1, Math.floor(circ / L));
  const units = chars.length + 1;
  const extra = (circ - reps * L) / (reps * units);
  const slots: Slot[] = [];
  let arc = 0;
  for (let k = 0; k < reps; k++) {
    chars.forEach((ch, i) => {
      const w = (w100[i] * s) / 100 + extra;
      slots.push({ ch, deg: ((arc + w / 2) / r) * (180 / Math.PI), sep: false });
      arc += w;
    });
    const w = (sep100 * s) / 100 + extra;
    slots.push({ ch: "", deg: ((arc + w / 2) / r) * (180 / Math.PI), sep: true });
    arc += w;
  }
  return { slots, size: s };
}

/** Eased steps on every beat after `start`: 0, then 1, 2, 3… each one arriving with a soft landing. */
function beatSteps(frame: number, start: number, beat: number, dur = 9): number {
  if (frame < start) return 0;
  const k = Math.floor((frame - start) / beat);
  return k + progress(frame - start - k * beat, 0, dur, EASE.out);
}

/** Text on two counter-rotating rings around a big center word, stepping on every beat. */
export function Orbit({ center, outer, inner, bpm, sound }: OrbitProps) {
  const frame = useCurrentFrame();
  const { box, u, fps, width, height, palette, durationInFrames } = useClapy();
  const ready = useFontsReady();
  const beat = beatLen(bpm, fps);
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const R = Math.min(box.width, box.height) / 2;
  const oSize = R * 0.112;
  const oCap = capMetrics(OUTER.family).cap;
  const rOut = R * 0.985 - oCap * oSize;
  const rGuide = rOut - 0.42 * oSize;
  const iSize = oSize * 0.66;
  const iCap = capMetrics(INNER.family).cap;
  const rIn = rGuide - 0.42 * oSize - iCap * iSize;
  const rCore = rIn - 0.5 * iSize;

  const outerRing = useMemo(() => ringSlots(outer, OUTER, oSize, rOut, ready), [outer, oSize, rOut, ready]);
  const innerRing = useMemo(() => ringSlots(inner, INNER, iSize, rIn, ready), [inner, iSize, rIn, ready]);
  const word = String(center ?? "").toUpperCase();
  const cm = capMetrics(CENTER.family);
  const cW = textWidth100(word || " ", CENTER, ready) / 100;
  const dialIn = rCore - 0.34 * iSize;
  const cSize = Math.min((dialIn * 1.3) / Math.max(0.3, cW), (dialIn * 0.86) / cm.cap);

  const first = Math.round(T0 + beat);
  const outStart = durationInFrames - 18;
  const leave = progress(frame, outStart, 16, EASE.in);
  // Rotation: a slow drift plus a step on every beat (outer clockwise, inner counter-clockwise).
  const steps = beatSteps(frame, first, beat);
  const spinOut = 0.22 * frame + 11 * steps + 140 * leave;
  const spinIn = -(0.3 * frame + 17 * steps + 200 * leave);
  const draw = progress(frame, T0, 26, EASE.inOut);
  const undraw = progress(frame, outStart + 2, 14, EASE.in);
  const corePop = pop(frame, fps, first - 3, { damping: 11, stiffness: 160 });
  const beatKick = frame >= first ? Math.max(0, wobble((frame - first) % beat, 1, 2.5, 0.9)) : 0;
  const coreScale = corePop * (1 + 0.035 * beatKick) * (1 - 0.25 * leave);

  const innerColor = palette.kind === "multi" ? readableAccent(palette, 2, palette.paper, 4.5) : alpha(palette.ink, 0.85);
  const dotColor = palette.kind === "multi" ? readableAccent(palette, 0) : palette.ink;

  const ring = (
    slots: Slot[],
    font: TextFont,
    size: number,
    r: number,
    spin: number,
    color: string,
    delay: number,
    reverse: boolean,
    key: string,
  ) => {
    const m = capMetrics(font.family);
    const n = slots.length;
    return slots.map((s, i) => {
      const order = reverse ? n - 1 - i : i;
      const appear = progress(frame, T0 + delay + (order / Math.max(1, n)) * 20, 7, EASE.out);
      const gone = progress(frame, outStart + (order / Math.max(1, n)) * 10, 6, EASE.in);
      const vis = appear * (1 - gone);
      if (vis <= 0) return null;
      return (
        <div
          key={`${key}-${i}`}
          style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0, transform: `rotate(${s.deg + spin}deg)` }}
        >
          {s.sep ? (
            <div
              style={{
                position: "absolute",
                left: -0.12 * size,
                top: -r - (m.cap / 2) * size - 0.12 * size,
                width: 0.24 * size,
                height: 0.24 * size,
                borderRadius: "50%",
                backgroundColor: dotColor,
                transform: `scale(${vis})`,
              }}
            />
          ) : (
            <div
              style={{
                ...fontStyle(font, size),
                position: "absolute",
                left: -size,
                width: 2 * size,
                top: -r - m.baseline * size,
                lineHeight: `${size}px`,
                textAlign: "center",
                color,
                opacity: vis,
                transform: `translateY(${(1 - vis) * 0.4 * size}px)`,
              }}
            >
              {s.ch}
            </div>
          )}
        </div>
      );
    });
  };

  const guide = (r: number, w: number, a: number, key: string, dir: 1 | -1) => {
    const c = 2 * Math.PI * r;
    return (
      <circle
        key={key}
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={alpha(palette.ink, a)}
        strokeWidth={w}
        strokeDasharray={`${c} ${c}`}
        strokeDashoffset={dir * c * (1 - draw + undraw)}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
    );
  };
  // A small moon on the guide between the rings, running faster than both.
  const moonDeg = -90 + 1.6 * frame + 30 * steps + 300 * leave;
  const moonR = Math.max(3 * u, 0.2 * oSize);
  const moonVis = progress(frame, T0 + 18, 10) * (1 - progress(frame, outStart + 4, 8));

  return (
    <AbsoluteFill>
      <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }}>
        {guide(rGuide, Math.max(1.5, 2.5 * u), 0.35, "g1", 1)}
        {guide(R * 0.995, Math.max(1, 1.5 * u), 0.18, "g0", -1)}
        {/* A fine dial around the core: 60 ticks, every fifth one longer, turning slowly. */}
        <g transform={`rotate(${spinOut * 0.35} ${cx} ${cy})`} opacity={draw * (1 - undraw)}>
          {Array.from({ length: 60 }, (_, k) => {
            const a = (k / 60) * Math.PI * 2;
            const long = k % 5 === 0;
            const r0 = rCore - (long ? 0.34 : 0.18) * iSize;
            return (
              <line
                key={k}
                x1={cx + Math.cos(a) * r0}
                y1={cy + Math.sin(a) * r0}
                x2={cx + Math.cos(a) * rCore}
                y2={cy + Math.sin(a) * rCore}
                stroke={alpha(palette.ink, long ? 0.5 : 0.28)}
                strokeWidth={Math.max(1, (long ? 2.5 : 1.5) * u)}
              />
            );
          })}
        </g>
        {moonVis > 0 && (
          <circle
            cx={cx + Math.cos((moonDeg * Math.PI) / 180) * rGuide}
            cy={cy + Math.sin((moonDeg * Math.PI) / 180) * rGuide}
            r={moonR * moonVis}
            fill={accentAt(palette, 1)}
          />
        )}
      </svg>
      {ring(outerRing.slots, OUTER, outerRing.size, rOut, spinOut, palette.ink, 0, false, "o")}
      {ring(innerRing.slots, INNER, innerRing.size, rIn, spinIn, innerColor, 6, true, "i")}
      {word && (
        <div
          style={{
            ...fontStyle(CENTER, cSize),
            position: "absolute",
            left: cx - (cW * cSize) / 2,
            top: cy - (cm.capTop + cm.cap / 2) * cSize,
            lineHeight: `${cSize}px`,
            color: palette.ink,
            opacity: Math.min(1, corePop * 2) * (1 - leave),
            transform: `scale(${coreScale})`,
            transformOrigin: `50% ${(cm.capTop + cm.cap / 2) * 100}%`,
          }}
        >
          {word}
        </div>
      )}
      <Sfx name="swish-up" at={T0} volume={0.4} enabled={sound} />
      <Sfx name="hit" at={first} volume={0.55} enabled={sound} />
      {Array.from({ length: Math.max(0, Math.floor((outStart - first) / beat)) }, (_, k) => (
        <Sfx key={k} name="tick" at={Math.round(first + (k + 1) * beat)} volume={0.28} enabled={sound} />
      ))}
      <Sfx name="whoosh" at={outStart - 2} volume={0.4} enabled={sound} />
    </AbsoluteFill>
  );
}

export const orbitEntry = defineEntry<OrbitProps>({
  id: "kin-orbit",
  category: "kinetic",
  title: "Texto en órbita",
  description:
    "Dos anillos de texto que giran en sentidos opuestos alrededor de una palabra o un número grande, avanzando un paso en cada pulso, con una luna que corre entre los anillos. Para sellos, firmas de marca y aperturas.",
  component: Orbit,
  defaultProps: {
    center: "Sol",
    outer: "Estudio de diseño y movimiento",
    inner: "Desde 2016",
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    center: "Palabra o número del centro, en condensada mayúscula. Corto es mejor: de 1 a 5 caracteres.",
    outer: "Frase del anillo de afuera. Se repite las veces que entre para cerrar el círculo, con un punto entre repeticiones.",
    inner: "Frase del anillo de adentro, en mono, que gira al revés.",
    bpm: "Pulsos por minuto: los anillos avanzan un paso en cada pulso y el centro late.",
    sound: "Si suenan el barrido de entrada, el golpe del centro, un tic por pulso y un whoosh al salir.",
  },
  durationInFrames: 150,
  stillFrame: 58,
  palette: "violeta-crema",
  sounds: ["swish-up", "hit", "tick", "whoosh"],
  tags: ["órbita", "círculo", "anillo", "sello", "giro", "marca"],
  tips: [
    "Frases de 15 a 35 letras en el anillo de afuera: si es muy larga, la letra se achica para que entre una vuelta.",
    "Funciona como sello en una esquina: escalalo con un contenedor y dejalo girar sobre tu video.",
    "Un número en el centro (24, 100, 2026) queda tan bien como una palabra corta.",
  ],
});
