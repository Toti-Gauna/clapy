import { useMemo } from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, progress, Sfx, useClapy } from "../../system";
import { clamp01, fontSpec, fontStyle, lineMetrics, textWidth100, useFontsReady } from "./_shared";

export type BigNumberProps = {
  value: number;
  /** Decimal places (0 for whole numbers). */
  decimals: number;
  prefix: string;
  suffix: string;
  label: string;
  /** Frames the count takes. */
  countFrames: number;
  sound: boolean;
};

/** Height of a digit cell, in em. */
const CELL = 1.18;
/** Prefix and suffix size, relative to the digits. */
const SMALL = 0.5;
const TICKS = 40;
const COUNT_START = 12;
/** Starts slow and accelerates into the final value. */
const ACCEL = Easing.bezier(0.55, 0, 0.88, 0.4);
/** Distance between stacked digits in the rolling column, in em (a bit more than the cap height). */
const PITCH = 1;

type Slot = { kind: "digit"; place: number } | { kind: "sep"; char: string; place: number };

/** Digit cells and separators of the final number: 1.000 → [1][.][0][0][0]; 12,5 → [1][2][,][5]. */
function buildSlots(total: number, decimals: number): Slot[] {
  const digits = Math.max(decimals + 1, String(total).length);
  const slots: Slot[] = [];
  for (let place = digits - 1; place >= 0; place--) {
    slots.push({ kind: "digit", place });
    const intPlace = place - decimals;
    if (decimals > 0 && place === decimals) slots.push({ kind: "sep", char: ",", place });
    else if (intPlace > 0 && intPlace % 3 === 0) slots.push({ kind: "sep", char: ".", place });
  }
  return slots;
}

/** Odometer position (0–10) of the digit at `place` for a running value. */
function rollAt(v: number, place: number): number {
  const base = Math.pow(10, place);
  const whole = Math.floor(v / base);
  const rest = v - whole * base;
  const carry = place === 0 ? rest : clamp01(rest - (base - 1));
  return (whole % 10) + carry;
}

/** Label size for a line of `chars` mono capitals (with the bullet) in `room` px. */
const labelFit = (chars: number, max: number, room: number) => Math.min(max, room / ((Math.max(1, chars) + 1.6) * 0.8));

/** The label on one line, or on two balanced lines when one line would come out too small. */
function splitLabel(text: string, max: number, room: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 2 || labelFit([...text].length, max, room) >= max * 0.62) return [text];
  let best: string[] = [text];
  let bestLen = Infinity;
  for (let k = 1; k < words.length; k++) {
    const a = words.slice(0, k).join(" ");
    const b = words.slice(k).join(" ");
    const len = Math.max([...a].length, [...b].length);
    if (len < bestLen) {
      bestLen = len;
      best = [a, b];
    }
  }
  return best;
}

/** A counter that rolls from 0 to a value, with accelerating ticks and a final pop. */
export function BigNumber({ value, decimals, prefix, suffix, label, countFrames, sound }: BigNumberProps) {
  const frame = useCurrentFrame();
  const { box, u, ut, palette, font: fonts, durationInFrames, isPortrait, isSquare } = useClapy();
  const ready = useFontsReady();
  const dec = Math.max(0, Math.min(4, Math.round(decimals)));
  const total = Math.round(Math.abs(value) * Math.pow(10, dec));
  const pre = `${value < 0 ? "−" : ""}${prefix ?? ""}`;
  const suf = suffix ?? "";
  const slots = useMemo(() => buildSlots(total, dec), [total, dec]);
  const font = fontSpec("display", false, { tracking: 0 });
  const small = fontSpec("display", false, { weight: 700, tracking: 0 });

  const metrics = useMemo(() => {
    const digit = Math.max(...[..."0123456789"].map((d) => textWidth100(d, font, ready)));
    const sep = (c: string) => textWidth100(c, font, ready) * 0.9;
    const preW = pre ? textWidth100(pre, small, ready) * SMALL + 6 : 0;
    const sufW = suf ? textWidth100(suf, small, ready) * SMALL + 6 : 0;
    const body = slots.reduce((w, s) => w + (s.kind === "digit" ? digit : sep(s.char)), 0);
    return { digit, sep, preW, sufW, total: body + preW + sufW };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, pre, suf, JSON.stringify(slots)]);

  const maxWidth = box.width * (isPortrait ? 1 : isSquare ? 0.9 : 0.8);
  const labelLines = splitLabel(String(label ?? ""), 34 * ut, box.width * (isPortrait ? 1 : 0.8));
  const labelSize = labelFit(Math.max(...labelLines.map((l) => [...l].length)), 34 * ut, box.width * (isPortrait ? 1 : 0.8));
  const tickH = 38 * u;
  const extra = tickH + 40 * u + labelSize * (0.3 + 1.3 * labelLines.length);
  const size = Math.min(330 * ut, (maxWidth / metrics.total) * 100, (box.height * 0.86 - extra) / CELL);
  const rowW = (metrics.total * size) / 100;
  const m = lineMetrics(font.family, CELL);
  const sm = lineMetrics(small.family, 1);

  const end = COUNT_START + Math.max(1, countFrames);
  const t = progress(frame, COUNT_START, countFrames, ACCEL);
  const v = total * t;
  const outStart = durationInFrames - 18;
  const intro = progress(frame, 0, 12, EASE.out);
  const out = progress(frame, outStart, 16, EASE.in);
  const punch = 1 + 0.09 * progress(frame, end, 3, EASE.out) - 0.09 * progress(frame, end + 3, 14, EASE.out);
  const lit = Math.floor(t * TICKS + 1e-6);

  // Tick sounds whenever new ticks light up, at most one every 2 frames: they speed up with the count.
  const ticks = useMemo(() => {
    const list: Array<{ at: number; v: number }> = [];
    let last = -10;
    let prev = 0;
    for (let f = COUNT_START; f < end; f++) {
      const n = Math.floor(progress(f, COUNT_START, countFrames, ACCEL) * TICKS + 1e-6);
      if (n > prev && f - last >= 2) {
        list.push({ at: f, v: 0.18 + 0.32 * (n / TICKS) });
        last = f;
      }
      prev = Math.max(prev, n);
    }
    return list;
  }, [end, countFrames]);

  const digitColor = palette.ink;
  const ghost = 0.11;
  const cellH = CELL * size;
  const smallSize = size * SMALL;
  const smallPad = (m.capTop * size - sm.capTop * smallSize) | 0;
  // Rolling digits show only inside the band of the resting digits, with a short soft edge,
  // so the passing digits never float above or below the number.
  const at = (em: number) => `${((em / CELL) * 100).toFixed(1)}%`;
  const fade = `linear-gradient(180deg, transparent ${at(m.capTop - 0.08)}, black ${at(m.capTop - 0.02)}, black ${at(m.baseline + 0.02)}, transparent ${at(m.baseline + 0.08)})`;
  const pitch = PITCH * size;
  const restY = ((CELL - PITCH) / 2) * size;

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.width,
          height: box.height,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            height: cellH,
            color: digitColor,
            opacity: intro * (1 - out),
            transform: `translateY(${-out * 0.3 * size}px) scale(${punch})`,
          }}
        >
          {pre && (
            <div style={{ ...fontStyle(small, smallSize), lineHeight: `${smallSize}px`, paddingTop: smallPad, width: (metrics.preW * size) / 100 }}>{pre}</div>
          )}
          {slots.map((s, i) => {
            if (s.kind === "sep") {
              const on = s.char === "," ? 1 : clamp01(v - (Math.pow(10, s.place) - 1));
              return (
                <div
                  key={i}
                  style={{
                    ...fontStyle(font, size),
                    width: (metrics.sep(s.char) * size) / 100,
                    lineHeight: `${cellH}px`,
                    textAlign: "center",
                    opacity: ghost + (1 - ghost) * on,
                  }}
                >
                  {s.char}
                </div>
              );
            }
            const on = s.place <= dec ? 1 : clamp01(v - (Math.pow(10, s.place) - 1));
            const pos = rollAt(v, s.place);
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  width: (metrics.digit * size) / 100,
                  height: cellH,
                  overflow: "hidden",
                  opacity: ghost + (1 - ghost) * on,
                  maskImage: fade,
                  WebkitMaskImage: fade,
                }}
              >
                <div style={{ transform: `translateY(${restY - pos * pitch}px)` }}>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, k) => (
                    <div key={k} style={{ ...fontStyle(font, size), height: pitch, lineHeight: `${pitch}px`, textAlign: "center" }}>
                      {d}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {suf && (
            <div
              style={{
                ...fontStyle(small, smallSize),
                lineHeight: `${smallSize}px`,
                paddingTop: smallPad,
                paddingLeft: 6 * (size / 100),
                width: (metrics.sufW * size) / 100,
              }}
            >
              {suf}
            </div>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", width: rowW, height: tickH, marginTop: 0.06 * size }}>
          {Array.from({ length: TICKS }, (_, i) => {
            const on = i < lit;
            const grow = progress(frame, i * 0.35, 10, EASE.out);
            const wave = progress(frame, end + i * 0.3, 6, EASE.out) - progress(frame, end + 6 + i * 0.3, 10, EASE.inOut);
            const shrink = progress(frame, outStart + (TICKS - i) * 0.2, 10, EASE.in);
            const h = (on ? 1 : 0.42) + 0.5 * wave;
            const color = on ? accentAt(palette, Math.floor((i / TICKS) * palette.accents.length)) : alpha(palette.ink, 0.28);
            return (
              <div
                key={i}
                style={{
                  width: Math.max(2 * u, (rowW / TICKS) * 0.26),
                  height: tickH * Math.min(1.4, h),
                  backgroundColor: color,
                  transform: `scaleY(${grow * (1 - shrink)})`,
                  transformOrigin: "bottom",
                }}
              />
            );
          })}
        </div>
        <div style={{ overflow: "hidden", marginTop: 34 * u }}>
          <div
            style={{
              fontFamily: fonts.mono,
              fontWeight: 700,
              fontSize: labelSize,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: palette.ink,
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 16 * ut,
              transform: `translateY(${(1 - progress(frame, 6, 16, EASE.out) + progress(frame, outStart, 14, EASE.in)) * 110}%)`,
            }}
          >
            <span style={{ width: 0.45 * labelSize, height: 0.45 * labelSize, backgroundColor: accentAt(palette, 0), flexShrink: 0 }} />
            {labelLines.length > 1 ? (
              <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
                {labelLines.map((l, i) => (
                  <span key={i}>{l}</span>
                ))}
              </span>
            ) : (
              labelLines[0]
            )}
          </div>
        </div>
      </div>
      {ticks.map((s, i) => (
        <Sfx key={i} name="tick" at={s.at} volume={s.v} enabled={sound} />
      ))}
      <Sfx name="hit" at={end} volume={0.7} enabled={sound} />
    </AbsoluteFill>
  );
}

export const bigNumberEntry = defineEntry<BigNumberProps>({
  id: "txt-big-number",
  category: "text",
  title: "Número grande",
  description:
    "Un contador que gira como un odómetro de 0 al valor final, con prefijo y sufijo, cifras de ancho fijo, una regla de marcas que se acelera y un golpe final. Para datos, métricas y resultados.",
  component: BigNumber,
  defaultProps: {
    value: 120,
    decimals: 0,
    prefix: "+",
    suffix: "%",
    label: "Más ventas en un año",
    countFrames: 54,
    sound: true,
  },
  propsDoc: {
    value: "Valor final del contador (puede tener decimales).",
    decimals: "Cantidad de decimales que se muestran (0 a 4). Usa coma decimal y punto de miles: 1.250,5.",
    prefix: "Texto antes del número, en chico y arriba («+», «$», «US$»). Vacío para no usarlo.",
    suffix: "Texto después del número, en chico y arriba («%», «k», «M»). Vacío para no usarlo.",
    label: "Leyenda debajo del número, en mayúsculas.",
    countFrames: "Cuadros que tarda en llegar al valor (54 = 1,8 s). El conteo arranca lento y acelera.",
    sound: "Si suenan los ticks del conteo y el golpe final.",
  },
  durationInFrames: 120,
  stillFrame: 84,
  palette: "blanco-negro",
  sounds: ["tick", "hit"],
  tags: ["número", "contador", "dato", "estadística", "odómetro"],
  tips: [
    "Redondeá el dato: «+120 %» se lee de un vistazo, «+119,73 %» no.",
    "Para montos grandes usá el sufijo: value 2,5 con decimals 1 y suffix «M» queda más limpio que 2.500.000.",
    "Dejá al menos un segundo después del golpe para que el número se lea quieto.",
  ],
});
